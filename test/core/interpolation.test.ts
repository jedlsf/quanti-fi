import { describe, expect, it } from "vitest";
import { linearInterpolate, logLinearInterpolate } from "../../src/core/interpolation/index.js";

describe("interpolation", () => {
  const points = [{ x: 0, y: 0 }, { x: 10, y: 20 }];

  it("linearly interpolates between ordered knots", () => {
    expect(linearInterpolate(points, 4).toString()).toBe("8");
    expect(linearInterpolate(points, 10).toString()).toBe("20");
  });

  it("applies explicit error, linear, and flat extrapolation policies", () => {
    expect(() => linearInterpolate(points, -1)).toThrow();
    expect(linearInterpolate(points, -1, "linear").toString()).toBe("-2");
    expect(linearInterpolate(points, -1, "flat").toString()).toBe("0");
  });

  it("performs interpolation in log-value space for positive observations", () => {
    const result = logLinearInterpolate([{ x: 0, y: 1 }, { x: 2, y: 100 }], 1);
    expect(result.toNumber()).toBeCloseTo(10, 10);
  });

  it("rejects duplicate/decreasing knots and non-positive log values", () => {
    expect(() => linearInterpolate([{ x: 0, y: 1 }, { x: 0, y: 2 }], 0)).toThrow();
    expect(() => linearInterpolate([{ x: 2, y: 1 }, { x: 1, y: 2 }], 1)).toThrow();
    expect(() => logLinearInterpolate([{ x: 0, y: 0 }, { x: 1, y: 2 }], "0.5")).toThrow();
  });
});
