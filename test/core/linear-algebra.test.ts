import { describe, expect, it } from "vitest";
import { determinant, inverseMatrix, multiplyMatrices, solveLinearSystem, transposeMatrix } from "../../src/index.js";

describe("linear algebra", () => {
  it("transposes and multiplies rectangular matrices", () => {
    expect(transposeMatrix([[1, 2], [3, 4]])[0][1].toString()).toBe("3");
    expect(multiplyMatrices([[1, 2]], [[3], [4]])[0][0].toString()).toBe("11");
  });
  it("solves square systems and detects singular matrices", () => {
    expect(determinant([[2, 1], [1, 2]]).toString()).toBe("3");
    expect(solveLinearSystem([[2, 1], [1, 2]], [5, 4]).map((value) => value.toString())).toEqual(["2", "1"]);
    expect(() => inverseMatrix([[1, 2], [2, 4]])).toThrow();
  });
});
