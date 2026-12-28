import { QuantiFiDecimal, type QuantiFiDecimalInstance } from "../numeric/decimal-context.js";
import { toDecimal, type DecimalInput } from "../numeric/decimal-input.js";
import { QuantiFiError } from "../errors/quanti-fi-error.js";

/**
 * Calculates a generic unit rate as a numerator quantity per one denominator unit.
 * The denominator must be strictly positive; quantities must use caller-compatible units.
 */
export function unitRate(
  numerator: DecimalInput,
  denominator: DecimalInput,
): QuantiFiDecimalInstance {
  const divisor = toDecimal(denominator);
  if (divisor.isZero()) throw new QuantiFiError("DIVISION_BY_ZERO", "Unit-rate denominator must not be zero.");
  if (divisor.isNegative()) throw new QuantiFiError("INVALID_ARGUMENT", "Unit-rate denominator must be positive.");
  return toDecimal(numerator).div(divisor);
}

/**
 * Calculates the average rate of change between two values over a positive elapsed interval.
 * Formula: (finalValue − initialValue) / elapsed.
 */
export function averageRateOfChange(
  initialValue: DecimalInput,
  finalValue: DecimalInput,
  elapsed: DecimalInput,
): QuantiFiDecimalInstance {
  const interval = toDecimal(elapsed);
  if (!interval.isPositive()) {
    throw new QuantiFiError("INVALID_ARGUMENT", "elapsed must be strictly positive.");
  }
  return toDecimal(finalValue).minus(toDecimal(initialValue)).div(interval);
}
