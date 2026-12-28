import { MajikMoney } from "@thezelijah/majik-money";
import { QuantiFiError } from "../errors/quanti-fi-error.js";

/**
 * Validates that a value is a MajikMoney instance with a supported three-letter currency code.
 * @param value Candidate money value.
 * @returns The validated value.
 */
export function assertMoney(value: MajikMoney): MajikMoney {
  if (!(value instanceof MajikMoney) || !/^[A-Z]{3}$/.test(value.currency.code)) {
    throw new QuantiFiError("INVALID_ARGUMENT", "A valid MajikMoney instance is required.");
  }
  return value;
}

/**
 * Rejects aggregation or arithmetic across different currencies.
 * @param values Currency-bearing values to compare.
 * @returns The common currency code.
 */
export function assertSameCurrency(values: readonly MajikMoney[]): string {
  if (values.length === 0) {
    throw new QuantiFiError("EMPTY_COLLECTION", "At least one money value is required.");
  }
  const first = assertMoney(values[0]);
  for (const value of values.slice(1)) {
    assertMoney(value);
    if (value.currency.code !== first.currency.code) {
      throw new QuantiFiError("CURRENCY_MISMATCH", "Money values must use the same currency.", {
        expected: first.currency.code,
        actual: value.currency.code,
      });
    }
  }
  return first.currency.code;
}
