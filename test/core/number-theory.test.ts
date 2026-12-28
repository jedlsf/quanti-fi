import { describe, expect, it } from "vitest";
import {
  arithmeticSequence, euclideanModulo, geometricSequence, greatestCommonDivisor,
  isCongruent, isDivisibleBy, leastCommonMultiple, modularExponentiation, remainder,
} from "../../src/core/number-theory/index.js";

describe("number theory and discrete sequences", () => {
  it("distinguishes signed remainder from Euclidean modulo", () => {
    expect(remainder(-13, 5).toString()).toBe("-3");
    expect(euclideanModulo(-13, 5).toString()).toBe("2");
    expect(euclideanModulo(13, 5).toString()).toBe("3");
    expect(() => euclideanModulo(1, 0)).toThrow();
  });

  it("computes exact integer divisibility, gcd, and lcm", () => {
    expect(greatestCommonDivisor(-54n, 24n)).toBe(6n);
    expect(greatestCommonDivisor(0n, 0n)).toBe(0n);
    expect(leastCommonMultiple(-6n, 15n)).toBe(30n);
    expect(leastCommonMultiple(0n, 15n)).toBe(0n);
    expect(isDivisibleBy(-12n, 3n)).toBe(true);
    expect(isDivisibleBy(10n, 3n)).toBe(false);
    expect(() => isDivisibleBy(1n, 0n)).toThrow();
  });

  it("computes modular powers and congruences with bigint precision", () => {
    expect(modularExponentiation(4n, 13n, 497n)).toBe(445n);
    expect(modularExponentiation(-2n, 5n, 13n)).toBe(7n);
    expect(isCongruent(-1n, 4n, 5n)).toBe(true);
    expect(() => modularExponentiation(2n, -1n, 5n)).toThrow();
    expect(() => isCongruent(1n, 2n, 0n)).toThrow();
  });

  it("generates arithmetic and geometric sequences as Decimal values", () => {
    expect(arithmeticSequence(2, 3, 4).map((x) => x.toString())).toEqual(["2", "5", "8", "11"]);
    expect(geometricSequence(2, 3, 4).map((x) => x.toString())).toEqual(["2", "6", "18", "54"]);
    expect(arithmeticSequence(1, 1, 0)).toEqual([]);
    expect(() => geometricSequence(1, 2, 100_001)).toThrow();
  });
});
