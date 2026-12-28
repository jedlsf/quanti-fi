import { describe, expect, it } from "vitest";
import { effectiveAnnualToPeriodic, effectiveAnnualToContinuous, nominalToEffectiveAnnual, periodicToEffectiveAnnual } from "../../src/index.js";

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
