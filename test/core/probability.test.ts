import { describe, expect, it } from "vitest";
import {
  bernoulliProbability, binomialCumulativeProbability, binomialProbability,
  exponentialCumulativeProbability, exponentialProbabilityDensity,
  lognormalProbabilityDensity, normalCumulativeProbability, normalQuantile,
  poissonCumulativeProbability, poissonProbability,
  uniformCumulativeProbability, uniformProbabilityDensity,
} from "../../src/index.js";

describe("probability primitives", () => {
  it("computes discrete probability masses", () => {
    expect(binomialProbability(4, 2, "0.5").toString()).toBe("0.375");
    expect(poissonProbability("2", 0).toFixed(8)).toBe("0.13533528");
    expect(bernoulliProbability(1, "0.3").toString()).toBe("0.3");
    expect(bernoulliProbability(0, "0.3").toString()).toBe("0.7");
  });
  it("approximates the standard normal CDF", () => {
    expect(normalCumulativeProbability("0").toFixed(6)).toBe("0.500000");
    expect(normalCumulativeProbability("1.96").toFixed(4)).toBe("0.9750");
  });
  it("computes uniform and exponential distribution functions", () => {
    expect(uniformProbabilityDensity(5, 0, 10).toString()).toBe("0.1");
    expect(uniformCumulativeProbability(5, 0, 10).toString()).toBe("0.5");
    expect(uniformCumulativeProbability(-1, 0, 10).toString()).toBe("0");
    expect(exponentialProbabilityDensity(0, 2).toString()).toBe("2");
    expect(exponentialCumulativeProbability(1, 2).toNumber()).toBeCloseTo(1 - Math.exp(-2), 12);
    expect(exponentialCumulativeProbability(-1, 2).toString()).toBe("0");
  });
  it("computes binomial and Poisson cumulative probability", () => {
    expect(binomialCumulativeProbability(4, "0.5", 2).toString()).toBe("0.6875");
    expect(poissonCumulativeProbability(2, 2).toNumber()).toBeCloseTo(5 * Math.exp(-2), 12);
  });
  it("computes lognormal density and bounded normal quantiles", () => {
    expect(lognormalProbabilityDensity(1, 0, 1).toFixed(9)).toBe("0.398942280");
    expect(normalQuantile("0.975").toNumber()).toBeCloseTo(1.96, 3);
    expect(() => normalQuantile(1)).toThrow();
  });
});
