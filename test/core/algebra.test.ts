import { describe, expect, it } from "vitest";
import {
  addPolynomials, evaluatePolynomial, multiplyPolynomials, solveLinearEquation,
  solveQuadraticEquation, subtractPolynomials,
} from "../../src/core/algebra/index.js";

describe("real algebra and polynomial operations", () => {
  it("solves linear equations including degenerate cases", () => {
    const unique = solveLinearEquation(2, -8);
    expect(unique.kind).toBe("unique");
    if (unique.kind === "unique") expect(unique.root.toString()).toBe("4");
    expect(solveLinearEquation(0, 4).kind).toBe("no-solution");
    expect(solveLinearEquation(0, 0).kind).toBe("all-real-numbers");
  });

  it("solves quadratic equations and returns real roots in ascending order", () => {
    const result = solveQuadraticEquation(1, -3, 2);
    expect(result.kind).toBe("two-real-roots");
    if (result.kind === "two-real-roots") {
      expect(result.roots.map((root) => root.toString())).toEqual(["1", "2"]);
      expect(result.discriminant.toString()).toBe("1");
    }
    expect(solveQuadraticEquation(1, 2, 1).kind).toBe("one-real-root");
    expect(solveQuadraticEquation(1, 0, 1).kind).toBe("no-real-roots");
    expect(() => solveQuadraticEquation(0, 1, 1)).toThrow();
  });

  it("evaluates and combines descending-degree polynomial coefficients", () => {
    expect(evaluatePolynomial([2, 3, 1], 2).toString()).toBe("15");
    expect(addPolynomials([1, 2], [1, -2]).map((x) => x.toString())).toEqual(["2", "0"]);
    expect(subtractPolynomials([1, 2], [1, 1]).map((x) => x.toString())).toEqual(["1"]);
    expect(multiplyPolynomials([1, 1], [1, -1]).map((x) => x.toString())).toEqual(["1", "0", "-1"]);
    expect(() => evaluatePolynomial([], 2)).toThrow();
  });
});
