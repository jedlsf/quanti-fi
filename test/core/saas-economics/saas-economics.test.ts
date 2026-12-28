import { describe, expect, it } from "vitest";
import { MajikMoney } from "@thezelijah/majik-money";
import { QuantiFiError } from "../../../src/core/errors/quanti-fi-error.js";
import { SaaSEconomics } from "../../../src/core/saas-economics/saas-economics.js";

function money(amount: string, currency = "USD"): MajikMoney {
  return MajikMoney.fromMajor(amount, currency);
}

function expectError(callback: () => unknown, code: string): void {
  let thrown: unknown;
  try { callback(); } catch (error) { thrown = error; }
  expect(thrown).toBeInstanceOf(QuantiFiError);
  expect((thrown as QuantiFiError).code).toBe(code);
}

describe("SaaSEconomics recurring revenue", () => {
  it("normalizes recurring contract items and keeps run-rate ARR distinct from contract value", () => {
    const result = SaaSEconomics.monthlyRecurringRevenue({
      basis: "net-of-recurring-discounts",
      items: [
        { recurringAmount: money("1200"), billingIntervalMonths: "12" },
        { recurringAmount: money("100"), billingIntervalMonths: "1" },
      ],
    });
    expect(result.mrr.toMajorDecimal().toString()).toBe("200");
    expect(result.basis).toBe("net-of-recurring-discounts");
    expect(SaaSEconomics.arrFromMrr({ mrr: result.mrr }).toMajorDecimal().toString()).toBe("2400");
    expect(SaaSEconomics.annualRecurringContractValue({ annualContractAmounts: [money("1200")] }).toMajorDecimal().toString()).toBe("1200");
    expectError(() => SaaSEconomics.monthlyRecurringRevenue({
      basis: "net-of-recurring-discounts",
      items: [{ recurringAmount: money("100"), billingIntervalMonths: "0" }],
    }), "INVALID_ARGUMENT");
    expectError(() => SaaSEconomics.monthlyRecurringRevenue({
      basis: "net-of-recurring-discounts",
      items: [{ recurringAmount: money("100"), billingIntervalMonths: "-1" }],
    }), "INVALID_ARGUMENT");
  });

  it("reconciles MRR movement bridges and sequential revenue forecasts", () => {
    const movement = {
      startingMrr: money("200"), newMrr: money("50"), expansionMrr: money("25"),
      reactivationMrr: money("10"), contractionMrr: money("15"), churnedMrr: money("20"),
    };
    expect(SaaSEconomics.mrrBridge(movement).endingMrr.toMajorDecimal().toString()).toBe("250");
    const forecast = SaaSEconomics.subscriptionRevenueForecast({
      startingMrr: money("100"),
      periods: [{
        period: 1, newMrr: money("10"), expansionMrr: money("5"), reactivationMrr: money("1"),
        contractionMrr: money("2"), churnedMrr: money("3"),
      }],
    });
    expect(forecast.points[0].endingMrr.toMajorDecimal().toString()).toBe("111");
    expect(forecast.endingMrr.toMajorDecimal().toString()).toBe("111");
    expectError(() => SaaSEconomics.mrrBridge({ ...movement, churnedMrr: money("500") }), "INVALID_ARGUMENT");
  });

  it("calculates ARPA, ARPU, customer churn, and gross/net revenue retention", () => {
    expect(SaaSEconomics.averageRevenuePerAccount({ mrr: money("200"), activeAccounts: "10" }).toMajorDecimal().toString()).toBe("20");
    expect(SaaSEconomics.averageRevenuePerUser({ mrr: money("200"), activeUsers: "100" }).toMajorDecimal().toString()).toBe("2");
    expect(SaaSEconomics.customerChurnRate({ openingCustomers: "20", lostCustomers: "2" }).toString()).toBe("0.1");
    const gross = { openingCohortMrr: money("1000"), contractionMrr: money("100"), churnedMrr: money("100") };
    expect(SaaSEconomics.grossRevenueChurnRate(gross).toString()).toBe("0.2");
    expect(SaaSEconomics.grossRevenueRetention(gross).toString()).toBe("0.8");
    expect(SaaSEconomics.netRevenueRetention({
      ...gross, expansionMrr: money("300"), reactivationMrr: money("50"),
    }).toString()).toBe("1.15");
    expectError(() => SaaSEconomics.customerChurnRate({ openingCustomers: "0", lostCustomers: "0" }), "DIVISION_BY_ZERO");
  });

  it("calculates fixed-cohort customer retention by period", () => {
    const result = SaaSEconomics.cohortRetention({
      cohortSize: "100",
      periods: [{ period: 1, activeCustomers: "80" }, { period: 2, activeCustomers: "60" }],
    });
    expect(result.points[0].retentionRate.toString()).toBe("0.8");
    expect(result.points[1].retentionRate.toString()).toBe("0.6");
    expectError(() => SaaSEconomics.cohortRetention({
      cohortSize: "100", periods: [{ period: 1, activeCustomers: "101" }],
    }), "INVALID_ARGUMENT");
  });
});

describe("SaaSEconomics acquisition and lifetime value", () => {
  it("calculates CAC and the steady-state churn-ratio LTV approximation", () => {
    expect(SaaSEconomics.customerAcquisitionCost({
      acquisitionCosts: [money("1000"), money("500")], newCustomersAcquired: "30",
    }).toMajorDecimal().toString()).toBe("50");
    expect(SaaSEconomics.simpleLifetimeValue({
      monthlyAverageRevenuePerAccount: money("100"), grossMargin: "0.8", monthlyCustomerChurnRate: "0.1",
    }).toMajorDecimal().toString()).toBe("800");
    expectError(() => SaaSEconomics.simpleLifetimeValue({
      monthlyAverageRevenuePerAccount: money("100"), grossMargin: "0.8", monthlyCustomerChurnRate: "0",
    }), "DIVISION_BY_ZERO");
  });

  it("calculates discounted cohort LTV and CAC payback from contribution margin", () => {
    const ltv = SaaSEconomics.discountedCohortLifetimeValue({
      discountRatePerPeriod: "0.1",
      periods: [
        { period: 1, contributionPerActiveCustomer: money("100"), survivalRate: "1" },
        { period: 2, contributionPerActiveCustomer: money("80"), survivalRate: "0.8" },
      ],
    });
    expect(ltv.toMajorDecimal().toNumber()).toBeCloseTo(143.8, 2);
    expect(SaaSEconomics.cacPaybackPeriods({
      customerAcquisitionCost: money("120"), contributionPerCustomerPerPeriod: money("40"),
    }).toString()).toBe("3");
    expectError(() => SaaSEconomics.discountedCohortLifetimeValue({
      discountRatePerPeriod: "0.1",
      periods: [
        { period: 1, contributionPerActiveCustomer: money("100"), survivalRate: "0.8" },
        { period: 2, contributionPerActiveCustomer: money("80"), survivalRate: "0.9" },
      ],
    }), "INVALID_ARGUMENT");
  });
});
