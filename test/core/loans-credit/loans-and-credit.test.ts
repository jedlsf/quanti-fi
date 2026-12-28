import { describe, expect, it } from "vitest";
import { MajikMoney } from "@thezelijah/majik-money";
import { QuantiFiError } from "../../../src/core/errors/quanti-fi-error.js";
import { LoansAndCredit } from "../../../src/core/loans-credit/loans-and-credit.js";

function money(amount: string, currency = "USD"): MajikMoney {
  return MajikMoney.fromMajor(amount, currency);
}

function expectError(callback: () => unknown, code: string): void {
  let thrown: unknown;
  try { callback(); } catch (error) { thrown = error; }
  expect(thrown).toBeInstanceOf(QuantiFiError);
  expect((thrown as QuantiFiError).code).toBe(code);
}

describe("LoansAndCredit payment and rate calculations", () => {
  it("calculates a level payment, including the zero-rate limit", () => {
    expect(LoansAndCredit.payment({ principal: money("1000"), periodicRate: "0", numberOfPayments: 4 }).toMajorDecimal().toString()).toBe("250");
    expect(LoansAndCredit.payment({ principal: money("1000"), periodicRate: "0.01", numberOfPayments: 12 }).toMajorDecimal().toFixed(2)).toBe("88.85");
    expectError(() => LoansAndCredit.payment({ principal: money("1000"), periodicRate: "0.01", numberOfPayments: 0 }), "INVALID_PERIOD");
  });

  it("keeps EAR and nominal annual rate separate", () => {
    expect(LoansAndCredit.effectiveAnnualRate({ periodicRate: "0.01", periodsPerYear: 12 }).toFixed(8)).toBe("0.12682503");
    expect(LoansAndCredit.nominalAnnualRate({ periodicRate: "0.01", periodsPerYear: 12 }).toFixed(8)).toBe("0.12000000");
    expectError(() => LoansAndCredit.effectiveAnnualRate({ periodicRate: "-1", periodsPerYear: 12 }), "INVALID_ARGUMENT");
    expectError(() => LoansAndCredit.effectiveAnnualRate({ periodicRate: "0.01", periodsPerYear: 0 }), "INVALID_ARGUMENT");
  });

  it("calculates accrued interest with explicit dates and day count", () => {
    expect(LoansAndCredit.accruedInterest({
      principal: money("1000"),
      annualRate: "0.1",
      startDate: "2026-01-01",
      endDate: "2026-01-31",
      dayCountConvention: "ACT/365F",
    }).toMajorDecimal().toFixed(2)).toBe("8.22");
    expectError(() => LoansAndCredit.accruedInterest({
      principal: money("1000"), annualRate: "0.1",
      startDate: "2026-02-01", endDate: "2026-01-01",
      dayCountConvention: "ACT/365F",
    }), "INVALID_ARGUMENT");
  });

  it("calculates LTV, DSCR, and clearly labelled simplified expected loss", () => {
    expect(LoansAndCredit.loanToValue({ loanAmount: money("500"), collateralValue: money("1000") }).toString()).toBe("0.5");
    expect(LoansAndCredit.debtServiceCoverageRatio({ netOperatingIncome: money("100"), debtService: money("80") }).toString()).toBe("1.25");
    expect(LoansAndCredit.simplifiedExpectedCreditLoss({
      probabilityOfDefault: "0.02", lossGivenDefault: "0.4", exposureAtDefault: money("10000"),
    }).toMajorDecimal().toString()).toBe("80");
    expectError(() => LoansAndCredit.simplifiedExpectedCreditLoss({
      probabilityOfDefault: "1.01", lossGivenDefault: "0.4", exposureAtDefault: money("10000"),
    }), "INVALID_ARGUMENT");
  });

  it("solves a regular US closed-end APR and preserves the selected method", () => {
    const result = LoansAndCredit.usRegZClosedEndApr({
      amountFinanced: money("10000"),
      payments: Array.from({ length: 12 }, (_, index) => ({ period: index + 1, amount: money("1000") })),
      periodsPerYear: 12,
      method: "actuarial",
    });
    expect(result.jurisdiction).toBe("US");
    expect(result.method).toBe("actuarial");
    expect(result.unitPeriodRate.gt(0)).toBe(true);
    expect(result.nominalApr.gt(result.unitPeriodRate)).toBe(true);
  });

  it("solves dated Philippine BSP bank EIR from net proceeds and actual cash flows", () => {
    const result = LoansAndCredit.philippineBspBankEffectiveInterestRate({
      netProceeds: money("10000"),
      originationDate: "2026-01-01",
      payments: [
        { date: "2026-07-01", amount: money("6000") },
        { date: "2027-01-01", amount: money("6000") },
      ],
      dayCountConvention: "ACT/365F",
    });
    expect(result.jurisdiction).toBe("PH");
    expect(result.method).toBe("BSP_BANK_EIR");
    expect(result.effectiveAnnualRate.gt(0)).toBe(true);
  });

  it("adds payoff components only when currencies match", () => {
    expect(LoansAndCredit.payoffAmount({
      remainingBalance: money("100"), accruedInterest: money("5"), fees: money("2"),
    }).toMajorDecimal().toString()).toBe("107");
    expectError(() => LoansAndCredit.payoffAmount({
      remainingBalance: money("100", "USD"), fees: money("2", "EUR"),
    }), "CURRENCY_MISMATCH");
  });
});
