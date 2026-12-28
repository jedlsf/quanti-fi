import { describe, expect, it } from "vitest";
import { MajikMoney } from "@thezelijah/majik-money";
import { QuantiFiError } from "../../../src/core/errors/quanti-fi-error.js";
import { CorporateFinance } from "../../../src/core/corporate-finance/corporate-finance.js";
import { TaxContext, TaxProfile } from "../../../src/core/tax/index.js";

function money(amount: string, currency = "USD"): MajikMoney {
  return MajikMoney.fromMajor(amount, currency);
}

function expectError(callback: () => unknown, code: string): void {
  let thrown: unknown;
  try { callback(); } catch (error) { thrown = error; }
  expect(thrown).toBeInstanceOf(QuantiFiError);
  expect((thrown as QuantiFiError).code).toBe(code);
}

describe("CorporateFinance cost of capital", () => {
  it("calculates CAPM cost of equity using rates on a common basis", () => {
    expect(CorporateFinance.capmCostOfEquity({
      riskFreeRate: "0.04", beta: "1.2", marketRiskPremium: "0.05",
    }).toString()).toBe("0.1");
  });

  it("calculates after-tax debt cost using an explicit scalar tax rate or TaxApplication", () => {
    expect(CorporateFinance.afterTaxCostOfDebt({
      costOfDebt: "0.08", taxAdjustment: { kind: "rate", rate: "0.25" },
    }).afterTaxCost.toString()).toBe("0.06");
    const profile = TaxProfile.create({
      id: "corporate-tax", name: "Explicit Marginal Income Tax",
      rules: [{
        id: "interest", version: "1",
        calculation: {
          kind: "progressive",
          brackets: [{ upTo: money("100"), rate: "0.1" }, { upTo: null, rate: "0.2" }],
        },
      }],
    });
    const result = CorporateFinance.afterTaxCostOfDebt({
      costOfDebt: "0.08",
      taxAdjustment: {
        kind: "application",
        taxableIncomeBeforeInterestDeduction: money("150"),
        application: { context: TaxContext.create({ profile }), ruleId: "interest" },
      },
    });
    expect(result.marginalTaxRate.toString()).toBe("0.2");
    expect(result.taxCalculation?.effectiveRate.toDecimalPlaces(6).toString()).toBe("0.133333");
    expect(result.afterTaxCost.toString()).toBe("0.064");
    expect(result.taxCalculation?.ruleId).toBe("interest");
  });

  it("weights WACC using market values and includes the explicit after-tax debt cost", () => {
    const result = CorporateFinance.weightedAverageCostOfCapital({
      debtMarketValue: money("200"),
      equityMarketValue: money("800"),
      costOfDebt: "0.08",
      costOfEquity: "0.12",
      taxAdjustment: { kind: "rate", rate: "0.25" },
    });
    expect(result.debtWeight.toString()).toBe("0.2");
    expect(result.equityWeight.toString()).toBe("0.8");
    expect(result.wacc.toString()).toBe("0.108");
    expect(result.weightedDebtCost.toString()).toBe("0.012");
    expect(result.weightedEquityCost.toString()).toBe("0.096");
  });

  it("calculates capital structure weights and leverage ratios", () => {
    const weights = CorporateFinance.capitalStructureWeights({
      debtMarketValue: money("200"), equityMarketValue: money("700"), preferredEquityMarketValue: money("100"),
    });
    expect(weights.debtWeight.toString()).toBe("0.2");
    expect(weights.equityWeight.toString()).toBe("0.7");
    expect(weights.preferredEquityWeight.toString()).toBe("0.1");
    expect(weights.debtWeight.add(weights.equityWeight).add(weights.preferredEquityWeight).toString()).toBe("1");
    expect(CorporateFinance.debtToEquity({ debt: money("200"), equity: money("800") }).toString()).toBe("0.25");
    expect(CorporateFinance.debtToCapital({ debt: money("200"), equity: money("800") }).toString()).toBe("0.2");
    expectError(() => CorporateFinance.capitalStructureWeights({
      debtMarketValue: money("0"), equityMarketValue: money("0"),
    }), "DIVISION_BY_ZERO");
  });
});

describe("CorporateFinance beta and capital budgeting", () => {
  it("calculates Hamada-style unlevered and relevered beta with an explicit tax rate", () => {
    const debt = money("500");
    const equity = money("1000");
    expect(CorporateFinance.unleverBeta({
      debt, equity, leveredBeta: "1.5", taxRate: "0.25",
    }).toDecimalPlaces(12).toString()).toBe("1.090909090909");
    expect(CorporateFinance.releverBeta({
      debt, equity, unleveredBeta: "1", taxRate: "0.25",
    }).toString()).toBe("1.375");
  });

  it("calculates project NPV with time zero represented by cash-flow index zero", () => {
    const npv = CorporateFinance.projectNetPresentValue({
      cashFlows: [money("-1000"), money("600"), money("600")],
      discountRatePerPeriod: "0.1",
    });
    expect(npv.toMajorDecimal().toNumber()).toBeCloseTo(41.32, 2);
    expectError(() => CorporateFinance.projectNetPresentValue({
      cashFlows: [money("-1000"), money("600")], discountRatePerPeriod: "-1",
    }), "INVALID_ARGUMENT");
  });

  it("compares debt and equity funding costs without recommending a financing choice", () => {
    const result = CorporateFinance.compareDebtAndEquityFunding({
      costOfDebt: "0.08", costOfEquity: "0.14", taxRate: "0.25",
    });
    expect(result.afterTaxCostOfDebt.toString()).toBe("0.06");
    expect(result.equityCostPremium.toString()).toBe("0.08");
  });

  it("rejects mixed currencies and invalid corporate tax assumptions", () => {
    expectError(() => CorporateFinance.debtToEquity({
      debt: money("100", "USD"), equity: money("100", "EUR"),
    }), "CURRENCY_MISMATCH");
    expectError(() => CorporateFinance.afterTaxCostOfDebt({
      costOfDebt: "0.08", taxAdjustment: { kind: "rate", rate: "1.1" },
    }), "INVALID_ARGUMENT");
  });
});
