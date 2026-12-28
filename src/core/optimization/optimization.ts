import { QuantiFiDecimal, type QuantiFiDecimalInstance } from "../numeric/decimal-context.js";
import { toDecimal } from "../numeric/decimal-input.js";
import { QuantiFiError } from "../errors/quanti-fi-error.js";
import type { MaximizationResult, MinimizationResult, OptimizationOptions, ScalarObjective } from "./types.js";

const GOLDEN_RATIO_COMPLEMENT = new QuantiFiDecimal("0.61803398874989484820458683436563811772030917980576");

function validateOptions(options: OptimizationOptions): { tolerance: QuantiFiDecimalInstance; maxIterations: number } {
  const tolerance = toDecimal(options.tolerance ?? "1e-12");
  if (!tolerance.gt(0)) throw new QuantiFiError("INVALID_ARGUMENT", "Optimization tolerance must be positive.");
  const maxIterations = options.maxIterations ?? 500;
  if (!Number.isSafeInteger(maxIterations) || maxIterations < 1 || maxIterations > 100_000) {
    throw new QuantiFiError("INVALID_ARGUMENT", "maxIterations must be an integer between 1 and 100000.", { maxIterations });
  }
  return { tolerance, maxIterations };
}

function optimize(
  objective: ScalarObjective,
  lowerBound: QuantiFiDecimalInstance,
  upperBound: QuantiFiDecimalInstance,
  tolerance: QuantiFiDecimalInstance,
  maxIterations: number,
  maximize: boolean,
): { readonly point: QuantiFiDecimalInstance; readonly value: QuantiFiDecimalInstance; readonly converged: boolean; readonly iterations: number; readonly lowerBound: QuantiFiDecimalInstance; readonly upperBound: QuantiFiDecimalInstance } {
  let lower = lowerBound;
  let upper = upperBound;
  let left = upper.minus(GOLDEN_RATIO_COMPLEMENT.mul(upper.minus(lower)));
  let right = lower.add(GOLDEN_RATIO_COMPLEMENT.mul(upper.minus(lower)));
  let leftValue = toDecimal(objective(left));
  let rightValue = toDecimal(objective(right));
  let iterations = 0;
  const leftIsBetter = () => maximize ? leftValue.gte(rightValue) : leftValue.lte(rightValue);

  while (iterations < maxIterations && upper.minus(lower).gt(tolerance)) {
    if (leftIsBetter()) {
      upper = right;
      right = left;
      rightValue = leftValue;
      left = upper.minus(GOLDEN_RATIO_COMPLEMENT.mul(upper.minus(lower)));
      leftValue = toDecimal(objective(left));
    } else {
      lower = left;
      left = right;
      leftValue = rightValue;
      right = lower.add(GOLDEN_RATIO_COMPLEMENT.mul(upper.minus(lower)));
      rightValue = toDecimal(objective(right));
    }
    iterations += 1;
  }

  const chooseLeft = leftIsBetter();
  const candidates = [
    { point: lowerBound, value: toDecimal(objective(lowerBound)) },
    { point: upperBound, value: toDecimal(objective(upperBound)) },
    { point: chooseLeft ? left : right, value: chooseLeft ? leftValue : rightValue },
  ];
  const best = candidates.reduce((current, candidate) => {
    const candidateIsBetter = maximize
      ? candidate.value.gt(current.value)
      : candidate.value.lt(current.value);
    return candidateIsBetter ? candidate : current;
  });
  return Object.freeze({
    point: best.point,
    value: best.value,
    converged: upper.minus(lower).lte(tolerance),
    iterations,
    lowerBound: lower,
    upperBound: upper,
  });
}

/** Minimizes a unimodal scalar objective over an explicit closed interval. */
export function minimizeBounded(objective: ScalarObjective, lowerBound: import("../numeric/decimal-input.js").DecimalInput, upperBound: import("../numeric/decimal-input.js").DecimalInput, options: OptimizationOptions = {}): MinimizationResult {
  const lower = toDecimal(lowerBound);
  const upper = toDecimal(upperBound);
  if (!lower.lt(upper)) throw new QuantiFiError("INVALID_ARGUMENT", "lowerBound must be less than upperBound.");
  const controls = validateOptions(options);
  const result = optimize(objective, lower, upper, controls.tolerance, controls.maxIterations, false);
  return Object.freeze({
    argmin: result.point,
    minimumValue: result.value,
    converged: result.converged,
    iterations: result.iterations,
    lowerBound: result.lowerBound,
    upperBound: result.upperBound,
  });
}

/** Maximizes a unimodal scalar objective over an explicit closed interval. */
export function maximizeBounded(objective: ScalarObjective, lowerBound: import("../numeric/decimal-input.js").DecimalInput, upperBound: import("../numeric/decimal-input.js").DecimalInput, options: OptimizationOptions = {}): MaximizationResult {
  const lower = toDecimal(lowerBound);
  const upper = toDecimal(upperBound);
  if (!lower.lt(upper)) throw new QuantiFiError("INVALID_ARGUMENT", "lowerBound must be less than upperBound.");
  const controls = validateOptions(options);
  const result = optimize(objective, lower, upper, controls.tolerance, controls.maxIterations, true);
  return Object.freeze({
    argmax: result.point,
    maximumValue: result.value,
    converged: result.converged,
    iterations: result.iterations,
    lowerBound: result.lowerBound,
    upperBound: result.upperBound,
  });
}
