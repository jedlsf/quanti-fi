import { describe, expect, it } from "vitest";
import { MajikMoney } from "@thezelijah/majik-money";
import {
  Accounting,
  CostAccounting,
  FixedIncome,
  LoansAndCredit,
  PortfolioManagement,
  Pricing,
  RiskManagement,
  SaaSEconomics,
  StartupFinance,
  Valuation,
  parseDateOnly,
} from "../../src/index.js";

function money(amount: string, currency = "PHP"): MajikMoney {
  return MajikMoney.fromMajor(amount, currency);
}

describe("Phase 12 cross-domain consumer models", () => {
  it("composes finance, accounting, lending, and startup runway calculations", () => {
    const cogs = CostAccounting.costOfGoodsSold({
      openingInventory: money("10000"),
      purchases: money("50000"),
      purchaseReturns: money("2000"),
      freightIn: money("1000"),
      closingInventory: money("9000"),
    });
    expect(cogs.toMajorDecimal().toString()).toBe("50000");

    const income = Accounting.incomeStatement({
      revenue: money("120000"),
      costOfGoodsSold: cogs,
      operatingExpenses: money("40000"),
      otherIncome: money("500"),
      otherExpenses: money("250"),
      interestExpense: money("1000"),
      incomeTaxExpense: money("5000"),
    });
    expect(income.netIncome.toMajorDecimal().toString()).toBe("24250");

    const balanceSheet = Accounting.balanceSheet({
      assets: [money("180000"), money("45000")],
      liabilities: [money("90000")],
      equity: [money("135000")],
    });
    expect(balanceSheet.balanced).toBe(true);
    expect(balanceSheet.difference.toMajorDecimal().isZero()).toBe(true);

    const cashFlow = Accounting.cashFlowStatement({
      openingCash: money("20000"),
      operatingCashFlows: [money("15000"), money("-5000")],
      investingCashFlows: [money("-2000")],
      financingCashFlows: [money("5000")],
    });
    expect(cashFlow.closingCash.toMajorDecimal().toString()).toBe("33000");

    const loanSchedule = LoansAndCredit.amortizationSchedule({
      principal: money("120000"),
      periodicRate: "0.01",
      numberOfPayments: 12,
    });
    expect(loanSchedule).toHaveLength(12);
    expect(loanSchedule[loanSchedule.length - 1].closingBalance.toMajorDecimal().isZero()).toBe(true);
    expect(LoansAndCredit.totalInterest(loanSchedule).toMajorDecimal().gt(0)).toBe(true);

    const runway = StartupFinance.timeVaryingRunway({
      startingCash: money("100000"),
      minimumCashReserve: money("20000"),
      periods: Array.from({ length: 9 }, (_, index) => ({
        period: index + 1,
        cashInflows: [money("10000")],
        cashOutflows: [money("20000")],
      })),
    });
    expect(runway.status).toBe("breached");
    expect(runway.runwayPeriods).toBe(8);
    expect(runway.firstReserveBreachPeriod).toBe(9);
    expect(runway.forecast.requiredFunding.toMajorDecimal().toString()).toBe("10000");
  });

  it("composes product/service cost formation, pricing, and contribution economics", () => {
    const unitCost = CostAccounting.allocatedCostPerUnit({
      directCosts: [money("6000"), money("2000")],
      allocatedOverhead: money("2000"),
      units: "1000",
    });
    expect(unitCost.toMajorDecimal().toString()).toBe("10");

    const listPrice = Pricing.costPlusPrice({ unitCost, markupRate: "0.4" }).unitPrice;
    expect(listPrice.toMajorDecimal().toString()).toBe("14");

    const discounted = Pricing.applyStackedDiscounts({
      listPrice,
      discountRates: ["0.05", "0.10"],
    });
    expect(discounted.finalPrice.toMajorDecimal().toString()).toBe("11.97");
    expect(discounted.totalDiscount.toMajorDecimal().toString()).toBe("2.03");

    const contribution = CostAccounting.costVolumeProfit({
      sellingPricePerUnit: discounted.finalPrice,
      variableCostPerUnit: unitCost,
      fixedCosts: money("800"),
      units: "1000",
    });
    expect(contribution.revenue.toMajorDecimal().toString()).toBe("11970");
    expect(contribution.contribution.toMajorDecimal().toString()).toBe("1970");
    expect(contribution.operatingIncome.toMajorDecimal().toString()).toBe("1170");
  });

  it("composes subscription revenue, SaaS unit economics, and forward ARR", () => {
    const mrr = SaaSEconomics.monthlyRecurringRevenue({
      basis: "net-of-recurring-discounts",
      items: [
        ...Array.from({ length: 10 }, () => ({
          recurringAmount: money("1200"),
          billingIntervalMonths: "12",
        })),
        ...Array.from({ length: 10 }, () => ({
          recurringAmount: money("100"),
          billingIntervalMonths: "1",
        })),
      ],
    });
    expect(mrr.mrr.toMajorDecimal().toString()).toBe("2000");

    const forecast = SaaSEconomics.subscriptionRevenueForecast({
      startingMrr: mrr.mrr,
      periods: [
        {
          period: 1,
          newMrr: money("250"),
          expansionMrr: money("100"),
          reactivationMrr: money("25"),
          contractionMrr: money("50"),
          churnedMrr: money("75"),
        },
        {
          period: 2,
          newMrr: money("300"),
          expansionMrr: money("125"),
          reactivationMrr: money("25"),
          contractionMrr: money("50"),
          churnedMrr: money("100"),
        },
      ],
    });
    expect(forecast.endingMrr.toMajorDecimal().toString()).toBe("2550");
    expect(SaaSEconomics.arrFromMrr({ mrr: forecast.endingMrr }).toMajorDecimal().toString()).toBe("30600");

    const cac = SaaSEconomics.customerAcquisitionCost({
      acquisitionCosts: [money("1500"), money("500")],
      newCustomersAcquired: "40",
    });
    expect(cac.toMajorDecimal().toString()).toBe("50");

    const arpa = SaaSEconomics.averageRevenuePerAccount({
      mrr: mrr.mrr,
      activeAccounts: "20",
    });
    expect(arpa.toMajorDecimal().toString()).toBe("100");

    const ltv = SaaSEconomics.simpleLifetimeValue({
      monthlyAverageRevenuePerAccount: arpa,
      grossMargin: "0.8",
      monthlyCustomerChurnRate: "0.05",
    });
    expect(ltv.toMajorDecimal().toString()).toBe("1600");

    expect(SaaSEconomics.cacPaybackPeriods({
      customerAcquisitionCost: cac,
      contributionPerCustomerPerPeriod: money("80"),
    }).toString()).toBe("0.625");
  });

  it("composes DCF, dated bond cash flows, and portfolio risk analytics", () => {
    const dcf = Valuation.discountedCashFlowToFirm({
      forecastCashFlows: [money("150000"), money("180000"), money("210000")],
      terminalValue: money("2500000"),
      waccPerPeriod: "0.10",
    });
    expect(dcf.enterpriseValue.toMajorDecimal().gt(0)).toBe(true);
    expect(
      dcf.presentValueOfForecastCashFlows
        .toMajorDecimal()
        .add(dcf.presentValueOfTerminalValue.toMajorDecimal())
        .eq(dcf.enterpriseValue.toMajorDecimal()),
    ).toBe(true);

    const bondCashFlows = FixedIncome.generateBondCashFlows({
      notional: money("10000"),
      annualCouponRate: "0.05",
      dayCountConvention: "ACT/365F",
      periods: [
        {
          accrualStartDate: parseDateOnly("2026-01-01"),
          accrualEndDate: parseDateOnly("2027-01-01"),
          paymentDate: parseDateOnly("2027-01-01"),
        },
        {
          accrualStartDate: parseDateOnly("2027-01-01"),
          accrualEndDate: parseDateOnly("2028-01-01"),
          paymentDate: parseDateOnly("2028-01-01"),
          principalRepayment: money("10000"),
        },
      ],
    });
    expect(bondCashFlows.map((flow) => flow.amount.toMajorDecimal().toString())).toEqual(["500", "10500"]);

    const bondPrice = FixedIncome.dirtyPrice({
      settlementDate: parseDateOnly("2026-01-01"),
      dayCountConvention: "ACT/365F",
      compoundingFrequency: 1,
      cashFlows: bondCashFlows,
      yieldRate: "0.05",
    });
    expect(bondPrice.toMajorDecimal().toString()).toBe("10000");

    const portfolioVolatility = PortfolioManagement.portfolioVolatility({
      weights: ["0.6", "0.4"],
      covarianceMatrix: [
        ["0.04", "0.006"],
        ["0.006", "0.01"],
      ],
    });
    expect(portfolioVolatility.gt(0)).toBe(true);
    expect(portfolioVolatility.toNumber()).toBeCloseTo(Math.sqrt(0.01888), 10);

    const varResult = RiskManagement.parametricNormalValueAtRisk({
      meanLoss: money("100"),
      standardDeviationLoss: money("20"),
      confidenceLevel: "0.95",
    });
    expect(varResult.valueAtRisk.toMajorDecimal().gt("100")).toBe(true);

    const drawdown = RiskManagement.maximumDrawdown({
      wealthValues: [money("1000"), money("1200"), money("1100"), money("900"), money("1050")],
    });
    expect(drawdown.drawdownAmount.toMajorDecimal().toString()).toBe("300");
    expect(drawdown.drawdownFraction.toString()).toBe("0.25");
  });

  it("accepts the published MajikMoney type as the currency contract across domains", () => {
    const publishedMoney: MajikMoney = MajikMoney.fromMajor("1000", "PHP");

    const runway = StartupFinance.constantBurnRunway({
      cashBalance: publishedMoney,
      minimumCashReserve: money("100"),
      averageMonthlyNetBurn: money("50"),
    });
    expect(runway.runwayMonths?.toString()).toBe("18");

    const loanPayment = LoansAndCredit.payment({
      principal: publishedMoney,
      periodicRate: "0.01",
      numberOfPayments: 12,
    });
    expect(loanPayment.toMajorDecimal().gt(0)).toBe(true);

    const dcf = Valuation.discountedCashFlowToFirm({
      forecastCashFlows: [publishedMoney],
      terminalValue: money("100"),
      waccPerPeriod: "0.1",
    });
    expect(dcf.enterpriseValue.toMajorDecimal().gt(0)).toBe(true);
  });
});
