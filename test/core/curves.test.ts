import { describe, expect, it } from "vitest";
import { Curve } from "../../src/core/curves/index.js";

describe("generic curves", () => {
  it("builds an immutable linear curve and evaluates values", () => {
    const curve = Curve.create({
      points: [{ x: 0, y: 1 }, { x: 2, y: 5 }],
      interpolation: "linear",
    });
    expect(curve.valueAt(1).toString()).toBe("3");
    expect(Object.isFrozen(curve)).toBe(true);
    expect(Object.isFrozen(curve.points)).toBe(true);
  });

  it("retains the selected interpolation and extrapolation policies", () => {
    const curve = Curve.create({
      points: [{ x: 0, y: 1 }, { x: 2, y: 100 }],
      interpolation: "log-linear",
      extrapolation: "flat",
    });
    expect(curve.valueAt(1).toNumber()).toBeCloseTo(10, 10);
    expect(curve.valueAt(-10).toString()).toBe("1");
  });
});
