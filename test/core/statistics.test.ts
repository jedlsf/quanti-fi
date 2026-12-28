import { describe, expect, it } from "vitest";
import {
  correlation, geometricMean, harmonicMean, maximum, mean, meanAbsoluteDeviation,
  median, minimum, populationExcessKurtosis, populationSkewness, quantile,
  range, sampleExcessKurtosis, sampleSkewness, standardDeviation, sum, variance, zScore,
} from "../../src/index.js";

describe("statistics", () => {
  it("computes descriptive statistics using Decimal", () => {
    expect(mean(["1", "2", "3"]).toString()).toBe("2");
    expect(median(["9", "1", "3", "5"]).toString()).toBe("4");
    expect(variance(["1", "2", "3"]).toFixed(8)).toBe("0.66666667");
    expect(standardDeviation(["1", "2", "3"]).toFixed(8)).toBe("0.81649658");
  });
  it("computes Pearson correlation for paired samples", () => {
    expect(correlation(["1", "2", "3"], ["2", "4", "6"]).toFixed(8)).toBe("1.00000000");
  });
  it("provides sum, extrema, range, geometric and harmonic means", () => {
    expect(sum([1, 2, 3]).toString()).toBe("6");
    expect(minimum([3, 1, 2]).toString()).toBe("1");
    expect(maximum([3, 1, 2]).toString()).toBe("3");
    expect(range([3, 1, 2]).toString()).toBe("2");
    expect(geometricMean([1, 2, 4]).toString()).toBe("2");
    expect(harmonicMean([1, 2, 4]).toNumber()).toBeCloseTo(12 / 7, 12);
  });
  it("computes mean absolute deviation, skewness, excess kurtosis and z-scores", () => {
    expect(meanAbsoluteDeviation([1, 2, 3]).toNumber()).toBeCloseTo(2 / 3, 12);
    expect(populationSkewness([1, 2, 3]).toString()).toBe("0");
    expect(sampleSkewness([1, 2, 3]).toString()).toBe("0");
    expect(populationExcessKurtosis([1, 2, 3, 4]).toNumber()).toBeCloseTo(-1.36, 10);
    expect(sampleExcessKurtosis([1, 2, 3, 4]).toNumber()).toBeCloseTo(-1.2, 10);
    expect(zScore(5, 3, 2).toString()).toBe("1");
    expect(() => zScore(1, 1, 0)).toThrow();
  });
});
