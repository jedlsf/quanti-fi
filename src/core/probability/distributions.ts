import { QuantiFiDecimal } from "../numeric/decimal-context.js";
import { QuantiFiError } from "../errors/quanti-fi-error.js";
import { assertNonNegative } from "../validation/numeric.js";
import { toDecimal, type DecimalInput } from "../numeric/decimal-input.js";
import type { QuantiFiDecimalInstance } from "../numeric/decimal-context.js";

function assertCount(value: number, field: string): number {
  if (!Number.isSafeInteger(value) || value < 0) {
    throw new QuantiFiError(
      "INVALID_ARGUMENT",
      `${field} must be a non-negative safe integer.`,
      { value },
    );
  }
  return value;
}

/** Computes n choose k using exact integer arithmetic. */
export function combinations(n: number, k: number): bigint {
  assertCount(n, "n");
  assertCount(k, "k");
  if (k > n) return 0n;
  const count = Math.min(k, n - k);
  let result = 1n;
  for (let index = 1; index <= count; index += 1)
    result = (result * BigInt(n - count + index)) / BigInt(index);
  return result;
}

/** Computes the probability mass for a binomial distribution. */
export function binomialProbability(
  trials: number,
  successes: number,
  probability: DecimalInput,
): QuantiFiDecimalInstance {
  assertCount(trials, "trials");
  assertCount(successes, "successes");
  const p = toDecimal(probability);
  if (p.isNegative() || p.gt(1))
    throw new QuantiFiError(
      "INVALID_ARGUMENT",
      "Binomial probability must be in [0, 1].",
    );
  if (successes > trials) return new QuantiFiDecimal(0);
  return new QuantiFiDecimal(combinations(trials, successes).toString())
    .mul(p.pow(successes))
    .mul(new QuantiFiDecimal(1).minus(p).pow(trials - successes));
}

/** Computes the probability mass for a Poisson distribution. */
export function poissonProbability(
  rate: DecimalInput,
  occurrences: number,
): QuantiFiDecimalInstance {
  const lambda = assertNonNegative(rate, "rate");
  assertCount(occurrences, "occurrences");
  let factorial = 1n;
  for (let i = 2; i <= occurrences; i += 1) factorial *= BigInt(i);
  return lambda
    .pow(occurrences)
    .mul(lambda.neg().exp())
    .div(factorial.toString());
}

/** Computes the probability density for a normal distribution at value x. */
export function normalProbabilityDensity(
  value: DecimalInput,
  mean: DecimalInput = 0,
  deviation: DecimalInput = 1,
): QuantiFiDecimalInstance {
  const sigma = assertNonNegative(deviation, "deviation");
  if (sigma.isZero())
    throw new QuantiFiError(
      "DIVISION_BY_ZERO",
      "Normal standard deviation must be positive.",
    );
  const z = toDecimal(value).minus(toDecimal(mean)).div(sigma);
  const twoPi = new QuantiFiDecimal(
    "6.2831853071795864769252867665590057683943387987502",
  );
  return z.pow(2).div(-2).exp().div(sigma.mul(twoPi.sqrt()));
}

/**
 * Approximates the normal cumulative distribution with the Abramowitz-Stegun 7.1.26 polynomial.
 * The approximation is intended for modelling and has an absolute error of approximately 8e-8.
 */
export function normalCumulativeProbability(
  value: DecimalInput,
  mean: DecimalInput = 0,
  deviation: DecimalInput = 1,
): QuantiFiDecimalInstance {
  const sigma = assertNonNegative(deviation, "deviation");
  if (sigma.isZero())
    throw new QuantiFiError(
      "DIVISION_BY_ZERO",
      "Normal standard deviation must be positive.",
    );
  const z = toDecimal(value).minus(toDecimal(mean)).div(sigma);
  const absolute = z.abs();
  const t = new QuantiFiDecimal(1).div(
    new QuantiFiDecimal(1).add(absolute.mul("0.2316419")),
  );
  const polynomial = t
    .mul("0.319381530")
    .add(t.pow(2).mul("-0.356563782"))
    .add(t.pow(3).mul("1.781477937"))
    .add(t.pow(4).mul("-1.821255978"))
    .add(t.pow(5).mul("1.330274429"));
  const density = absolute
    .pow(2)
    .div(-2)
    .exp()
    .div("2.5066282746310005024157652848110452530069867406099");
  const upperTail = density.mul(polynomial);
  return z.isNegative() ? upperTail : new QuantiFiDecimal(1).minus(upperTail);
}
