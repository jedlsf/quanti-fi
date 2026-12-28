import { describe, expect, it } from "vitest";
import { averageRateOfChange, unitRate, effectiveAnnualToPeriodic, effectiveAnnualToContinuous, nominalToEffectiveAnnual, periodicToEffectiveAnnual } from "../../src/index.js";

describe("general mathematical rates", () => {
  it("calculates a positive-denominator unit rate and signed average rate of change", () => {
    expect(unitRate(45, 9).toString()).toBe("5");
    expect(averageRateOfChange(10, 25, 3).toString()).toBe("5");
    expect(averageRateOfChange(25, 10, 3).toString()).toBe("-5");
    expect(() => unitRate(1, 0)).toThrow();
    expect(() => unitRate(1, -2)).toThrow();
    expect(() => averageRateOfChange(1, 2, 0)).toThrow();
  });
});

describe("rate conversion", () => {
  it("converts nominal annual rates to effective annual rates", () => {
    expect(nominalToEffectiveAnnual("0.12", 12).toFixed(8)).toBe("0.12682503");
  });
  it("round-trips periodic and effective rates", () => {
    const effective = periodicToEffectiveAnnual("0.01", 12);
    expect(effectiveAnnualToPeriodic(effective, 12).toFixed(10)).toBe("0.0100000000");
    expect(effectiveAnnualToContinuous("0.12").exp().minus(1).toFixed(8)).toBe("0.12000000");
  });
});
