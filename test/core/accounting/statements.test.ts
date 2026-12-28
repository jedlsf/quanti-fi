import { describe, expect, it } from "vitest";
import { MajikMoney } from "@thezelijah/majik-money";
import { QuantiFiError } from "../../../src/core/errors/quanti-fi-error.js";
import { Accounting } from "../../../src/core/accounting/accounting.js";

function money(amount: string, currency = "USD"): MajikMoney {
  return MajikMoney.fromMajor(amount, currency);
}

function expectError(callback: () => unknown, code: string): void {
  let thrown: unknown;
  try { callback(); } catch (error) { thrown = error; }
  expect(thrown).toBeInstanceOf(QuantiFiError);
  expect((thrown as QuantiFiError).code).toBe(code);
}

describe("Accounting accruals, working capital, and ratios", () => {
  it("calculates expense and revenue accrual balances", () => {
    expect(Accounting.expenseAccrual({ expenseIncurred: money("100"), amountPaid: money("60") }).toMajorDecimal().toString()).toBe("40");
    expect(Accounting.revenueAccrual({ revenueEarned: money("120"), cashReceived: money("90") }).toMajorDecimal().toString()).toBe("30");
    expect(Accounting.prepaidExpenseRecognition({ amount: money("120"), periodsRecognized: 2, totalPeriods: 12 }).toMajorDecimal().toString()).toBe("20");
    expect(Accounting.deferredRevenueRecognition({ amount: money("120"), periodsRecognized: 2, totalPeriods: 12 }).toMajorDecimal().toString()).toBe("20");
  });

  it("calculates net and explicitly adjusted operating working capital", () => {
    expect(Accounting.workingCapital({ currentAssets: money("500"), currentLiabilities: money("300") }).toMajorDecimal().toString()).toBe("200");
    expect(Accounting.operatingWorkingCapital({
      currentAssets: money("500"), currentLiabilities: money("300"),
      cashAndCashEquivalents: money("100"), interestBearingCurrentDebt: money("50"),
    }).toMajorDecimal().toString()).toBe("150");
  });

  it("uses an explicit quick-ratio component policy", () => {
    expect(Accounting.currentRatio(money("500"), money("250")).toString()).toBe("2");
    expect(Accounting.quickRatio({
      currentLiabilities: money("250"),
      components: { kind: "cash-receivables", cash: money("50"), marketableSecurities: money("25"), receivables: money("125") },
    }).toString()).toBe("0.8");
    expect(Accounting.quickRatio({
      currentLiabilities: money("250"),
      components: { kind: "current-assets-less-inventory-prepayments", currentAssets: money("500"), inventory: money("200"), prepaidExpenses: money("50") },
    }).toString()).toBe("1");
    expectError(() => Accounting.currentRatio(money("500"), money("0")), "DIVISION_BY_ZERO");
  });
});

describe("Accounting statement arithmetic", () => {
  it("calculates a typed simplified income statement", () => {
    const result = Accounting.incomeStatement({
      revenue: money("10000"), costOfGoodsSold: money("4000"), operatingExpenses: money("2000"),
      otherIncome: money("100"), otherExpenses: money("200"), interestExpense: money("300"),
      incomeTaxExpense: money("600"),
    });
    expect(result.grossProfit.toMajorDecimal().toString()).toBe("6000");
    expect(result.operatingIncome.toMajorDecimal().toString()).toBe("4000");
    expect(result.incomeBeforeTax.toMajorDecimal().toString()).toBe("3600");
    expect(result.netIncome.toMajorDecimal().toString()).toBe("3000");
    expectError(() => Accounting.incomeStatement({
      revenue: money("10000", "USD"), costOfGoodsSold: money("4000", "EUR"), operatingExpenses: money("2000"),
      otherIncome: money("100"), otherExpenses: money("200"), interestExpense: money("300"),
      incomeTaxExpense: money("600"),
    }), "CURRENCY_MISMATCH");
  });

  it("checks the balance-sheet equation", () => {
    const result = Accounting.balanceSheet({
      assets: [money("700"), money("300")],
      liabilities: [money("400"), money("200")],
      equity: [money("400")],
    });
    expect(result.totalAssets.toMajorDecimal().toString()).toBe("1000");
    expect(result.difference.toMajorDecimal().toString()).toBe("0");
    expect(result.balanced).toBe(true);
  });

  it("calculates indirect operating cash flow and cash movement", () => {
    expect(Accounting.indirectOperatingCashFlow({
      netIncome: money("100"), nonCashExpenses: [money("20")],
      changeInOperatingAssets: money("10"), changeInOperatingLiabilities: money("5"),
      nonOperatingGains: money("3"), nonOperatingLosses: money("2"),
    }).toMajorDecimal().toString()).toBe("114");

    const result = Accounting.cashFlowStatement({
      openingCash: money("100"),
      operatingCashFlows: [money("50")],
      investingCashFlows: [money("-20")],
      financingCashFlows: [money("10")],
    });
    expect(result.netChangeInCash.toMajorDecimal().toString()).toBe("40");
    expect(result.closingCash.toMajorDecimal().toString()).toBe("140");
  });

  it("calculates basic EPS and a simplified amortized-cost roll-forward", () => {
    expect(Accounting.basicEarningsPerShare(money("1000"), "100").toMajorDecimal().toString()).toBe("10");
    const result = Accounting.amortizedCostRollForward({
      openingAmortizedCost: money("1000"), effectiveInterestRatePerPeriod: "0.1", cashReceived: money("80"),
    });
    expect(result.interestIncome.toMajorDecimal().toString()).toBe("100");
    expect(result.closingAmortizedCost.toMajorDecimal().toString()).toBe("1020");
  });
});
