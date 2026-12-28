import { QuantiFiDecimal, type QuantiFiDecimalInstance } from "../numeric/decimal-context.js";
import { toDecimal, type DecimalInput } from "../numeric/decimal-input.js";
import { QuantiFiError } from "../errors/quanti-fi-error.js";

function finiteResult(value: QuantiFiDecimalInstance, operation: string): QuantiFiDecimalInstance {
  if (!value.isFinite()) {
    throw new QuantiFiError("NON_FINITE_NUMBER", operation + " produced a non-finite result.");
  }
  return value;
}

/** Returns the absolute value of a finite scalar. */
export function absoluteValue(value: DecimalInput): QuantiFiDecimalInstance {
  return toDecimal(value).abs();
}

/**
 * Raises a real scalar to a real exponent.
 * Negative bases require an integer exponent; zero to a non-positive exponent is undefined.
 */
export function power(base: DecimalInput, exponent: DecimalInput): QuantiFiDecimalInstance {
  const x = toDecimal(base);
  const n = toDecimal(exponent);
  if (x.isZero() && n.isZero()) {
    throw new QuantiFiError("INVALID_ARGUMENT", "0^0 is undefined.");
  }
  if (x.isZero() && n.isNegative()) {
    throw new QuantiFiError("DIVISION_BY_ZERO", "Zero cannot be raised to a negative exponent.");
  }
  if (x.isNegative() && !n.isInteger()) {
    throw new QuantiFiError("INVALID_ARGUMENT", "A negative base requires an integer real exponent.");
  }
  return finiteResult(x.pow(n), "power");
}

/** Calculates the principal non-negative square root of a non-negative scalar. */
export function squareRoot(value: DecimalInput): QuantiFiDecimalInstance {
  const x = toDecimal(value);
  if (x.isNegative()) {
    throw new QuantiFiError("INVALID_ARGUMENT", "Square root requires a non-negative value.");
  }
  return finiteResult(x.sqrt(), "squareRoot");
}

/** Calculates the real nth root for a positive safe-integer degree. */
export function nthRoot(value: DecimalInput, degree: number): QuantiFiDecimalInstance {
  if (!Number.isSafeInteger(degree) || degree <= 0) {
    throw new QuantiFiError("INVALID_ARGUMENT", "degree must be a positive safe integer.", { degree });
  }
  const x = toDecimal(value);
  if (x.isNegative() && degree % 2 === 0) {
    throw new QuantiFiError("INVALID_ARGUMENT", "An even root of a negative value is not real.", { degree });
  }
  if (x.isZero() || degree === 1) return x;
  const root = x.abs().pow(new QuantiFiDecimal(1).div(degree));
  return finiteResult(x.isNegative() ? root.neg() : root, "nthRoot");
}

/** Calculates e raised to the supplied finite exponent. */
export function exponential(value: DecimalInput): QuantiFiDecimalInstance {
  return finiteResult(toDecimal(value).exp(), "exponential");
}

/** Calculates the natural logarithm; the input must be strictly positive. */
export function naturalLogarithm(value: DecimalInput): QuantiFiDecimalInstance {
  const x = toDecimal(value);
  if (!x.isPositive()) {
    throw new QuantiFiError("INVALID_ARGUMENT", "Natural logarithm requires a positive value.");
  }
  return finiteResult(x.ln(), "naturalLogarithm");
}

/** Calculates the base-10 logarithm; the input must be strictly positive. */
export function commonLogarithm(value: DecimalInput): QuantiFiDecimalInstance {
  const x = toDecimal(value);
  if (!x.isPositive()) {
    throw new QuantiFiError("INVALID_ARGUMENT", "Common logarithm requires a positive value.");
  }
  return finiteResult(x.log(10), "commonLogarithm");
}

/** Calculates log(value) in an explicitly supplied positive base other than one. */
export function logarithm(value: DecimalInput, base: DecimalInput): QuantiFiDecimalInstance {
  const x = toDecimal(value);
  const b = toDecimal(base);
  if (!x.isPositive()) {
    throw new QuantiFiError("INVALID_ARGUMENT", "Logarithm value must be positive.");
  }
  if (!b.isPositive() || b.eq(1)) {
    throw new QuantiFiError("INVALID_ARGUMENT", "Logarithm base must be positive and different from one.");
  }
  return finiteResult(x.log(b), "logarithm");
}

/** Rounds toward negative infinity. */
export function floorValue(value: DecimalInput): QuantiFiDecimalInstance {
  return toDecimal(value).floor();
}

/** Rounds toward positive infinity. */
export function ceilingValue(value: DecimalInput): QuantiFiDecimalInstance {
  return toDecimal(value).ceil();
}

/** Truncates toward zero. */
export function truncateValue(value: DecimalInput): QuantiFiDecimalInstance {
  return toDecimal(value).trunc();
}

/**
 * Rounds to a non-negative number of decimal places using QuantiFi's half-even policy.
 * Decimal places are limited to 0–100 to stay within the package's configured precision.
 */
export function roundToDecimalPlaces(value: DecimalInput, decimalPlaces: number): QuantiFiDecimalInstance {
  if (!Number.isSafeInteger(decimalPlaces) || decimalPlaces < 0 || decimalPlaces > 100) {
    throw new QuantiFiError("INVALID_ARGUMENT", "decimalPlaces must be an integer from 0 through 100.", { decimalPlaces });
  }
  return toDecimal(value).toDP(decimalPlaces, QuantiFiDecimal.ROUND_HALF_EVEN);
}
