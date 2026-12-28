import { QuantiFiDecimal, type QuantiFiDecimalInstance } from "../numeric/decimal-context.js";
import { toDecimal, type DecimalInput } from "../numeric/decimal-input.js";
import { QuantiFiError } from "../errors/quanti-fi-error.js";

const PI = new QuantiFiDecimal("3.1415926535897932384626433832795028841971693993751058209749445923078164062862089986280348253421170679");

function finiteResult(value: QuantiFiDecimalInstance, operation: string): QuantiFiDecimalInstance {
  if (!value.isFinite()) throw new QuantiFiError("NON_FINITE_NUMBER", operation + " produced a non-finite result.");
  return value;
}

function positiveSide(value: DecimalInput, field: string): QuantiFiDecimalInstance {
  const result = toDecimal(value);
  if (!result.isPositive()) throw new QuantiFiError("INVALID_ARGUMENT", field + " must be positive.");
  return result;
}

function assertTriangle(a: QuantiFiDecimalInstance, b: QuantiFiDecimalInstance, c: QuantiFiDecimalInstance): void {
  if (a.add(b).lte(c) || a.add(c).lte(b) || b.add(c).lte(a)) {
    throw new QuantiFiError("INVALID_ARGUMENT", "Side lengths must satisfy the strict triangle inequality.");
  }
}

function assertIncludedAngle(angle: QuantiFiDecimalInstance): void {
  if (angle.isNegative() || angle.gt(PI)) {
    throw new QuantiFiError("INVALID_ARGUMENT", "Included angle must be between 0 and π radians.");
  }
}

/** Converts degrees to radians. */
export function degreesToRadians(degrees: DecimalInput): QuantiFiDecimalInstance {
  return toDecimal(degrees).mul(PI).div(180);
}

/** Converts radians to degrees. */
export function radiansToDegrees(radians: DecimalInput): QuantiFiDecimalInstance {
  return toDecimal(radians).mul(180).div(PI);
}

/** Calculates sine of an angle in radians. */
export function sine(radians: DecimalInput): QuantiFiDecimalInstance {
  return finiteResult(toDecimal(radians).sin(), "sine");
}

/** Calculates cosine of an angle in radians. */
export function cosine(radians: DecimalInput): QuantiFiDecimalInstance {
  return finiteResult(toDecimal(radians).cos(), "cosine");
}

/**
 * Calculates tangent of an angle in radians.
 * Values close to odd multiples of π/2 are numerically ill-conditioned; no arbitrary pole tolerance is imposed.
 */
export function tangent(radians: DecimalInput): QuantiFiDecimalInstance {
  return finiteResult(toDecimal(radians).tan(), "tangent");
}

/** Calculates inverse sine and returns an angle in radians; input must be in [-1, 1]. */
export function arcsine(value: DecimalInput): QuantiFiDecimalInstance {
  const x = toDecimal(value);
  if (x.lt(-1) || x.gt(1)) throw new QuantiFiError("INVALID_ARGUMENT", "Arcsine input must be in [-1, 1].");
  return finiteResult(x.asin(), "arcsine");
}

/** Calculates inverse cosine and returns an angle in radians; input must be in [-1, 1]. */
export function arccosine(value: DecimalInput): QuantiFiDecimalInstance {
  const x = toDecimal(value);
  if (x.lt(-1) || x.gt(1)) throw new QuantiFiError("INVALID_ARGUMENT", "Arccosine input must be in [-1, 1].");
  return finiteResult(x.acos(), "arccosine");
}

/** Calculates inverse tangent and returns an angle in radians. */
export function arctangent(value: DecimalInput): QuantiFiDecimalInstance {
  return finiteResult(toDecimal(value).atan(), "arctangent");
}

/** Calculates the quadrant-aware angle atan2(y, x) in radians; the zero vector has no direction. */
export function arctangent2(y: DecimalInput, x: DecimalInput): QuantiFiDecimalInstance {
  const vertical = toDecimal(y);
  const horizontal = toDecimal(x);
  if (vertical.isZero() && horizontal.isZero()) {
    throw new QuantiFiError("INVALID_ARGUMENT", "atan2 is undefined for the zero vector.");
  }
  return finiteResult(QuantiFiDecimal.atan2(vertical, horizontal), "arctangent2");
}

/** Calculates a triangle side from two sides and their included angle in radians. */
export function lawOfCosinesSide(
  sideA: DecimalInput,
  sideB: DecimalInput,
  includedAngleRadians: DecimalInput,
): QuantiFiDecimalInstance {
  const a = positiveSide(sideA, "sideA");
  const b = positiveSide(sideB, "sideB");
  const angle = toDecimal(includedAngleRadians);
  assertIncludedAngle(angle);
  const radicand = a.pow(2).add(b.pow(2)).minus(a.mul(b).mul(2).mul(angle.cos()));
  return finiteResult(radicand.sqrt(), "lawOfCosinesSide");
}

/** Calculates an included triangle angle in radians from its three side lengths. */
export function lawOfCosinesAngle(
  oppositeSide: DecimalInput,
  sideA: DecimalInput,
  sideB: DecimalInput,
): QuantiFiDecimalInstance {
  const c = positiveSide(oppositeSide, "oppositeSide");
  const a = positiveSide(sideA, "sideA");
  const b = positiveSide(sideB, "sideB");
  assertTriangle(a, b, c);
  let cosineValue = a.pow(2).add(b.pow(2)).minus(c.pow(2)).div(a.mul(b).mul(2));
  if (cosineValue.gt(1)) cosineValue = new QuantiFiDecimal(1);
  if (cosineValue.lt(-1)) cosineValue = new QuantiFiDecimal(-1);
  return arccosine(cosineValue);
}

/** Calculates triangle area from two side lengths and their included angle in radians. */
export function triangleAreaFromIncludedAngle(
  sideA: DecimalInput,
  sideB: DecimalInput,
  includedAngleRadians: DecimalInput,
): QuantiFiDecimalInstance {
  const a = positiveSide(sideA, "sideA");
  const b = positiveSide(sideB, "sideB");
  const angle = toDecimal(includedAngleRadians);
  assertIncludedAngle(angle);
  return a.mul(b).mul(angle.sin()).div(2);
}
