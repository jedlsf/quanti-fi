import { describe, expect, it } from "vitest";
import {
  addMatrices, addVectors, choleskyDecomposition, determinant, dotProduct,
  inverseMatrix, matrixRank, multiplyMatrices, scaleMatrix, scaleVector,
  solveLinearSystem, subtractMatrices, subtractVectors, trace, transposeMatrix, vectorNorm,
} from "../../src/index.js";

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
  it("supports vector arithmetic, products and norms", () => {
    expect(addVectors([1, 2], [3, 4]).map(String)).toEqual(["4", "6"]);
    expect(subtractVectors([3, 4], [1, 2]).map(String)).toEqual(["2", "2"]);
    expect(scaleVector([1, 2], 3).map(String)).toEqual(["3", "6"]);
    expect(dotProduct([1, 2], [3, 4]).toString()).toBe("11");
    expect(vectorNorm([3, 4], 2).toString()).toBe("5");
    expect(vectorNorm([-3, 4], 1).toString()).toBe("7");
    expect(vectorNorm([-3, 4], "infinity").toString()).toBe("4");
  });
  it("supports matrix arithmetic, trace and numerical rank", () => {
    expect(addMatrices([[1, 2]], [[3, 4]])[0].map(String)).toEqual(["4", "6"]);
    expect(subtractMatrices([[3, 4]], [[1, 2]])[0].map(String)).toEqual(["2", "2"]);
    expect(scaleMatrix([[1, 2]], 2)[0].map(String)).toEqual(["2", "4"]);
    expect(trace([[1, 2], [3, 4]]).toString()).toBe("5");
    expect(matrixRank([[1, 2], [2, 4]])).toBe(1);
    expect(matrixRank([[1, 0], [0, 1]])).toBe(2);
  });
  it("factorizes positive-definite matrices with Cholesky", () => {
    const input = [["4", "2"], ["2", "3"]];
    const lower = choleskyDecomposition(input);
    const reconstruction = multiplyMatrices(lower, transposeMatrix(lower));
    expect(reconstruction[0][0].toFixed(8)).toBe("4.00000000");
    expect(reconstruction[0][1].toFixed(8)).toBe("2.00000000");
    expect(reconstruction[1][1].toFixed(8)).toBe("3.00000000");
    expect(() => choleskyDecomposition([[1, 2], [0, 1]])).toThrow();
    expect(() => choleskyDecomposition([[1, 2], [2, 1]])).toThrow();
  });
});
