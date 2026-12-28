import { QuantiFiDecimal } from "../numeric/decimal-context.js";
import { QuantiFiError } from "../errors/quanti-fi-error.js";
import { toDecimal, type DecimalInput } from "../numeric/decimal-input.js";
import type { QuantiFiDecimalInstance } from "../numeric/decimal-context.js";

function valuesOf(values: readonly DecimalInput[]): QuantiFiDecimalInstance[] {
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
