import { QuantiFiDecimal } from "../numeric/decimal-context.js";
import { QuantiFiError } from "../errors/quanti-fi-error.js";
import { toDecimal, type DecimalInput } from "../numeric/decimal-input.js";
import type { QuantiFiDecimalInstance } from "../numeric/decimal-context.js";

const MAX_ROOT_SOLVER_ITERATIONS = 100_000;

/** Options controlling deterministic bisection convergence. */
export interface BisectionOptions {
  /** Maximum midpoint evaluations; defaults to 200. */
  readonly maxIterations?: number;
  /** Absolute tolerance for residual and bracket width; defaults to 1e-20. */
  readonly tolerance?: DecimalInput;
}

/** Root-finding outcome, including diagnostics even when convergence was not reached. */
export interface RootSolveResult {
  readonly root: QuantiFiDecimalInstance;
  readonly converged: boolean;
  readonly iterations: number;
  readonly residual: QuantiFiDecimalInstance;
  readonly lower: QuantiFiDecimalInstance;
  readonly upper: QuantiFiDecimalInstance;
}

/**
 * Finds a root inside a sign-changing interval using the bisection method.
 * @param fn Continuous scalar function whose root is sought.
 * @param lower Lower interval endpoint.
 * @param upper Upper interval endpoint.
 * @param options Iteration and tolerance controls.
 * @returns Root estimate and convergence diagnostics.
 * @throws QuantiFiError When the interval is invalid or does not bracket a root.
 */
export function solveBisection(
  fn: (value: QuantiFiDecimalInstance) => DecimalInput,
  lower: DecimalInput,
  upper: DecimalInput,
  options: BisectionOptions = {},
): RootSolveResult {
  let lo = toDecimal(lower);
  let hi = toDecimal(upper);
  if (!lo.lt(hi))
    throw new QuantiFiError(
      "INVALID_ARGUMENT",
      "Lower bound must be less than upper bound.",
    );
  const tolerance = toDecimal(options.tolerance ?? "1e-20");
  if (!tolerance.gt(0))
    throw new QuantiFiError(
      "INVALID_ARGUMENT",
      "Solver tolerance must be positive.",
    );
  const maxIterations = options.maxIterations ?? 200;
  if (!Number.isSafeInteger(maxIterations) || maxIterations < 1 || maxIterations > MAX_ROOT_SOLVER_ITERATIONS) {
    throw new QuantiFiError(
      "INVALID_ARGUMENT",
      "maxIterations must be a positive safe integer no greater than 100000.",
    );
  }
  let fLo = toDecimal(fn(lo));
  const fHi = toDecimal(fn(hi));
  if (fLo.isZero())
    return Object.freeze({
      root: lo,
      converged: true,
      iterations: 0,
      residual: fLo,
      lower: lo,
      upper: hi,
    });
  if (fHi.isZero())
    return Object.freeze({
      root: hi,
      converged: true,
      iterations: 0,
      residual: fHi,
      lower: lo,
      upper: hi,
    });
  if (fLo.isPositive() === fHi.isPositive()) {
    throw new QuantiFiError(
      "INVALID_BRACKET",
      "Function values at the endpoints must have opposite signs.",
      { lower: lo.toString(), upper: hi.toString() },
    );
  }
  let midpoint = lo.add(hi).div(2);
  let residual = toDecimal(fn(midpoint));
  for (let iteration = 1; iteration <= maxIterations; iteration += 1) {
    midpoint = lo.add(hi).div(2);
    residual = toDecimal(fn(midpoint));
    if (residual.abs().lte(tolerance) || hi.minus(lo).div(2).lte(tolerance)) {
      return Object.freeze({
        root: midpoint,
        converged: true,
        iterations: iteration,
        residual,
        lower: lo,
        upper: hi,
      });
    }
    if (fLo.isPositive() !== residual.isPositive()) {
      hi = midpoint;
    } else {
      lo = midpoint;
      fLo = residual;
    }
  }
  return Object.freeze({
    root: midpoint,
    converged: false,
    iterations: maxIterations,
    residual,
    lower: lo,
    upper: hi,
  });
}
