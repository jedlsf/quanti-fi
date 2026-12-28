import { describe, expect, it } from "vitest";
import { maximizeBounded, minimizeBounded } from "../../src/core/optimization/index.js";

describe("bounded scalar optimization", () => {
  it("minimizes a convex function and returns convergence diagnostics", () => {
    const result = minimizeBounded((x) => x.minus(3).pow(2), -10, 10, { tolerance: "1e-10" });
    expect(result.converged).toBe(true);
    expect(result.argmin.toNumber()).toBeCloseTo(3, 7);
    expect(result.minimumValue.toNumber()).toBeCloseTo(0, 10);
  });

  it("maximizes a concave function through the shared minimizer", () => {
    const result = maximizeBounded((x) => x.minus(2).pow(2).neg().add(10), -5, 5);
    expect(result.argmax.toNumber()).toBeCloseTo(2, 7);
    expect(result.maximumValue.toNumber()).toBeCloseTo(10, 8);
  });

  it("selects a true endpoint optimum on a closed interval", () => {
    expect(minimizeBounded((x) => x, 0, 10).argmin.toString()).toBe("0");
    expect(maximizeBounded((x) => x, 0, 10).argmax.toString()).toBe("10");
  });

  it("reports exhaustion and rejects invalid bounds and controls", () => {
    expect(minimizeBounded((x) => x.pow(2), -1, 1, { maxIterations: 1 }).converged).toBe(false);
    expect(() => minimizeBounded((x) => x, 2, 1)).toThrow();
    expect(() => minimizeBounded((x) => x, 0, 1, { tolerance: 0 })).toThrow();
  });
});
