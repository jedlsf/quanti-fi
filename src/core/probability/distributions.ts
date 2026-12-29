import { QuantiFiDecimal } from "../numeric/decimal-context.js";
import { combinations } from "../combinatorics/combinatorics.js";
export { combinations };
import { QuantiFiError } from "../errors/quanti-fi-error.js";
import { assertNonNegative } from "../validation/numeric.js";
import { toDecimal, type DecimalInput } from "../numeric/decimal-input.js";
import { solveBisection } from "../solvers/root-finding.js";
import type { QuantiFiDecimalInstance } from "../numeric/decimal-context.js";
import { MAX_COLLECTION_LENGTH } from "../validation/resource-limits.js";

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

/** Computes the probability mass for a binomial distribution. */
export function binomialProbability(
  trials: number,
  successes: number,
  probability: DecimalInput,
): QuantiFiDecimalInstance {
  assertCount(trials, "trials");
  assertCount(successes, "successes");
  if (trials > MAX_COLLECTION_LENGTH) throw new QuantiFiError("RESOURCE_LIMIT_EXCEEDED", "Binomial trial count exceeds the supported limit.", {
    maximum: MAX_COLLECTION_LENGTH, actual: trials,
  });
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
  if (occurrences > MAX_COLLECTION_LENGTH) throw new QuantiFiError("RESOURCE_LIMIT_EXCEEDED", "Poisson occurrence count exceeds the supported limit.", {
    maximum: MAX_COLLECTION_LENGTH, actual: occurrences,
  });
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


/** Evaluates the Bernoulli probability mass for outcome zero or one. */
export function bernoulliProbability(outcome: 0 | 1, probability: DecimalInput): QuantiFiDecimalInstance {
  const p = toDecimal(probability);
  if (p.lt(0) || p.gt(1)) throw new QuantiFiError("INVALID_ARGUMENT", "Bernoulli probability must be in [0, 1].");
  if (outcome !== 0 && outcome !== 1) throw new QuantiFiError("INVALID_ARGUMENT", "Bernoulli outcome must be zero or one.");
  return outcome === 1 ? p : new QuantiFiDecimal(1).minus(p);
}

/** Computes the lognormal probability density for a positive observation. */
export function lognormalProbabilityDensity(value: DecimalInput, logMean: DecimalInput, logStandardDeviation: DecimalInput): QuantiFiDecimalInstance {
  const x = toDecimal(value);
  const sigma = toDecimal(logStandardDeviation);
  if (!x.gt(0) || !sigma.gt(0)) throw new QuantiFiError("INVALID_ARGUMENT", "value and logStandardDeviation must be positive.");
  const z = x.ln().minus(toDecimal(logMean)).div(sigma);
  const denominator = sigma.mul(x).mul("2.5066282746310005024157652848110452530069867406099");
  return z.pow(2).div(-2).exp().div(denominator);
}

/** Computes the continuous uniform probability density on a finite closed interval. */
export function uniformProbabilityDensity(value: DecimalInput, lowerBound: DecimalInput, upperBound: DecimalInput): QuantiFiDecimalInstance {
  const lower = toDecimal(lowerBound);
  const upper = toDecimal(upperBound);
  if (!lower.lt(upper)) throw new QuantiFiError("INVALID_ARGUMENT", "Uniform lowerBound must be less than upperBound.");
  const x = toDecimal(value);
  return x.lt(lower) || x.gt(upper) ? new QuantiFiDecimal(0) : new QuantiFiDecimal(1).div(upper.minus(lower));
}

/** Computes the cumulative distribution function of a continuous uniform distribution. */
export function uniformCumulativeProbability(value: DecimalInput, lowerBound: DecimalInput, upperBound: DecimalInput): QuantiFiDecimalInstance {
  const lower = toDecimal(lowerBound);
  const upper = toDecimal(upperBound);
  if (!lower.lt(upper)) throw new QuantiFiError("INVALID_ARGUMENT", "Uniform lowerBound must be less than upperBound.");
  const x = toDecimal(value);
  if (x.lte(lower)) return new QuantiFiDecimal(0);
  if (x.gte(upper)) return new QuantiFiDecimal(1);
  return x.minus(lower).div(upper.minus(lower));
}

/** Computes the exponential probability density for a non-negative observation. */
export function exponentialProbabilityDensity(value: DecimalInput, rate: DecimalInput): QuantiFiDecimalInstance {
  const lambda = assertNonNegative(rate, "rate");
  if (!lambda.gt(0)) throw new QuantiFiError("INVALID_ARGUMENT", "Exponential rate must be positive.");
  const x = toDecimal(value);
  return x.lt(0) ? new QuantiFiDecimal(0) : lambda.mul(lambda.mul(x).neg().exp());
}

/** Computes the exponential cumulative distribution function. */
export function exponentialCumulativeProbability(value: DecimalInput, rate: DecimalInput): QuantiFiDecimalInstance {
  const lambda = assertNonNegative(rate, "rate");
  if (!lambda.gt(0)) throw new QuantiFiError("INVALID_ARGUMENT", "Exponential rate must be positive.");
  const x = toDecimal(value);
  return x.lt(0) ? new QuantiFiDecimal(0) : new QuantiFiDecimal(1).minus(lambda.mul(x).neg().exp());
}

/** Computes P(X ≤ atMost) for a binomial distribution using a stable probability recurrence. */
export function binomialCumulativeProbability(trials: number, probability: DecimalInput, atMost: number): QuantiFiDecimalInstance {
  assertCount(trials, "trials");
  if (trials > 100_000) throw new QuantiFiError("INVALID_ARGUMENT", "Binomial cumulative probability is limited to 100000 trials.");
  if (!Number.isSafeInteger(atMost)) throw new QuantiFiError("INVALID_ARGUMENT", "atMost must be a safe integer.");
  const p = toDecimal(probability);
  if (p.lt(0) || p.gt(1)) throw new QuantiFiError("INVALID_ARGUMENT", "Binomial probability must be in [0, 1].");
  if (atMost < 0) return new QuantiFiDecimal(0);
  if (atMost >= trials || p.isZero()) return new QuantiFiDecimal(1);
  if (p.eq(1)) return new QuantiFiDecimal(0);
  let term = new QuantiFiDecimal(1).minus(p).pow(trials);
  let total = new QuantiFiDecimal(0);
  for (let successes = 0; successes <= atMost; successes += 1) {
    total = total.add(term);
    if (successes < atMost) {
      term = term.mul(trials - successes).div(successes + 1).mul(p).div(new QuantiFiDecimal(1).minus(p));
    }
  }
  return total.gt(1) ? new QuantiFiDecimal(1) : total;
}

/** Computes P(X ≤ atMost) for a Poisson distribution using a probability recurrence. */
export function poissonCumulativeProbability(rate: DecimalInput, atMost: number): QuantiFiDecimalInstance {
  const lambda = assertNonNegative(rate, "rate");
  if (!Number.isSafeInteger(atMost)) throw new QuantiFiError("INVALID_ARGUMENT", "atMost must be a safe integer.");
  if (atMost < 0) return new QuantiFiDecimal(0);
  if (atMost > 100_000) throw new QuantiFiError("INVALID_ARGUMENT", "Poisson cumulative probability is limited to 100000 occurrences.");
  if (lambda.isZero()) return new QuantiFiDecimal(1);
  let term = lambda.neg().exp();
  let total = term;
  for (let occurrences = 1; occurrences <= atMost; occurrences += 1) {
    term = term.mul(lambda).div(occurrences);
    total = total.add(term);
  }
  return total.gt(1) ? new QuantiFiDecimal(1) : total;
}

/**
 * Inverts the shared approximate normal CDF using bounded bisection.
 * The approximation retains the shared CDF's approximately 8e-8 absolute probability error.
 */
export function normalQuantile(probability: DecimalInput): QuantiFiDecimalInstance {
  const p = toDecimal(probability);
  if (!p.gt("1e-8") || !p.lt("0.99999999")) {
    throw new QuantiFiError("INVALID_ARGUMENT", "probability must be greater than 1e-8 and less than 1 - 1e-8.");
  }
  return solveBisection(
    (z) => normalCumulativeProbability(z).minus(p),
    -8,
    8,
    { tolerance: "1e-16", maxIterations: 200 },
  ).root;
}
