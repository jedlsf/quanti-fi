import { describe, expect, it } from "vitest";
import { MajikMoney } from "@thezelijah/majik-money";
import { RiskManagement } from "../../../src/core/risk-management/index.js";

const money = (value: string) => MajikMoney.fromMajor(value, "USD");

describe("RiskManagement", () => {
  it("calculates historical, parametric, and simulation VaR with explicit estimators", () => {
    const losses = ["10", "20", "30", "40"].map(money);
    const historical = RiskManagement.historicalValueAtRisk({ losses, confidenceLevel: "0.75" });
    expect(historical.valueAtRisk.toMajorDecimal().toString()).toBe("30");
    expect(historical.estimator).toBe("historical");
    const simulation = RiskManagement.simulationValueAtRisk({ losses, confidenceLevel: "0.75" });
    expect(simulation.valueAtRisk.toMajorDecimal().toString()).toBe("30");
    expect(simulation.estimator).toBe("simulation");
    const parametric = RiskManagement.parametricNormalValueAtRisk({
      meanLoss: money("10"), standardDeviationLoss: money("2"), confidenceLevel: "0.95",
    });
    expect(parametric.estimator).toBe("parametric-normal");
    expect(parametric.valueAtRisk.toMajorDecimal().toNumber()).toBeCloseTo(13.2897, 3);
  });

  it("calculates empirical expected shortfall with fractional mass at the VaR boundary", () => {
    const result = RiskManagement.expectedShortfall({
      losses: ["10", "20", "30", "40"].map(money),
      confidenceLevel: "0.625",
    });
    expect(result.valueAtRiskUnrounded.toString()).toBe("30");
    expect(result.expectedShortfallUnrounded.toNumber()).toBeCloseTo(36.6666667, 6);
    expect(result.expectedShortfallUnrounded.gte(result.valueAtRiskUnrounded)).toBe(true);
    expect(result.tailObservationMass.toString()).toBe("1.5");
  });

  it("finds maximum peak-to-trough drawdown and target downside deviation", () => {
    const drawdown = RiskManagement.maximumDrawdown({
      wealthValues: ["100", "120", "90", "110", "80"].map(money),
    });
    expect(drawdown.drawdownAmount.toMajorDecimal().toString()).toBe("40");
    expect(drawdown.drawdownFraction.toNumber()).toBeCloseTo(1 / 3, 10);
    expect(drawdown.peakIndex).toBe(1);
    expect(drawdown.troughIndex).toBe(4);
    expect(RiskManagement.downsideDeviation({
      returns: ["-0.1", "0.05", "-0.2", "0.1"], targetReturn: 0,
    }).toNumber()).toBeCloseTo(Math.sqrt(0.0125), 10);
  });

  it("calculates one-factor sensitivity and explicit linear stress scenarios", () => {
    const sensitivity = RiskManagement.oneFactorSensitivity({
      baseValue: money("1000"), shockedValue: money("1005"), shockSize: "0.05",
    });
    expect(sensitivity.change.toMajorDecimal().toString()).toBe("5");
    expect(sensitivity.sensitivityPerUnit.toMajorDecimal().toString()).toBe("100");
    const stress = RiskManagement.stressTest({
      baseValue: money("1000"),
      exposures: [
        { factor: "rate", pnlPerUnit: money("100") },
        { factor: "fx", pnlPerUnit: money("-50") },
      ],
      shocks: [{ factor: "rate", change: "0.01" }, { factor: "fx", change: "0.1" }],
    });
    expect(stress.totalChange.toMajorDecimal().toString()).toBe("-4");
    expect(stress.stressedValue.toMajorDecimal().toString()).toBe("996");
    const scenarios = RiskManagement.scenarioAnalysis({
      baseValue: money("1000"),
      exposures: [{ factor: "rate", pnlPerUnit: money("100") }],
      scenarios: [
        { name: "up", shocks: [{ factor: "rate", change: "0.01" }] },
        { name: "down", shocks: [{ factor: "rate", change: "-0.02" }] },
      ],
    });
    expect(scenarios.map((scenario) => scenario.stressedValue.toMajorDecimal().toString())).toEqual(["1001", "998"]);
  });
});

describe("RiskManagement time-series and VaR diagnostics", () => {
  it("updates a zero-mean EWMA volatility forecast from explicit prior variance", () => {
    const result = RiskManagement.ewmaVolatility({ returns: ["0.1", "-0.2"], initialVariance: "0.01", decayFactor: "0.9" });
    expect(result.varianceForecast.toFixed(6)).toBe("0.013000");
    expect(result.volatilityForecast.toNumber()).toBeCloseTo(Math.sqrt(0.013), 12);
    expect(result.observationsApplied).toBe(2);
  });
  it("reports strict VaR exceedances and Kupiec unconditional-coverage diagnostics", () => {
    const result = RiskManagement.valueAtRiskBacktest({
      realizedLosses: ["10", "20", "30", "40"].map(money),
      forecastValueAtRisk: ["15", "15", "25", "50"].map(money),
      confidenceLevel: "0.75",
    });
    expect(result.observationCount).toBe(4);
    expect(result.exceptionCount).toBe(2);
    expect(result.exceptionIndices).toEqual([1, 2]);
    expect(result.observedExceptionRate.toString()).toBe("0.5");
    expect(result.expectedExceptionRate.toString()).toBe("0.25");
    expect(result.kupiecLikelihoodRatio.gt(0)).toBe(true);
    expect(result.kupiecPValueApproximation.gte(0)).toBe(true);
    expect(result.kupiecPValueApproximation.lte(1)).toBe(true);
  });
});
