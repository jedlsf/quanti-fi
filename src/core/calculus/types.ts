import type { DecimalInput } from "../numeric/decimal-input.js";
import type { QuantiFiDecimalInstance } from "../numeric/decimal-context.js";

/** Scalar function consumed by numerical calculus routines. */
export type ScalarFunction = (value: QuantiFiDecimalInstance) => DecimalInput;

/** Explicit bounds and interval count for a composite numerical integral. */
export interface NumericalIntegrationInput {
  readonly lowerBound: DecimalInput;
  readonly upperBound: DecimalInput;
  readonly intervals: number;
}

/** Paired tabulated observations for trapezoidal integration. */
export interface TrapezoidalSamplesInput {
  readonly x: readonly DecimalInput[];
  readonly y: readonly DecimalInput[];
}
