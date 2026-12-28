import { describe, expect, it } from "vitest";
import { binomialProbability, normalCumulativeProbability, poissonProbability } from "../../src/index.js";

describe("probability primitives", () => {
  it("computes discrete probability masses", () => {
    expect(binomialProbability(4, 2, "0.5").toString()).toBe("0.375");
    expect(poissonProbability("2", 0).toFixed(8)).toBe("0.13533528");
  });
  it("approximates the standard normal CDF", () => {
    expect(normalCumulativeProbability("0").toFixed(6)).toBe("0.500000");
    expect(normalCumulativeProbability("1.96").toFixed(4)).toBe("0.9750");
  });
});
