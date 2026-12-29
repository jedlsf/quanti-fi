import type { MajikMoney } from "@thezelijah/majik-money";
import {
  QuantiFiDecimal,
  type QuantiFiDecimalInstance,
} from "../numeric/decimal-context.js";
import { decimalToMoney, moneyToDecimal } from "../numeric/money-adapter.js";
import { toDecimal } from "../numeric/decimal-input.js";
import { QuantiFiError } from "../errors/quanti-fi-error.js";
import { assertMoney, assertSameCurrency } from "../validation/currency.js";
import { assertPeriod } from "../validation/period.js";
import { MAX_AMORTIZATION_PERIODS } from "../validation/resource-limits.js";
import type {
  AmortizationInput,
  AmortizationRow,
  LoanPaymentInput,
} from "./types.js";

function validatedRate(
  value: LoanPaymentInput["periodicRate"],
): QuantiFiDecimalInstance {
  const rate = toDecimal(value);
  if (!new QuantiFiDecimal(1).add(rate).gt(0)) {
    throw new QuantiFiError(
      "INVALID_ARGUMENT",
      "periodicRate must be greater than -1.",
    );
  }
  return rate;
}

/**
 * Calculates the regular level payment for a loan.
 * @param input Principal, effective periodic rate, and number of payments.
 * @returns Currency-rounded level payment.
 */
export function calculateLoanPayment(input: LoanPaymentInput): MajikMoney {
  assertMoney(input.principal);
  const periods = assertPeriod(input.numberOfPayments, { allowZero: false });
  const rate = validatedRate(input.periodicRate);
  const principal = moneyToDecimal(input.principal);
  const amount = rate.isZero()
    ? principal.div(periods)
    : principal
        .mul(rate)
        .div(
          new QuantiFiDecimal(1).minus(
            new QuantiFiDecimal(1).add(rate).pow(-periods),
          ),
        );
  if (!amount.gt(0))
    throw new QuantiFiError(
      "INVALID_ARGUMENT",
      "The derived payment must be positive.",
    );
  return decimalToMoney(amount, input.principal.currency.code);
}

/**
 * Builds an immutable, period-based amortization schedule with interest rounded per row.
 * The final derived payment is adjusted to clear the remaining balance. A caller-supplied
 * payment is retained as the contractual installment and any remaining balance is visible.
 * Negative amortization is rejected rather than silently capitalized.
 * @param input Loan terms and an optional contractual level payment.
 * @returns Frozen rows with currency-rounded amounts.
 */
export function calculateAmortizationSchedule(
  input: AmortizationInput,
): readonly AmortizationRow[] {
  assertMoney(input.principal);
  const periods = assertPeriod(input.numberOfPayments, { allowZero: false });
  if (periods > MAX_AMORTIZATION_PERIODS) {
    throw new QuantiFiError("RESOURCE_LIMIT_EXCEEDED", "Amortization schedule exceeds the supported period count.", {
      maximum: MAX_AMORTIZATION_PERIODS, actual: periods,
    });
  }
  const rate = validatedRate(input.periodicRate);
  const currency = input.principal.currency.code;
  if (input.payment !== undefined) {
    assertMoney(input.payment);
    assertSameCurrency([input.principal, input.payment]);
    if (!moneyToDecimal(input.payment).gt(0)) {
      throw new QuantiFiError(
        "INVALID_ARGUMENT",
        "payment must be greater than zero.",
      );
    }
  }
  const isContractual = input.payment !== undefined;
  const scheduledPayment = input.payment ?? calculateLoanPayment(input);
  const scheduledAmount = moneyToDecimal(scheduledPayment);
  let opening = moneyToDecimal(input.principal);
  const rows: AmortizationRow[] = [];

  for (let period = 1; period <= periods; period += 1) {
    const interestMoney = decimalToMoney(opening.mul(rate), currency);
    const interest = moneyToDecimal(interestMoney);
    const amountDue = opening.add(interest);
    let paymentAmount =
      !isContractual && period === periods ? amountDue : scheduledAmount;

    if (paymentAmount.lt(interest)) {
      throw new QuantiFiError(
        "INVALID_ARGUMENT",
        "Payment is insufficient to cover period interest; negative amortization is not supported.",
        {
          period,
          interest: interest.toString(),
          payment: paymentAmount.toString(),
        },
      );
    }
    if (paymentAmount.gt(amountDue)) paymentAmount = amountDue;

    const paymentMoney = decimalToMoney(paymentAmount, currency);
    const roundedPayment = moneyToDecimal(paymentMoney);
    const principalAmount = roundedPayment.minus(interest);
    if (principalAmount.lt(0) || principalAmount.gt(opening)) {
      throw new QuantiFiError(
        "INVALID_ARGUMENT",
        "Rounded payment does not produce a valid principal reduction.",
        { period },
      );
    }
    const closing = opening.minus(principalAmount);
    const row: AmortizationRow = Object.freeze({
      period,
      openingBalance: decimalToMoney(opening, currency),
      payment: paymentMoney,
      interest: interestMoney,
      principal: decimalToMoney(principalAmount, currency),
      closingBalance: decimalToMoney(closing, currency),
    });
    rows.push(row);
    opening = closing;
  }

  return Object.freeze(rows);
}

/**
 * Calculates a remaining loan balance after the supplied regular payments.
 * Uses the same per-period interest and currency-rounding policy as the schedule.
 * @param principal Original principal.
 * @param periodicRate Effective interest rate per payment period.
 * @param payment Contractual payment per period.
 * @param paymentsMade Number of payments already made.
 * @returns Currency-rounded remaining balance.
 */
export function calculateRemainingBalance(
  principal: MajikMoney,
  periodicRate: LoanPaymentInput["periodicRate"],
  payment: MajikMoney,
  paymentsMade: number,
): MajikMoney {
  const elapsed = assertPeriod(paymentsMade);
  assertMoney(principal);
  assertMoney(payment);
  assertSameCurrency([principal, payment]);
  if (elapsed === 0) return principal;
  const rows = calculateAmortizationSchedule({
    principal,
    periodicRate,
    payment,
    numberOfPayments: elapsed,
  });
  return rows[rows.length - 1].closingBalance;
}

/** Adds two or more same-currency amounts without a number conversion. */
export function sumLoanAmounts(values: readonly MajikMoney[]): MajikMoney {
  const currency = assertSameCurrency(values);
  const total = values.reduce(
    (sum, value) => sum.add(moneyToDecimal(value)),
    new QuantiFiDecimal(0),
  );
  return decimalToMoney(total, currency);
}
