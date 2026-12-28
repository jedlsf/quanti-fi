import { describe, expect, it } from "vitest";
import { determinant, inverseMatrix, multiplyMatrices, solveLinearSystem, transposeMatrix } from "../../src/index.js";

describe("linear algebra", () => {
  it("transposes and multiplies rectangular matrices", () => {
    expect(transposeMatrix([[1, 2], [3, 4]])[0][1].toString()).toBe("3");
    expect(multiplyMatrices([[1, 2]], [[3], [4]])[0][0].toString()).toBe("11");
  });
  it("solves square systems and detects singular matrices", () => {
    const coefficients = [[2, 1], [1, 2]];
    expect(determinant(coefficients).toString()).toBe("3");
    expect(solveLinearSystem(coefficients, [5, 4]).map((value) => value.toString())).toEqual(["2", "1"]);
    expect(coefficients).toEqual([[2, 1], [1, 2]]);
    expect(() => inverseMatrix([[1, 2], [2, 4]])).toThrow();
    expect(() => solveLinearSystem([[1, 2], [2, 4]], [3, 6])).toThrow();
  });
});
