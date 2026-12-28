import { QuantiFiDecimal, type QuantiFiDecimalInstance } from "../numeric/decimal-context.js";
import { toDecimal, type DecimalInput } from "../numeric/decimal-input.js";
import { QuantiFiError } from "../errors/quanti-fi-error.js";

const PI = new QuantiFiDecimal("3.1415926535897932384626433832795028841971693993751058209749445923078164062862089986280348253421170679");

export interface Point2D {
  readonly x: QuantiFiDecimalInstance;
  readonly y: QuantiFiDecimalInstance;
}

function nonNegative(value: DecimalInput, field: string): QuantiFiDecimalInstance {
  const result = toDecimal(value);
  if (result.isNegative()) throw new QuantiFiError("INVALID_ARGUMENT", field + " must be non-negative.", { field });
  return result;
}

function positive(value: DecimalInput, field: string): QuantiFiDecimalInstance {
  const result = toDecimal(value);
  if (!result.isPositive()) throw new QuantiFiError("INVALID_ARGUMENT", field + " must be positive.", { field });
  return result;
}

function triangleSides(aInput: DecimalInput, bInput: DecimalInput, cInput: DecimalInput) {
  const a = positive(aInput, "a");
  const b = positive(bInput, "b");
  const c = positive(cInput, "c");
  if (a.add(b).lte(c) || a.add(c).lte(b) || b.add(c).lte(a)) {
    throw new QuantiFiError("INVALID_ARGUMENT", "Triangle sides must satisfy the strict triangle inequality.");
  }
  return { a, b, c };
}

/** Calculates the area of a circle. Radius and area use consistent caller-supplied length units. */
export function circleArea(radius: DecimalInput): QuantiFiDecimalInstance {
  const r = nonNegative(radius, "radius");
  return PI.mul(r.pow(2));
}

/** Calculates a circle's circumference. */
export function circleCircumference(radius: DecimalInput): QuantiFiDecimalInstance {
  return PI.mul(2).mul(nonNegative(radius, "radius"));
}

/** Calculates the area of a rectangle. */
export function rectangleArea(width: DecimalInput, height: DecimalInput): QuantiFiDecimalInstance {
  return nonNegative(width, "width").mul(nonNegative(height, "height"));
}

/** Calculates the perimeter of a rectangle. */
export function rectanglePerimeter(width: DecimalInput, height: DecimalInput): QuantiFiDecimalInstance {
  return nonNegative(width, "width").add(nonNegative(height, "height")).mul(2);
}

/** Calculates a triangle's area from base and perpendicular height. */
export function triangleArea(base: DecimalInput, height: DecimalInput): QuantiFiDecimalInstance {
  return nonNegative(base, "base").mul(nonNegative(height, "height")).div(2);
}

/** Calculates a triangle's perimeter after validating its side lengths. */
export function trianglePerimeter(a: DecimalInput, b: DecimalInput, c: DecimalInput): QuantiFiDecimalInstance {
  const sides = triangleSides(a, b, c);
  return sides.a.add(sides.b).add(sides.c);
}

/** Calculates a triangle's area using Heron's formula. */
export function triangleAreaFromSides(a: DecimalInput, b: DecimalInput, c: DecimalInput): QuantiFiDecimalInstance {
  const sides = triangleSides(a, b, c);
  const semiperimeter = sides.a.add(sides.b).add(sides.c).div(2);
  return semiperimeter
    .mul(semiperimeter.minus(sides.a))
    .mul(semiperimeter.minus(sides.b))
    .mul(semiperimeter.minus(sides.c))
    .sqrt();
}

/** Calculates the volume of a rectangular cuboid. */
export function cuboidVolume(length: DecimalInput, width: DecimalInput, height: DecimalInput): QuantiFiDecimalInstance {
  return nonNegative(length, "length").mul(nonNegative(width, "width")).mul(nonNegative(height, "height"));
}

/** Calculates the total surface area of a rectangular cuboid. */
export function cuboidSurfaceArea(length: DecimalInput, width: DecimalInput, height: DecimalInput): QuantiFiDecimalInstance {
  const l = nonNegative(length, "length");
  const w = nonNegative(width, "width");
  const h = nonNegative(height, "height");
  return l.mul(w).add(l.mul(h)).add(w.mul(h)).mul(2);
}

/** Calculates a sphere's volume. */
export function sphereVolume(radius: DecimalInput): QuantiFiDecimalInstance {
  const r = nonNegative(radius, "radius");
  return PI.mul(r.pow(3)).mul(4).div(3);
}

/** Calculates a sphere's surface area. */
export function sphereSurfaceArea(radius: DecimalInput): QuantiFiDecimalInstance {
  const r = nonNegative(radius, "radius");
  return PI.mul(4).mul(r.pow(2));
}

/** Calculates a cylinder's volume. */
export function cylinderVolume(radius: DecimalInput, height: DecimalInput): QuantiFiDecimalInstance {
  const r = nonNegative(radius, "radius");
  return PI.mul(r.pow(2)).mul(nonNegative(height, "height"));
}

/** Calculates a cylinder's total surface area, including both circular ends. */
export function cylinderSurfaceArea(radius: DecimalInput, height: DecimalInput): QuantiFiDecimalInstance {
  const r = nonNegative(radius, "radius");
  const h = nonNegative(height, "height");
  return PI.mul(2).mul(r).mul(h.add(r));
}

/** Calculates Euclidean distance between two planar points. */
export function distance2D(x1: DecimalInput, y1: DecimalInput, x2: DecimalInput, y2: DecimalInput): QuantiFiDecimalInstance {
  const dx = toDecimal(x2).minus(toDecimal(x1));
  const dy = toDecimal(y2).minus(toDecimal(y1));
  return dx.pow(2).add(dy.pow(2)).sqrt();
}

/** Calculates the midpoint between two planar points. */
export function midpoint2D(x1: DecimalInput, y1: DecimalInput, x2: DecimalInput, y2: DecimalInput): Point2D {
  return Object.freeze({
    x: toDecimal(x1).add(toDecimal(x2)).div(2),
    y: toDecimal(y1).add(toDecimal(y2)).div(2),
  });
}

/** Calculates slope between two planar points; returns null for a vertical line. */
export function slope2D(x1: DecimalInput, y1: DecimalInput, x2: DecimalInput, y2: DecimalInput): QuantiFiDecimalInstance | null {
  const dx = toDecimal(x2).minus(toDecimal(x1));
  if (dx.isZero()) return null;
  return toDecimal(y2).minus(toDecimal(y1)).div(dx);
}
