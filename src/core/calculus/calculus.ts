import { QuantiFiDecimal, type QuantiFiDecimalInstance } from "../numeric/decimal-context.js";
import { toDecimal, type DecimalInput } from "../numeric/decimal-input.js";
import { QuantiFiError } from "../errors/quanti-fi-error.js";
import type { ScalarFunction } from "./types.js";

const MAX_INTERVALS = 1_000_000;

function positiveStep(value: DecimalInput): QuantiFiDecimalInstance {
  const step = toDecimal(value);
  if (!step.gt(0)) throw new QuantiFiError("INVALID_ARGUMENT", "Finite-difference step must be positive.");
  return step;
}

function intervalCount(value: number, minimum: number, even = false): number {
  if (!Number.isSafeInteger(value) || value < minimum || value > MAX_INTERVALS || (even && value % 2 !== 0)) {
    throw new QuantiFiError("INVALID_ARGUMENT", even
      ? "intervals must be an even integer between 2 and 1000000."
      : "intervals must be an integer between " + minimum + " and 1000000.", { value });
  }
  return value;
}

function evaluate(fn: ScalarFunction, point: QuantiFiDecimalInstance): QuantiFiDecimalInstance {
  return toDecimal(fn(point));
}

/** Approximates a first derivative with the five-point central finite-difference stencil. */
export function differentiate(fn: ScalarFunction, at: DecimalInput, step: DecimalInput = "1e-5"): QuantiFiDecimalInstance {
  const x = toDecimal(at);
  const h = positiveStep(step);
  const fm2 = evaluate(fn, x.minus(h.mul(2)));
  const fm1 = evaluate(fn, x.minus(h));
  const fp1 = evaluate(fn, x.add(h));
  const fp2 = evaluate(fn, x.add(h.mul(2)));
  return fm2.minus(fm1.mul(8)).add(fp1.mul(8)).minus(fp2).div(h.mul(12));
}

/** Approximates a second derivative with the five-point central finite-difference stencil. */
export function differentiateSecond(fn: ScalarFunction, at: DecimalInput, step: DecimalInput = "1e-4"): QuantiFiDecimalInstance {
  const x = toDecimal(at);
  const h = positiveStep(step);
  const fm2 = evaluate(fn, x.minus(h.mul(2)));
  const fm1 = evaluate(fn, x.minus(h));
  const f0 = evaluate(fn, x);
  const fp1 = evaluate(fn, x.add(h));
  const fp2 = evaluate(fn, x.add(h.mul(2)));
  return fm2.neg().add(fm1.mul(16)).minus(f0.mul(30)).add(fp1.mul(16)).minus(fp2).div(h.pow(2).mul(12));
}

/** Integrates a scalar function over explicit bounds using the composite trapezoidal rule. */
export function integrateTrapezoidalFunction(fn: ScalarFunction, lowerBound: DecimalInput, upperBound: DecimalInput, intervals: number): QuantiFiDecimalInstance {
  const count = intervalCount(intervals, 1);
  const lower = toDecimal(lowerBound);
  const upper = toDecimal(upperBound);
  if (lower.eq(upper)) return new QuantiFiDecimal(0);
  const width = upper.minus(lower).div(count);
  let total = evaluate(fn, lower).add(evaluate(fn, upper)).div(2);
  for (let index = 1; index < count; index += 1) {
    total = total.add(evaluate(fn, lower.add(width.mul(index))));
  }
  return total.mul(width);
}

/** Integrates a scalar function using the composite Simpson 1/3 rule; interval count must be even. */
export function integrateSimpson(fn: ScalarFunction, lowerBound: DecimalInput, upperBound: DecimalInput, intervals: number): QuantiFiDecimalInstance {
  const count = intervalCount(intervals, 2, true);
  const lower = toDecimal(lowerBound);
  const upper = toDecimal(upperBound);
  if (lower.eq(upper)) return new QuantiFiDecimal(0);
  const width = upper.minus(lower).div(count);
  let total = evaluate(fn, lower).add(evaluate(fn, upper));
  for (let index = 1; index < count; index += 1) {
    const coefficient = index % 2 === 0 ? 2 : 4;
    total = total.add(evaluate(fn, lower.add(width.mul(index))).mul(coefficient));
  }
  return total.mul(width).div(3);
}

/** Integrates strictly increasing tabulated x/y observations using the composite trapezoidal rule. */
export function integrateTrapezoidalSamples(xValues: readonly DecimalInput[], yValues: readonly DecimalInput[]): QuantiFiDecimalInstance {
  if (!Array.isArray(xValues) || !Array.isArray(yValues) || xValues.length < 2 || xValues.length !== yValues.length) {
    throw new QuantiFiError("INVALID_ARGUMENT", "Trapezoidal samples require equal x/y arrays with at least two points.");
  }
  const x = xValues.map(toDecimal);
  const y = yValues.map(toDecimal);
  let area = new QuantiFiDecimal(0);
  for (let index = 1; index < x.length; index += 1) {
    const width = x[index].minus(x[index - 1]);
    if (!width.gt(0)) throw new QuantiFiError("INVALID_ARGUMENT", "x coordinates must be strictly increasing.", { index });
    area = area.add(y[index - 1].add(y[index]).mul(width).div(2));
  }
  return area;
}
