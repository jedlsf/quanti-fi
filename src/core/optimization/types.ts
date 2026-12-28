import type { DecimalInput } from "../numeric/decimal-input.js";
import type { QuantiFiDecimalInstance } from "../numeric/decimal-context.js";

/** Scalar objective consumed by bounded one-dimensional optimization. */
export type ScalarObjective = (value: QuantiFiDecimalInstance) => DecimalInput;

/** Controls bounded golden-section optimization. */
export interface OptimizationOptions {
  readonly tolerance?: DecimalInput;
  readonly maxIterations?: number;
}

/** Bounded minimization result with final bracket and convergence diagnostics. */
export interface MinimizationResult {
  readonly argmin: QuantiFiDecimalInstance;
  readonly minimumValue: QuantiFiDecimalInstance;
  readonly converged: boolean;
  readonly iterations: number;
  readonly lowerBound: QuantiFiDecimalInstance;
  readonly upperBound: QuantiFiDecimalInstance;
}

/** Bounded maximization result with final bracket and convergence diagnostics. */
export interface MaximizationResult {
  readonly argmax: QuantiFiDecimalInstance;
  readonly maximumValue: QuantiFiDecimalInstance;
  readonly converged: boolean;
  readonly iterations: number;
  readonly lowerBound: QuantiFiDecimalInstance;
  readonly upperBound: QuantiFiDecimalInstance;
}
