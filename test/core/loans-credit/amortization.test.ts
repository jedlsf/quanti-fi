import { describe, expect, it } from "vitest";
import { MajikMoney } from "@thezelijah/majik-money";
import { QuantiFiError } from "../../../src/core/errors/quanti-fi-error.js";
import { moneyToDecimal } from "../../../src/core/numeric/money-adapter.js";
import { QuantiFiDecimal } from "../../../src/core/numeric/decimal-context.js";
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

describe("LoansAndCredit amortization", () => {
  it("reconciles principal, interest, payments, and closing balance", () => {
    const rows = LoansAndCredit.amortizationSchedule({
      principal: money("1000"), periodicRate: "0.01", numberOfPayments: 12,
    });
    expect(rows).toHaveLength(12);
    expect(rows[0].openingBalance.toMajorDecimal().toString()).toBe("1000");
    expect(rows[11].closingBalance.toMajorDecimal().toString()).toBe("0");
    for (let index = 0; index < rows.length - 1; index += 1) {
      expect(rows[index].closingBalance.toMajorDecimal().toString())
        .toBe(rows[index + 1].openingBalance.toMajorDecimal().toString());
      expect(moneyToDecimal(rows[index].payment).toString()).toBe(
        moneyToDecimal(rows[index].principal).add(moneyToDecimal(rows[index].interest)).toString(),
      );
    }
    const principalRepaid = rows.reduce((total, row) => total.add(moneyToDecimal(row.principal)), new QuantiFiDecimal(0));
    expect(principalRepaid.toFixed(2)).toBe("1000.00");
    expect(LoansAndCredit.totalInterest(rows).toMajorDecimal().gt(0)).toBe(true);
  });

  it("supports zero-rate amortization without division by zero", () => {
    const rows = LoansAndCredit.amortizationSchedule({
      principal: money("1000"), periodicRate: "0", numberOfPayments: 4,
    });
    expect(rows.map((row) => row.payment.toMajorDecimal().toString())).toEqual(["250", "250", "250", "250"]);
    expect(rows[3].closingBalance.toMajorDecimal().toString()).toBe("0");
    expect(LoansAndCredit.totalInterest(rows).toMajorDecimal().toString()).toBe("0");
  });

  it("retains a contractual payment and exposes the remaining balloon balance", () => {
    const terms = {
      principal: money("1000"), periodicRate: "0.01", payment: money("100"), paymentsMade: 3,
    };
    const schedule = LoansAndCredit.amortizationSchedule({
      principal: terms.principal, periodicRate: terms.periodicRate,
      payment: terms.payment, numberOfPayments: terms.paymentsMade,
    });
    const balloon = LoansAndCredit.balloonPayment(terms);
    expect(balloon.toMajorDecimal().toString()).toBe(schedule[2].closingBalance.toMajorDecimal().toString());
    expect(balloon.toMajorDecimal().gt(0)).toBe(true);
    expect(LoansAndCredit.remainingBalance({ ...terms, paymentsMade: 0 }).toMajorDecimal().toString()).toBe("1000");
  });

  it("rejects negative amortization and mixed-currency payments", () => {
    expectError(() => LoansAndCredit.amortizationSchedule({
      principal: money("1000"), periodicRate: "0.1", payment: money("1"), numberOfPayments: 2,
    }), "INVALID_ARGUMENT");
    expectError(() => LoansAndCredit.amortizationSchedule({
      principal: money("1000", "USD"), periodicRate: "0.01",
      payment: money("100", "EUR"), numberOfPayments: 2,
    }), "CURRENCY_MISMATCH");
  });
});
