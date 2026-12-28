import { describe, expect, it } from "vitest";
import {
  absoluteValue, ceilingValue, commonLogarithm, exponential, floorValue,
  logarithm, naturalLogarithm, nthRoot, power, roundToDecimalPlaces,
  squareRoot, truncateValue,
} from "../../src/core/arithmetic/index.js";

describe("general arithmetic and elementary functions", () => {
  it("computes absolute values, powers, and roots over the real domain", () => {
    expect(absoluteValue("-12.5").toString()).toBe("12.5");
    expect(power("-2", 3).toString()).toBe("-8");
    expect(power(9, "0.5").toNumber()).toBeCloseTo(3, 12);
    expect(squareRoot("2.25").toString()).toBe("1.5");
    expect(nthRoot("-27", 3).toNumber()).toBeCloseTo(-3, 12);
    expect(() => power(-2, "0.5")).toThrow();
    expect(() => power(0, 0)).toThrow();
    expect(() => power(0, -1)).toThrow();
    expect(() => squareRoot(-1)).toThrow();
    expect(() => nthRoot(-8, 2)).toThrow();
    expect(() => nthRoot(8, 0)).toThrow();
  });

  it("computes exponentials and logarithms with explicit domains", () => {
    expect(exponential(0).toString()).toBe("1");
    expect(naturalLogarithm(1).toString()).toBe("0");
    expect(commonLogarithm(1000).toString()).toBe("3");
    expect(logarithm(81, 3).toString()).toBe("4");
    expect(naturalLogarithm(2).toNumber()).toBeCloseTo(Math.log(2), 12);
    expect(() => naturalLogarithm(0)).toThrow();
    expect(() => commonLogarithm(0)).toThrow();
    expect(() => logarithm(10, 0)).toThrow();
    expect(() => commonLogarithm(-1)).toThrow();
    expect(() => logarithm(10, 1)).toThrow();
    expect(() => logarithm(10, -2)).toThrow();
  });

  it("rounds and truncates using decimal semantics", () => {
    expect(floorValue("-1.2").toString()).toBe("-2");
    expect(ceilingValue("-1.2").toString()).toBe("-1");
    expect(truncateValue("-1.8").toString()).toBe("-1");
    expect(roundToDecimalPlaces("1.245", 2).toString()).toBe("1.24");
    expect(roundToDecimalPlaces("1.255", 2).toString()).toBe("1.26");
    expect(() => roundToDecimalPlaces(1, 101)).toThrow();
  });
});
