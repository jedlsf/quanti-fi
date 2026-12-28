import { describe, expect, it } from "vitest";
import { solveBisection } from "../../src/index.js";

describe("root solver", () => {
  it("converges on a sign-changing bracket and reports diagnostics", () => {
    const result = solveBisection((value) => value.pow(2).minus(2), "1", "2", { tolerance: "1e-15" });
    expect(result.converged).toBe(true);
    expect(result.root.toFixed(10)).toBe("1.4142135624");
    expect(result.iterations).toBeGreaterThan(0);
  });
  it("rejects intervals that do not bracket a root", () => {
    expect(() => solveBisection((value) => value.pow(2).plus(1), "1", "2")).toThrow();
  });
  it("rejects a zero convergence tolerance", () => {
    expect(() => solveBisection((value) => value.minus(1), "0", "2", { tolerance: "0" })).toThrow();
  });
});
