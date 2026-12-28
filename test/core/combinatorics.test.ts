import { describe, expect, it } from "vitest";
import {
  combinations, combinationsWithRepetition, factorial, permutations,
  permutationsWithRepetition,
} from "../../src/core/combinatorics/index.js";
import { combinations as probabilityCombinations } from "../../src/core/probability/index.js";

describe("exact integer combinatorics", () => {
  it("computes factorials, permutations, and combinations exactly", () => {
    expect(factorial(0)).toBe(1n);
    expect(factorial(5)).toBe(120n);
    expect(permutations(5, 3)).toBe(60n);
    expect(permutations(5, 6)).toBe(0n);
    expect(combinations(10, 3)).toBe(120n);
    expect(combinations(4, 7)).toBe(0n);
  });

  it("supports ordered and unordered selections with replacement", () => {
    expect(permutationsWithRepetition(2, 3)).toBe(8n);
    expect(permutationsWithRepetition(0, 0)).toBe(1n);
    expect(combinationsWithRepetition(3, 2)).toBe(6n);
    expect(combinationsWithRepetition(0, 2)).toBe(0n);
    expect(combinationsWithRepetition(5, 0)).toBe(1n);
  });

  it("preserves the probability combinations export", () => {
    expect(probabilityCombinations).toBe(combinations);
    expect(probabilityCombinations(6, 2)).toBe(15n);
  });

  it("rejects invalid counts and unbounded work", () => {
    expect(() => factorial(-1)).toThrow();
    expect(() => permutations(4, -1)).toThrow();
    expect(() => factorial(100_001)).toThrow();
  });
});
