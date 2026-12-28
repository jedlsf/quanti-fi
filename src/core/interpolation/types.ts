import type { DecimalInput } from "../numeric/decimal-input.js";
import type { QuantiFiDecimalInstance } from "../numeric/decimal-context.js";

/** One x/y knot in an interpolation series. */
export interface InterpolationPoint {
  readonly x: DecimalInput;
  readonly y: DecimalInput;
}

/** Normalized interpolation knot stored by an immutable curve. */
export interface NormalizedInterpolationPoint {
  readonly x: QuantiFiDecimalInstance;
  readonly y: QuantiFiDecimalInstance;
}

/** Behavior outside the first and last interpolation knots. */
export type ExtrapolationPolicy = "error" | "linear" | "flat";

/** Interpolation method supported by a generic scalar curve. */
export type InterpolationMethod = "linear" | "log-linear";
