import { describe, expect, it } from "vitest";
import { correlation, mean, median, standardDeviation, variance } from "../../src/index.js";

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
});
