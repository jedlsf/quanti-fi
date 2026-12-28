import { QuantiFiDecimal, type QuantiFiDecimalInstance } from "../numeric/decimal-context.js";
import { toDecimal, type DecimalInput } from "../numeric/decimal-input.js";
import { QuantiFiError } from "../errors/quanti-fi-error.js";
import type { ExtrapolationPolicy, InterpolationPoint, NormalizedInterpolationPoint } from "./types.js";

export function normalizeInterpolationPoints(points: readonly InterpolationPoint[], logValues = false): readonly NormalizedInterpolationPoint[] {
  if (!Array.isArray(points) || points.length < 2) throw new QuantiFiError("EMPTY_COLLECTION", "Interpolation requires at least two knots.");
  const normalized = points.map((point, index) => {
    const x = toDecimal(point.x);
    const y = toDecimal(point.y);
    if (logValues && !y.gt(0)) throw new QuantiFiError("INVALID_ARGUMENT", "Log-linear interpolation requires positive y values.", { index });
    if (index > 0 && !x.gt(toDecimal(points[index - 1].x))) {
      throw new QuantiFiError("INVALID_ARGUMENT", "Interpolation x knots must be strictly increasing.", { index });
    }
    return Object.freeze({ x, y });
  });
  return Object.freeze(normalized);
}

function interpolate(
  knots: readonly NormalizedInterpolationPoint[],
  x: DecimalInput,
  extrapolation: ExtrapolationPolicy,
  logValues: boolean,
): QuantiFiDecimalInstance {
  const target = toDecimal(x);
  const first = knots[0];
  const last = knots[knots.length - 1];
  if (target.lt(first.x)) {
    if (extrapolation === "error") throw new QuantiFiError("INVALID_ARGUMENT", "Interpolation query is below the first knot.");
    if (extrapolation === "flat") return first.y;
    return segment(knots[0], knots[1], target, logValues);
  }
  if (target.gt(last.x)) {
    if (extrapolation === "error") throw new QuantiFiError("INVALID_ARGUMENT", "Interpolation query is above the last knot.");
    if (extrapolation === "flat") return last.y;
    return segment(knots[knots.length - 2], last, target, logValues);
  }
  if (target.eq(last.x)) return last.y;
  let upper = 1;
  while (upper < knots.length && target.gt(knots[upper].x)) upper += 1;
  return segment(knots[upper - 1], knots[upper], target, logValues);
}

function segment(left: NormalizedInterpolationPoint, right: NormalizedInterpolationPoint, x: QuantiFiDecimalInstance, logValues: boolean): QuantiFiDecimalInstance {
  const weight = x.minus(left.x).div(right.x.minus(left.x));
  if (!logValues) return left.y.add(right.y.minus(left.y).mul(weight));
  return left.y.ln().add(right.y.ln().minus(left.y.ln()).mul(weight)).exp();
}

/** Linearly interpolates ordered knots with an explicit out-of-range policy. */
export function linearInterpolate(points: readonly InterpolationPoint[], x: DecimalInput, extrapolation: ExtrapolationPolicy = "error"): QuantiFiDecimalInstance {
  return interpolate(normalizeInterpolationPoints(points), x, extrapolation, false);
}

/** Interpolates in log(y) space; all knot values must be strictly positive. */
export function logLinearInterpolate(points: readonly InterpolationPoint[], x: DecimalInput, extrapolation: ExtrapolationPolicy = "error"): QuantiFiDecimalInstance {
  return interpolate(normalizeInterpolationPoints(points, true), x, extrapolation, true);
}
