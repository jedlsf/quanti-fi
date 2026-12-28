import { describe, expect, it } from "vitest";
import { QuantitativeAnalysis } from "../../../src/core/quantitative-analysis/index.js";

describe("QuantitativeAnalysis", () => {
  it("evaluates Bernoulli and lognormal distribution formulas", () => {
    expect(QuantitativeAnalysis.bernoulliProbability(1, "0.3").toString()).toBe("0.3");
    expect(QuantitativeAnalysis.bernoulliProbability(0, "0.3").toString()).toBe("0.7");
    expect(QuantitativeAnalysis.lognormalProbabilityDensity(1, 0, 1).toFixed(9)).toBe("0.398942280");
  });

  it("inverts the shared approximate normal CDF", () => {
    expect(QuantitativeAnalysis.normalQuantile("0.975").toNumber()).toBeCloseTo(1.96, 3);
    expect(() => QuantitativeAnalysis.normalQuantile(1)).toThrow();
  });

  it("reproduces seeded uniform and normal sequences", () => {
    const first = QuantitativeAnalysis.randomUniformSequence({ seed: 12345, count: 8 });
    const second = QuantitativeAnalysis.randomUniformSequence({ seed: 12345, count: 8 });
    expect(first.values.map((value) => value.toString())).toEqual(second.values.map((value) => value.toString()));
    expect(first.values.every((value) => value.gt(0) && value.lt(1))).toBe(true);
    expect(QuantitativeAnalysis.randomNormalSequence({ seed: 9, count: 4 }).values.map(String))
      .toEqual(QuantitativeAnalysis.randomNormalSequence({ seed: 9, count: 4 }).values.map(String));
    expect(() => QuantitativeAnalysis.randomUniformSequence({ seed: 0, count: 1 })).toThrow();
  });

  it("reports a Monte Carlo estimate and statistical error", () => {
    const result = QuantitativeAnalysis.monteCarloEstimate({ samples: [1, 2, 3, 4] });
    expect(result.estimate.toString()).toBe("2.5");
    expect(result.sampleVariance.toFixed(8)).toBe("1.66666667");
    expect(result.standardError.toNumber()).toBeCloseTo(0.6454972, 6);
    expect(result.lowerConfidenceBound.lt(result.estimate)).toBe(true);
    expect(result.upperConfidenceBound.gt(result.estimate)).toBe(true);
  });

  it("simulates deterministic GBM terminal values and antithetic paths", () => {
    const deterministic = QuantitativeAnalysis.geometricBrownianMotion({
      initialValue: 100, annualDrift: 0.1, annualVolatility: 0,
      timeHorizonYears: 2, steps: 4, paths: 100, seed: 123,
    });
    expect(deterministic.terminalValues[0].toNumber()).toBeCloseTo(100 * Math.exp(0.2), 8);
    expect(deterministic.terminalValues.every((value) => value.eq(deterministic.terminalValues[0]))).toBe(true);
    const antithetic = QuantitativeAnalysis.geometricBrownianMotion({
      initialValue: 100, annualDrift: 0.05, annualVolatility: 0.2,
      timeHorizonYears: 1, steps: 4, paths: 100, seed: 77, antitheticVariates: true,
    });
    expect(antithetic.terminalValues).toHaveLength(100);
    expect(antithetic.antitheticVariates).toBe(true);
  });

  it("fits full-rank OLS coefficients using QR and reports residual diagnostics", () => {
    const result = QuantitativeAnalysis.ordinaryLeastSquares({
      observations: [[1], [2], [3], [4]],
      dependentValues: [3, 5, 7, 9],
    });
    expect(result.coefficients[0].toNumber()).toBeCloseTo(1, 10);
    expect(result.coefficients[1].toNumber()).toBeCloseTo(2, 10);
    expect(result.rSquared.toFixed(10)).toBe("1.0000000000");
    expect(result.residualStandardError.toFixed(10)).toBe("0.0000000000");
    expect(() => QuantitativeAnalysis.ordinaryLeastSquares({
      observations: [[1, 2], [2, 4], [3, 6], [4, 8]],
      dependentValues: [1, 2, 3, 4],
    })).toThrow();
  });

  it("integrates tabulated values and minimizes a bounded unimodal objective", () => {
    expect(QuantitativeAnalysis.integrateTrapezoidal({ x: [0, 1, 2], y: [0, 1, 2] }).toString()).toBe("2");
    const minimum = QuantitativeAnalysis.minimizeScalar({
      objective: (value) => value.minus(2).pow(2),
      lowerBound: -5,
      upperBound: 8,
      tolerance: "1e-8",
    });
    expect(minimum.converged).toBe(true);
    expect(minimum.argmin.toNumber()).toBeCloseTo(2, 5);
    expect(minimum.minimumValue.toNumber()).toBeCloseTo(0, 8);
  });
});

describe("QuantitativeAnalysis time-series diagnostics", () => {
  it("calculates rolling sample statistics with stable source indexes", () => {
    const result = QuantitativeAnalysis.rollingStatistics({ observations: [1, 2, 3, 4], windowSize: 3 });
    expect(result.windows).toHaveLength(2);
    expect(result.windows[0].mean.toString()).toBe("2");
    expect(result.windows[0].variance.toString()).toBe("1");
    expect(result.windows[0].startIndex).toBe(0);
    expect(result.windows[1].mean.toString()).toBe("3");
    expect(result.windows[1].endIndex).toBe(3);
  });
  it("calculates lagged autocorrelation using the documented full-series mean", () => {
    expect(QuantitativeAnalysis.autocorrelation({ observations: [1, 2, 3, 4], lag: 1 }).toString()).toBe("0.25");
    expect(() => QuantitativeAnalysis.autocorrelation({ observations: [2, 2, 2], lag: 1 })).toThrow();
  });
});
