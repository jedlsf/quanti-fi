import { QuantiFiDecimal } from "../numeric/decimal-context.js";
import { QuantiFiError } from "../errors/quanti-fi-error.js";
import { toDecimal, type DecimalInput } from "../numeric/decimal-input.js";
import type { QuantiFiDecimalInstance } from "../numeric/decimal-context.js";
import { assertArrayLength, MAX_COLLECTION_LENGTH } from "../validation/resource-limits.js";

function valuesOf(values: readonly DecimalInput[]): QuantiFiDecimalInstance[] {
  assertArrayLength(values, "observations", MAX_COLLECTION_LENGTH);
  if (values.length === 0)
    throw new QuantiFiError(
      "EMPTY_COLLECTION",
      "At least one observation is required.",
    );
  return values.map(toDecimal);
}

/** Computes the arithmetic mean of a non-empty sample. */
export function mean(values: readonly DecimalInput[]): QuantiFiDecimalInstance {
  const items = valuesOf(values);
  return items
    .reduce((sum, value) => sum.add(value), new QuantiFiDecimal(0))
    .div(items.length);
}

/** Computes population or sample variance using Decimal intermediates. */
export function variance(
  values: readonly DecimalInput[],
  sample = false,
): QuantiFiDecimalInstance {
  const items = valuesOf(values);
  if (sample && items.length < 2)
    throw new QuantiFiError(
      "INVALID_ARGUMENT",
      "Sample variance requires at least two observations.",
    );
  const average = mean(items);
  const sumSquares = items.reduce(
    (sum, value) => sum.add(value.minus(average).pow(2)),
    new QuantiFiDecimal(0),
  );
  return sumSquares.div(sample ? items.length - 1 : items.length);
}

/** Computes population or sample standard deviation. */
export function standardDeviation(
  values: readonly DecimalInput[],
  sample = false,
): QuantiFiDecimalInstance {
  return variance(values, sample).sqrt();
}

/** Computes the median of a non-empty sample. */
export function median(
  values: readonly DecimalInput[],
): QuantiFiDecimalInstance {
  const sorted = valuesOf(values).sort((a, b) =>
    a.lt(b) ? -1 : a.gt(b) ? 1 : 0,
  );
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 1
    ? sorted[middle]
    : sorted[middle - 1].add(sorted[middle]).div(2);
}

/** Computes a linearly interpolated quantile for p in [0, 1]. */
export function quantile(
  values: readonly DecimalInput[],
  probability: DecimalInput,
): QuantiFiDecimalInstance {
  const sorted = valuesOf(values).sort((a, b) =>
    a.lt(b) ? -1 : a.gt(b) ? 1 : 0,
  );
  const p = toDecimal(probability);
  if (p.isNegative() || p.gt(1))
    throw new QuantiFiError(
      "INVALID_ARGUMENT",
      "Quantile probability must be in [0, 1].",
    );
  const position = p.mul(sorted.length - 1);
  const lower = position.floor().toNumber();
  const upper = position.ceil().toNumber();
  if (lower === upper) return sorted[lower];
  const weight = position.minus(lower);
  return sorted[lower]
    .mul(new QuantiFiDecimal(1).minus(weight))
    .add(sorted[upper].mul(weight));
}

/** Computes population or sample covariance for paired observations. */
export function covariance(
  left: readonly DecimalInput[],
  right: readonly DecimalInput[],
  sample = false,
): QuantiFiDecimalInstance {
  if (left.length !== right.length || left.length === 0) {
    throw new QuantiFiError(
      "INVALID_ARGUMENT",
      "Covariance requires equally sized, non-empty samples.",
    );
  }
  if (sample && left.length < 2)
    throw new QuantiFiError(
      "INVALID_ARGUMENT",
      "Sample covariance requires at least two observations.",
    );
  const x = valuesOf(left);
  const y = valuesOf(right);
  const xMean = mean(x);
  const yMean = mean(y);
  const total = x.reduce(
    (sum, item, index) => sum.add(item.minus(xMean).mul(y[index].minus(yMean))),
    new QuantiFiDecimal(0),
  );
  return total.div(sample ? x.length - 1 : x.length);
}

/** Computes Pearson correlation, rejecting a zero-variance input. */
export function correlation(
  left: readonly DecimalInput[],
  right: readonly DecimalInput[],
): QuantiFiDecimalInstance {
  const cov = covariance(left, right, true);
  const sx = standardDeviation(left, true);
  const sy = standardDeviation(right, true);
  if (sx.isZero() || sy.isZero())
    throw new QuantiFiError(
      "DIVISION_BY_ZERO",
      "Correlation is undefined for a zero-variance sample.",
    );
  return cov.div(sx.mul(sy));
}


/** Sums a non-empty collection without converting values through binary floating point. */
export function sum(values: readonly DecimalInput[]): QuantiFiDecimalInstance {
  return valuesOf(values).reduce((total, value) => total.add(value), new QuantiFiDecimal(0));
}

/** Returns the minimum observation from a non-empty collection. */
export function minimum(values: readonly DecimalInput[]): QuantiFiDecimalInstance {
  return valuesOf(values).reduce((result, value) => value.lt(result) ? value : result);
}

/** Returns the maximum observation from a non-empty collection. */
export function maximum(values: readonly DecimalInput[]): QuantiFiDecimalInstance {
  return valuesOf(values).reduce((result, value) => value.gt(result) ? value : result);
}

/** Returns maximum minus minimum for a non-empty collection. */
export function range(values: readonly DecimalInput[]): QuantiFiDecimalInstance {
  return maximum(values).minus(minimum(values));
}

/** Computes the geometric mean; all observations must be strictly positive. */
export function geometricMean(values: readonly DecimalInput[]): QuantiFiDecimalInstance {
  const items = valuesOf(values);
  if (items.some((value) => !value.gt(0))) {
    throw new QuantiFiError("INVALID_ARGUMENT", "Geometric mean requires strictly positive observations.");
  }
  return items.reduce((total, value) => total.add(value.ln()), new QuantiFiDecimal(0)).div(items.length).exp();
}

/** Computes the harmonic mean; all observations must be strictly positive. */
export function harmonicMean(values: readonly DecimalInput[]): QuantiFiDecimalInstance {
  const items = valuesOf(values);
  if (items.some((value) => !value.gt(0))) {
    throw new QuantiFiError("INVALID_ARGUMENT", "Harmonic mean requires strictly positive observations.");
  }
  const reciprocalSum = items.reduce((total, value) => total.add(new QuantiFiDecimal(1).div(value)), new QuantiFiDecimal(0));
  return new QuantiFiDecimal(items.length).div(reciprocalSum);
}

/** Computes the mean absolute deviation around the arithmetic mean. */
export function meanAbsoluteDeviation(values: readonly DecimalInput[]): QuantiFiDecimalInstance {
  const items = valuesOf(values);
  const average = mean(items);
  return items.reduce((total, value) => total.add(value.minus(average).abs()), new QuantiFiDecimal(0)).div(items.length);
}

/** Computes the population moment coefficient of skewness (third central moment / variance^(3/2)). */
export function populationSkewness(values: readonly DecimalInput[]): QuantiFiDecimalInstance {
  const items = valuesOf(values);
  const average = mean(items);
  const second = items.reduce((total, value) => total.add(value.minus(average).pow(2)), new QuantiFiDecimal(0)).div(items.length);
  if (second.isZero()) throw new QuantiFiError("DIVISION_BY_ZERO", "Skewness is undefined for a zero-variance sample.");
  const third = items.reduce((total, value) => total.add(value.minus(average).pow(3)), new QuantiFiDecimal(0)).div(items.length);
  return third.div(second.pow("1.5"));
}

/** Computes the adjusted Fisher-Pearson sample skewness; at least three observations are required. */
export function sampleSkewness(values: readonly DecimalInput[]): QuantiFiDecimalInstance {
  const items = valuesOf(values);
  if (items.length < 3) throw new QuantiFiError("INVALID_ARGUMENT", "Sample skewness requires at least three observations.");
  const average = mean(items);
  const sampleDeviation = standardDeviation(items, true);
  if (sampleDeviation.isZero()) throw new QuantiFiError("DIVISION_BY_ZERO", "Skewness is undefined for a zero-variance sample.");
  const thirdSum = items.reduce((total, value) => total.add(value.minus(average).pow(3)), new QuantiFiDecimal(0));
  const count = new QuantiFiDecimal(items.length);
  return count.div(count.minus(1).mul(count.minus(2))).mul(thirdSum).div(sampleDeviation.pow(3));
}

/** Computes population excess kurtosis (fourth central moment / variance squared − 3). */
export function populationExcessKurtosis(values: readonly DecimalInput[]): QuantiFiDecimalInstance {
  const items = valuesOf(values);
  const average = mean(items);
  const second = items.reduce((total, value) => total.add(value.minus(average).pow(2)), new QuantiFiDecimal(0)).div(items.length);
  if (second.isZero()) throw new QuantiFiError("DIVISION_BY_ZERO", "Kurtosis is undefined for a zero-variance sample.");
  const fourth = items.reduce((total, value) => total.add(value.minus(average).pow(4)), new QuantiFiDecimal(0)).div(items.length);
  return fourth.div(second.pow(2)).minus(3);
}

/** Computes unbiased sample excess kurtosis; at least four observations are required. */
export function sampleExcessKurtosis(values: readonly DecimalInput[]): QuantiFiDecimalInstance {
  const items = valuesOf(values);
  if (items.length < 4) throw new QuantiFiError("INVALID_ARGUMENT", "Sample excess kurtosis requires at least four observations.");
  const count = new QuantiFiDecimal(items.length);
  const populationExcess = populationExcessKurtosis(items);
  return count.minus(1).div(count.minus(2).mul(count.minus(3)))
    .mul(count.add(1).mul(populationExcess).add(6));
}

/** Standardizes one observation with an explicitly supplied positive standard deviation. */
export function zScore(value: DecimalInput, center: DecimalInput, deviation: DecimalInput): QuantiFiDecimalInstance {
  const standard = toDecimal(deviation);
  if (!standard.gt(0)) throw new QuantiFiError("DIVISION_BY_ZERO", "z-score standard deviation must be positive.");
  return toDecimal(value).minus(toDecimal(center)).div(standard);
}
