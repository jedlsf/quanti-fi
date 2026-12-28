import { describe, expect, it } from "vitest";
import { MajikMoney } from "@thezelijah/majik-money";
import { QuantiFiError } from "../../../src/core/errors/quanti-fi-error.js";
import { BusinessFinance } from "../../../src/core/business-finance/business-finance.js";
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

describe("BusinessFinance totals, profitability, and margins", () => {
  it("sums revenue and expense components without mixing currencies", () => {
    expect(BusinessFinance.totalRevenue([money("120"), money("80")]).toMajorDecimal().toString()).toBe("200");
    expect(BusinessFinance.totalExpenses([money("20"), money("30")]).toMajorDecimal().toString()).toBe("50");
    expectError(() => BusinessFinance.totalRevenue([]), "EMPTY_COLLECTION");
    expectError(() => BusinessFinance.totalExpenses([money("10", "USD"), money("5", "EUR")]), "CURRENCY_MISMATCH");
  });

  it("calculates gross, operating, and net profit and their distinct margins", () => {
    const grossInput = { revenue: money("1000"), costOfGoodsSold: money("400") };
    const operatingInput = { ...grossInput, operatingExpenses: money("200") };
    expect(BusinessFinance.grossProfit(grossInput).toMajorDecimal().toString()).toBe("600");
    expect(BusinessFinance.operatingProfit(operatingInput).toMajorDecimal().toString()).toBe("400");
    expect(BusinessFinance.netProfit({
      ...operatingInput, otherIncome: money("20"), otherExpenses: money("30"),
      interestExpense: money("10"), incomeTaxExpense: money("80"),
    }).toMajorDecimal().toString()).toBe("300");
    expect(BusinessFinance.grossMargin(grossInput).toString()).toBe("0.6");
    expect(BusinessFinance.operatingMargin(operatingInput).toString()).toBe("0.4");
    expect(BusinessFinance.netMargin({ revenue: money("1000"), netIncome: money("300") }).toString()).toBe("0.3");
    expectError(() => BusinessFinance.grossMargin({ revenue: money("0"), costOfGoodsSold: money("0") }), "DIVISION_BY_ZERO");
    expectError(() => BusinessFinance.grossMargin({ revenue: money("-1"), costOfGoodsSold: money("0") }), "INVALID_ARGUMENT");
  });
});

describe("BusinessFinance contribution and operating metrics", () => {
  it("calculates contribution, break-even, and target-profit volume", () => {
    expect(BusinessFinance.contributionMarginAmount({ revenue: money("1000"), variableCosts: money("600") }).toMajorDecimal().toString()).toBe("400");
    expect(BusinessFinance.contributionMargin({ revenue: money("1000"), variableCosts: money("600") }).toString()).toBe("0.4");
    expect(BusinessFinance.contributionPerUnit({ sellingPricePerUnit: money("50"), variableCostPerUnit: money("30") }).toMajorDecimal().toString()).toBe("20");
    const input = { fixedCosts: money("1000"), sellingPricePerUnit: money("50"), variableCostPerUnit: money("30") };
    expect(BusinessFinance.breakEvenUnits(input).toString()).toBe("50");
    expect(BusinessFinance.breakEvenRevenue({ fixedCosts: money("1000"), contributionMarginRatio: "0.4" }).toMajorDecimal().toString()).toBe("2500");
    expectError(() => BusinessFinance.breakEvenRevenue({ fixedCosts: money("1000"), contributionMarginRatio: "1.1" }), "INVALID_ARGUMENT");
    expect(BusinessFinance.targetProfitUnits({ ...input, targetOperatingProfit: money("500") }).toString()).toBe("75");
  });

  it("calculates operating leverage, revenue growth, and expense ratio", () => {
    expect(BusinessFinance.degreeOfOperatingLeverage({ contributionMargin: money("400"), operatingIncome: money("100") }).toString()).toBe("4");
    expect(BusinessFinance.revenueGrowth({ previousRevenue: money("1000"), currentRevenue: money("1250") }).toString()).toBe("0.25");
    expect(BusinessFinance.expenseToRevenueRatio({ expenses: money("200"), revenue: money("1000") }).toString()).toBe("0.2");
    expectError(() => BusinessFinance.degreeOfOperatingLeverage({ contributionMargin: money("100"), operatingIncome: money("0") }), "DIVISION_BY_ZERO");
    expectError(() => BusinessFinance.breakEvenUnits({ fixedCosts: money("100"), sellingPricePerUnit: money("10"), variableCostPerUnit: money("10") }), "INVALID_ARGUMENT");
  });

  it("applies only an explicitly selected tax rule to an explicit taxable base", () => {
    const profile = TaxProfile.create({
      id: "test", name: "Test", rules: [{ id: "income", version: "1", calculation: { kind: "percentage", rate: "0.1" } }],
    });
    const result = BusinessFinance.afterTaxProfit({
      preTaxProfit: money("1000"), taxableBase: money("800"),
      application: { context: TaxContext.create({ profile }), ruleId: "income" },
    });
    expect(result.taxAmount.toMajorDecimal().toString()).toBe("80");
    expect(result.afterTaxProfit.toMajorDecimal().toString()).toBe("920");
    expect(result.taxCalculation.ruleId).toBe("income");
  });
});

describe("BusinessFinance working-capital planning", () => {
  it("calculates DSO, DIO, DPO and the cash-conversion cycle", () => {
    const result = BusinessFinance.cashConversionCycle({ averageTradeReceivables: money("25"), creditSalesRevenue: money("200"), averageInventory: money("20"), costOfGoodsSold: money("100"), averageTradePayables: money("15"), creditPurchases: money("150"), daysInPeriod: "360" });
    expect(result.daysSalesOutstanding.toString()).toBe("45");
    expect(result.daysInventoryOutstanding.toString()).toBe("72");
    expect(result.daysPayablesOutstanding.toString()).toBe("36");
    expect(result.cashConversionCycle.toString()).toBe("81");
  });
  it("forecasts working-capital balances from explicit turnover-day drivers", () => {
    const result = BusinessFinance.workingCapitalForecast({ creditSalesRevenue: money("200"), costOfGoodsSold: money("100"), creditPurchases: money("150"), daysSalesOutstanding: "45", daysInventoryOutstanding: "72", daysPayablesOutstanding: "36", daysInPeriod: "360" });
    expect(result.forecastTradeReceivables.toMajorDecimal().toString()).toBe("25");
    expect(result.forecastInventory.toMajorDecimal().toString()).toBe("20");
    expect(result.forecastTradePayables.toMajorDecimal().toString()).toBe("15");
    expect(result.netOperatingWorkingCapital.toMajorDecimal().toString()).toBe("30");
  });
});
