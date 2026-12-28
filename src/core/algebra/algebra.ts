import { QuantiFiDecimal, type QuantiFiDecimalInstance } from "../numeric/decimal-context.js";
import { toDecimal, type DecimalInput } from "../numeric/decimal-input.js";
import { QuantiFiError } from "../errors/quanti-fi-error.js";

export type LinearEquationSolution =
  | { readonly kind: "unique"; readonly root: QuantiFiDecimalInstance }
  | { readonly kind: "no-solution" }
  | { readonly kind: "all-real-numbers" };

export type QuadraticEquationSolution =
  | { readonly kind: "two-real-roots"; readonly discriminant: QuantiFiDecimalInstance; readonly roots: readonly QuantiFiDecimalInstance[] }
  | { readonly kind: "one-real-root"; readonly discriminant: QuantiFiDecimalInstance; readonly roots: readonly QuantiFiDecimalInstance[] }
  | { readonly kind: "no-real-roots"; readonly discriminant: QuantiFiDecimalInstance; readonly roots: readonly QuantiFiDecimalInstance[] };

function coefficients(values: readonly DecimalInput[]): QuantiFiDecimalInstance[] {
  if (values.length === 0) {
    throw new QuantiFiError("EMPTY_COLLECTION", "A polynomial requires at least one coefficient.");
  }
  const result = values.map((value) => toDecimal(value));
  while (result.length > 1 && result[0]?.isZero()) result.shift();
  return result;
}

function freezePolynomial(values: QuantiFiDecimalInstance[]): readonly QuantiFiDecimalInstance[] {
  return Object.freeze(values.length === 0 ? [new QuantiFiDecimal(0)] : values);
}

/** Solves ax + b = 0 over the real numbers, including degenerate equations. */
export function solveLinearEquation(a: DecimalInput, b: DecimalInput): LinearEquationSolution {
  const coefficient = toDecimal(a);
  const constant = toDecimal(b);
  if (coefficient.isZero()) {
    return constant.isZero()
      ? Object.freeze({ kind: "all-real-numbers" as const })
      : Object.freeze({ kind: "no-solution" as const });
  }
  return Object.freeze({ kind: "unique" as const, root: constant.neg().div(coefficient) });
}

/**
 * Solves ax² + bx + c = 0 over the real numbers.
 * Complex roots are deliberately not represented; roots are returned in ascending order.
 */
export function solveQuadraticEquation(
  a: DecimalInput,
  b: DecimalInput,
  c: DecimalInput,
): QuadraticEquationSolution {
  const quadratic = toDecimal(a);
  const linear = toDecimal(b);
  const constant = toDecimal(c);
  if (quadratic.isZero()) {
    throw new QuantiFiError("INVALID_ARGUMENT", "Quadratic coefficient a must be non-zero.");
  }
  const discriminant = linear.pow(2).minus(quadratic.mul(constant).mul(4));
  if (discriminant.isNegative()) {
    return Object.freeze({ kind: "no-real-roots", discriminant, roots: Object.freeze([]) });
  }
  const rootDiscriminant = discriminant.sqrt();
  const denominator = quadratic.mul(2);
  if (rootDiscriminant.isZero()) {
    const root = linear.neg().div(denominator);
    return Object.freeze({ kind: "one-real-root", discriminant, roots: Object.freeze([root]) });
  }

  // The q-form avoids losing precision when b and sqrt(discriminant) nearly cancel.
  const signedRoot = linear.isNegative() ? rootDiscriminant.neg() : rootDiscriminant;
  const q = linear.add(signedRoot).mul("-0.5");
  let first: QuantiFiDecimalInstance;
  let second: QuantiFiDecimalInstance;
  if (q.isZero()) {
    first = linear.neg().minus(rootDiscriminant).div(denominator);
    second = linear.neg().add(rootDiscriminant).div(denominator);
  } else {
    first = q.div(quadratic);
    second = constant.div(q);
  }
  const roots = first.lte(second) ? [first, second] : [second, first];
  return Object.freeze({ kind: "two-real-roots", discriminant, roots: Object.freeze(roots) });
}

/** Evaluates a polynomial whose coefficients are ordered from highest degree to constant. */
export function evaluatePolynomial(
  polynomial: readonly DecimalInput[],
  value: DecimalInput,
): QuantiFiDecimalInstance {
  const values = coefficients(polynomial);
  const x = toDecimal(value);
  let result = new QuantiFiDecimal(0);
  for (const coefficient of values) result = result.mul(x).add(coefficient);
  return result;
}

/** Adds two polynomials with descending-degree coefficient arrays. */
export function addPolynomials(
  left: readonly DecimalInput[],
  right: readonly DecimalInput[],
): readonly QuantiFiDecimalInstance[] {
  const a = coefficients(left);
  const b = coefficients(right);
  const length = Math.max(a.length, b.length);
  const result: QuantiFiDecimalInstance[] = [];
  for (let index = 0; index < length; index += 1) {
    const ai = a[a.length - length + index] ?? new QuantiFiDecimal(0);
    const bi = b[b.length - length + index] ?? new QuantiFiDecimal(0);
    result.push(ai.add(bi));
  }
  while (result.length > 1 && result[0]?.isZero()) result.shift();
  return freezePolynomial(result);
}

/** Subtracts the right polynomial from the left; coefficients are descending by degree. */
export function subtractPolynomials(
  left: readonly DecimalInput[],
  right: readonly DecimalInput[],
): readonly QuantiFiDecimalInstance[] {
  const a = coefficients(left);
  const b = coefficients(right);
  const length = Math.max(a.length, b.length);
  const result: QuantiFiDecimalInstance[] = [];
  for (let index = 0; index < length; index += 1) {
    const ai = a[a.length - length + index] ?? new QuantiFiDecimal(0);
    const bi = b[b.length - length + index] ?? new QuantiFiDecimal(0);
    result.push(ai.minus(bi));
  }
  while (result.length > 1 && result[0]?.isZero()) result.shift();
  return freezePolynomial(result);
}

/** Multiplies two polynomials with descending-degree coefficient arrays. */
export function multiplyPolynomials(
  left: readonly DecimalInput[],
  right: readonly DecimalInput[],
): readonly QuantiFiDecimalInstance[] {
  const a = coefficients(left);
  const b = coefficients(right);
  const result = Array.from(
    { length: a.length + b.length - 1 },
    () => new QuantiFiDecimal(0),
  );
  for (let i = 0; i < a.length; i += 1) {
    for (let j = 0; j < b.length; j += 1) {
      const position = i + j;
      result[position] = (result[position] ?? new QuantiFiDecimal(0)).add(
        (a[i] ?? new QuantiFiDecimal(0)).mul(b[j] ?? new QuantiFiDecimal(0)),
      );
    }
  }
  while (result.length > 1 && result[0]?.isZero()) result.shift();
  return freezePolynomial(result);
}
