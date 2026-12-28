import { QuantiFiError } from "../errors/quanti-fi-error.js";
import { toDecimal, type DecimalInput } from "../numeric/decimal-input.js";
import type { QuantiFiDecimalInstance } from "../numeric/decimal-context.js";

/** Validates and returns a finite decimal value. */
export function assertFinite(value: DecimalInput, field = "value"): QuantiFiDecimalInstance {
  try {
    return toDecimal(value);
  } catch (cause) {
    if (cause instanceof QuantiFiError) {
      throw new QuantiFiError(cause.code, `${field}: ${cause.message}`, { field, value: String(value) }, { cause });
    }
    throw cause;
  }
}

/** Validates that a decimal value is strictly positive. */
export function assertPositive(value: DecimalInput, field = "value"): QuantiFiDecimalInstance {
  const decimal = assertFinite(value, field);
  if (!decimal.isPositive()) {
    throw new QuantiFiError("INVALID_ARGUMENT", `${field} must be greater than zero.`, { field, value: decimal.toString() });
  }
  return decimal;
}

/** Validates that a decimal value is non-negative. */
export function assertNonNegative(value: DecimalInput, field = "value"): QuantiFiDecimalInstance {
  const decimal = assertFinite(value, field);
  if (decimal.isNegative()) {
    throw new QuantiFiError("INVALID_ARGUMENT", `${field} must be zero or greater.`, { field, value: decimal.toString() });
  }
  return decimal;
}

/** Validates that a decimal value is non-zero. */
export function assertNonZero(value: DecimalInput, field = "value"): QuantiFiDecimalInstance {
  const decimal = assertFinite(value, field);
  if (decimal.isZero()) {
    throw new QuantiFiError("DIVISION_BY_ZERO", `${field} must not be zero.`, { field });
  }
  return decimal;
}
