import { toDecimal, type DecimalInput } from "../numeric/decimal-input.js";
import type { QuantiFiDecimalInstance } from "../numeric/decimal-context.js";
import { QuantiFiError } from "../errors/quanti-fi-error.js";
import { linearInterpolate, logLinearInterpolate, normalizeInterpolationPoints } from "../interpolation/interpolation.js";
import type { ExtrapolationPolicy, InterpolationMethod, InterpolationPoint, NormalizedInterpolationPoint } from "../interpolation/types.js";

/** Immutable generic one-dimensional curve over explicitly ordered knots. */
export class Curve {
  /** Normalized, immutable curve knots. */
  public readonly points: readonly NormalizedInterpolationPoint[];
  /** Selected interpolation policy. */
  public readonly interpolation: InterpolationMethod;
  /** Selected out-of-range behavior. */
  public readonly extrapolation: ExtrapolationPolicy;

  /** Normalizes and stores the explicit curve knots and interpolation settings. */
  private constructor(input: {
    readonly points: readonly InterpolationPoint[];
    readonly interpolation: InterpolationMethod;
    readonly extrapolation?: ExtrapolationPolicy;
  }) {
    if (input.interpolation !== "linear" && input.interpolation !== "log-linear") throw new QuantiFiError("INVALID_ARGUMENT", "Unsupported curve interpolation method.");
    this.points = normalizeInterpolationPoints(input.points, input.interpolation === "log-linear");
    this.interpolation = input.interpolation;
    this.extrapolation = input.extrapolation ?? "error";
    Object.freeze(this);
  }

  /** Creates a curve from explicit knots and interpolation policies. */
  public static create(input: {
    readonly points: readonly InterpolationPoint[];
    readonly interpolation: InterpolationMethod;
    readonly extrapolation?: ExtrapolationPolicy;
  }): Curve {
    return new Curve(input);
  }

  /** Evaluates the curve at an explicit x coordinate. */
  public valueAt(x: DecimalInput): QuantiFiDecimalInstance {
    return this.interpolation === "linear"
      ? linearInterpolate(this.points, toDecimal(x), this.extrapolation)
      : logLinearInterpolate(this.points, toDecimal(x), this.extrapolation);
  }
}
