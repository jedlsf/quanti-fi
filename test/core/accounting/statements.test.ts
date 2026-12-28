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

describe("Accounting standards-referenced measurement arithmetic", () => {
  it("calculates IAS 2 lower of cost and net realisable value", () => {
    const result = Accounting.lowerOfCostAndNetRealizableValue({ inventoryCost: money("120"), netRealizableValue: money("95") });
    expect(result.inventoryCarryingAmount.toMajorDecimal().toString()).toBe("95");
    expect(result.writeDown.toMajorDecimal().toString()).toBe("25");
  });
  it("calculates IAS 36 impairment and caps reversals, excluding goodwill", () => {
    const assessment = Accounting.impairmentAssessment({ carryingAmount: money("200"), fairValueLessCostsOfDisposal: money("150"), valueInUse: money("170") });
    expect(assessment.recoverableAmount.toMajorDecimal().toString()).toBe("170");
    expect(assessment.impairmentLoss.toMajorDecimal().toString()).toBe("30");
    const reversal = Accounting.impairmentReversal({ assetKind: "other", currentCarryingAmount: money("140"), recoverableAmount: money("190"), carryingAmountWithoutPriorImpairment: money("160") });
    expect(reversal.reversalAmount.toMajorDecimal().toString()).toBe("20");
    expect(reversal.carryingAmountAfterReversal.toMajorDecimal().toString()).toBe("160");
    const goodwill = Accounting.impairmentReversal({ assetKind: "goodwill", currentCarryingAmount: money("140"), recoverableAmount: money("190"), carryingAmountWithoutPriorImpairment: money("160") });
    expect(goodwill.reversalAmount.toMajorDecimal().toString()).toBe("0");
  });
  it("measures IAS 12 deferred tax asset and liability separately", () => {
    const result = Accounting.deferredTaxBalances({ taxableTemporaryDifference: money("100"), recognizedDeductibleTemporaryDifference: money("80"), expectedApplicableTaxRate: "0.25" });
    expect(result.deferredTaxLiability.toMajorDecimal().toString()).toBe("25");
    expect(result.deferredTaxAsset.toMajorDecimal().toString()).toBe("20");
    expect(result.expectedApplicableTaxRate.toString()).toBe("0.25");
  });
});
