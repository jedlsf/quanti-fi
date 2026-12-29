import type { QuantiFiDecimalInstance } from "../numeric/decimal-context.js";
import { toDecimal, type DecimalInput } from "../numeric/decimal-input.js";
import { QuantiFiError } from "../errors/quanti-fi-error.js";

const MAX_SEQUENCE_LENGTH = 100_000;
const MAX_BIGINT_BITS = 16_384;
const MAX_BIGINT_MAGNITUDE = (1n << BigInt(MAX_BIGINT_BITS)) - 1n;

function assertBigIntInput(value: bigint, field: string): void {
  if (typeof value !== "bigint") throw new QuantiFiError("INVALID_ARGUMENT", field + " must be a bigint.", { field });
  const magnitude = value < 0n ? -value : value;
  if (magnitude > MAX_BIGINT_MAGNITUDE) {
    throw new QuantiFiError("RESOURCE_LIMIT_EXCEEDED", field + " exceeds the supported bigint bit length.", {
      field, maximumBits: MAX_BIGINT_BITS,
    });
  }
}

/** Returns the signed remainder after truncating the quotient toward zero. */
export function remainder(dividend: DecimalInput, divisor: DecimalInput): QuantiFiDecimalInstance {
  const left = toDecimal(dividend);
  const right = toDecimal(divisor);
  if (right.isZero()) throw new QuantiFiError("DIVISION_BY_ZERO", "Remainder divisor must not be zero.");
  return left.minus(left.divToInt(right).mul(right));
}

/** Returns the Euclidean modulo in the interval [0, modulus); modulus must be positive. */
export function euclideanModulo(value: DecimalInput, modulus: DecimalInput): QuantiFiDecimalInstance {
  const x = toDecimal(value);
  const m = toDecimal(modulus);
  if (!m.gt(0)) {
    throw new QuantiFiError("INVALID_ARGUMENT", "Euclidean modulus must be strictly positive.");
  }
  const result = remainder(x, m);
  return result.isNegative() ? result.add(m) : result;
}

/** Computes the greatest common divisor of two integers as a non-negative bigint. */
export function greatestCommonDivisor(left: bigint, right: bigint): bigint {
  assertBigIntInput(left, "left");
  assertBigIntInput(right, "right");
  let a = left < 0n ? -left : left;
  let b = right < 0n ? -right : right;
  while (b !== 0n) [a, b] = [b, a % b];
  return a;
}

/** Computes the least common multiple of two integers as a non-negative bigint. */
export function leastCommonMultiple(left: bigint, right: bigint): bigint {
  assertBigIntInput(left, "left");
  assertBigIntInput(right, "right");
  if (left === 0n || right === 0n) return 0n;
  const gcd = greatestCommonDivisor(left, right);
  const product = (left / gcd) * right;
  assertBigIntInput(product, "least common multiple");
  return product < 0n ? -product : product;
}

/** Tests exact integer divisibility; a zero divisor is undefined and rejected. */
export function isDivisibleBy(dividend: bigint, divisor: bigint): boolean {
  assertBigIntInput(dividend, "dividend");
  assertBigIntInput(divisor, "divisor");
  if (divisor === 0n) throw new QuantiFiError("DIVISION_BY_ZERO", "Divisibility divisor must not be zero.");
  return dividend % divisor === 0n;
}

function normalizeBigIntModulo(value: bigint, modulus: bigint): bigint {
  const result = value % modulus;
  return result < 0n ? result + modulus : result;
}

/** Computes base^exponent modulo modulus by repeated squaring using exact bigint arithmetic. */
export function modularExponentiation(base: bigint, exponent: bigint, modulus: bigint): bigint {
  assertBigIntInput(base, "base");
  assertBigIntInput(exponent, "exponent");
  assertBigIntInput(modulus, "modulus");
  if (exponent < 0n) throw new QuantiFiError("INVALID_ARGUMENT", "Modular exponent must be non-negative.");
  if (modulus <= 0n) throw new QuantiFiError("INVALID_ARGUMENT", "Modulus must be strictly positive.");
  let factor = normalizeBigIntModulo(base, modulus);
  let power = exponent;
  let result = 1n % modulus;
  while (power > 0n) {
    if ((power & 1n) === 1n) result = (result * factor) % modulus;
    power >>= 1n;
    factor = (factor * factor) % modulus;
  }
  return result;
}

/** Tests the congruence relation a ≡ b (mod m) for a positive integer modulus. */
export function isCongruent(left: bigint, right: bigint, modulus: bigint): boolean {
  assertBigIntInput(left, "left");
  assertBigIntInput(right, "right");
  assertBigIntInput(modulus, "modulus");
  if (modulus <= 0n) throw new QuantiFiError("INVALID_ARGUMENT", "Modulus must be strictly positive.");
  return normalizeBigIntModulo(left, modulus) === normalizeBigIntModulo(right, modulus);
}

function assertSequenceLength(length: number): void {
  if (!Number.isSafeInteger(length) || length < 0 || length > MAX_SEQUENCE_LENGTH) {
    throw new QuantiFiError(
      "INVALID_ARGUMENT",
      "length must be a safe integer from 0 through " + MAX_SEQUENCE_LENGTH + ".",
      { length },
    );
  }
}

/** Generates the first length terms of an arithmetic sequence using Decimal values. */
export function arithmeticSequence(
  first: DecimalInput,
  commonDifference: DecimalInput,
  length: number,
): readonly QuantiFiDecimalInstance[] {
  assertSequenceLength(length);
  const result: QuantiFiDecimalInstance[] = [];
  const difference = toDecimal(commonDifference);
  let current = toDecimal(first);
  for (let index = 0; index < length; index += 1) {
    result.push(current);
    current = current.add(difference);
  }
  return Object.freeze(result);
}

/** Generates the first length terms of a geometric sequence using Decimal values. */
export function geometricSequence(
  first: DecimalInput,
  commonRatio: DecimalInput,
  length: number,
): readonly QuantiFiDecimalInstance[] {
  assertSequenceLength(length);
  const result: QuantiFiDecimalInstance[] = [];
  const ratio = toDecimal(commonRatio);
  let current = toDecimal(first);
  for (let index = 0; index < length; index += 1) {
    result.push(current);
    current = current.mul(ratio);
  }
  return Object.freeze(result);
}

