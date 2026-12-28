import type { MajikMoney } from "@thezelijah/majik-money";
import { QuantiFiDecimal, type QuantiFiDecimalInstance } from "../numeric/decimal-context.js";
import { decimalToMoney, moneyToDecimal } from "../numeric/money-adapter.js";
import { QuantiFiError } from "../errors/quanti-fi-error.js";
import { assertSameCurrency } from "../validation/currency.js";

/** Sums a non-empty, single-currency collection without intermediate currency rounding. */
export function sumMoney(values: readonly MajikMoney[], field = "values"): { readonly currency: string; readonly amount: QuantiFiDecimalInstance } {
  if (!Array.isArray(values) || values.length === 0) {
    throw new QuantiFiError("EMPTY_COLLECTION", field + " must contain at least one monetary value.");
  }
  const currency = assertSameCurrency(values);
  const amount = values.reduce((total, value) => total.add(moneyToDecimal(value)), new QuantiFiDecimal(0));
  return Object.freeze({ currency, amount });
}

/** Adds two same-currency values and rounds only at the returned MajikMoney boundary. */
export function addMoney(left: MajikMoney, right: MajikMoney): MajikMoney {
  const currency = assertSameCurrency([left, right]);
  return decimalToMoney(moneyToDecimal(left).add(moneyToDecimal(right)), currency);
}

/** Subtracts two same-currency values and rounds only at the returned MajikMoney boundary. */
export function subtractMoney(left: MajikMoney, right: MajikMoney): MajikMoney {
  const currency = assertSameCurrency([left, right]);
  return decimalToMoney(moneyToDecimal(left).minus(moneyToDecimal(right)), currency);
}

/** Rejects negative monetary inputs for cost, price, and allocation calculations. */
export function assertNonNegativeMoney(value: MajikMoney, field: string): QuantiFiDecimalInstance {
  const amount = moneyToDecimal(value);
  if (amount.lt(0)) {
    throw new QuantiFiError("INVALID_ARGUMENT", field + " must be zero or greater.", { field, value: amount.toString() });
  }
  return amount;
}

/** Divides same-currency money values using a strictly positive denominator. */
export function moneyRatio(numerator: MajikMoney, denominator: MajikMoney, field: string): QuantiFiDecimalInstance {
  const amounts = [numerator, denominator];
  assertSameCurrency(amounts);
  const divisor = moneyToDecimal(denominator);
  if (divisor.isZero()) throw new QuantiFiError("DIVISION_BY_ZERO", field + " must not be zero.", { field });
  if (divisor.lt(0)) throw new QuantiFiError("INVALID_ARGUMENT", field + " must be greater than zero.", { field });
  return moneyToDecimal(numerator).div(divisor);
}

/** Converts a non-negative decimal amount into the requested currency. */
export function nonNegativeMoneyFromDecimal(amount: QuantiFiDecimalInstance, currency: string, field: string): MajikMoney {
  if (amount.lt(0)) throw new QuantiFiError("INVALID_ARGUMENT", field + " must be zero or greater.", { field, value: amount.toString() });
  return decimalToMoney(amount, currency);
}
