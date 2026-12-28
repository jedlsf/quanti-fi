import { describe, expect, it } from "vitest";
import { PortfolioManagement } from "../../../src/core/portfolio-management/index.js";

describe("PortfolioManagement", () => {
  const covarianceMatrix = [["0.04", "0"], ["0", "0.01"]];

  it("calculates weighted portfolio returns and expected return", () => {
    const returns = PortfolioManagement.portfolioReturnSeries({
      weights: ["0.6", "0.4"],
      assetReturnSeries: [["0.1", "0.2"], ["0", "0.1"]],
    });
    expect(returns.map((value) => value.toString())).toEqual(["0.06", "0.16"]);
    expect(PortfolioManagement.expectedPortfolioReturn({
      weights: ["0.6", "0.4"],
      expectedAssetReturns: ["0.1", "0.05"],
    }).toString()).toBe("0.08");
  });

  it("estimates covariance and correlation matrices from aligned observations", () => {
    const input = { assetReturnSeries: [["0.1", "0.2", "0.3"], ["0.05", "0.1", "0.15"]] };
    const covariance = PortfolioManagement.covarianceMatrix(input);
    expect(covariance[0][0].toFixed(8)).toBe("0.01000000");
    expect(covariance[0][1].toFixed(8)).toBe("0.00500000");
    const correlation = PortfolioManagement.correlationMatrix(input);
    expect(correlation[0][1].toFixed(8)).toBe("1.00000000");
  });

  it("calculates portfolio variance, volatility, and risk contributions", () => {
    const input = { weights: ["0.5", "0.5"], covarianceMatrix: [["0.01", "0.005"], ["0.005", "0.0025"]] };
    expect(PortfolioManagement.portfolioVariance(input).toFixed(8)).toBe("0.00562500");
    expect(PortfolioManagement.portfolioVolatility(input).toFixed(8)).toBe("0.07500000");
    const contributions = PortfolioManagement.riskContributions(input);
    expect(contributions[0].percentageContribution.toNumber()).toBeCloseTo(2 / 3, 10);
    expect(contributions[1].percentageContribution.toNumber()).toBeCloseTo(1 / 3, 10);
    expect(contributions[0].componentContributionToVolatility.add(contributions[1].componentContributionToVolatility).toFixed(8)).toBe("0.07500000");
  });

  it("calculates tracking error, beta, and diversification ratio", () => {
    expect(PortfolioManagement.trackingError({
      portfolioReturns: [0.12, 0.08, 0.1],
      benchmarkReturns: [0.1, 0.1, 0.1],
    }).toNumber()).toBeCloseTo(0.02, 10);
    expect(PortfolioManagement.portfolioBeta({
      portfolioReturns: [0.1, 0.2, 0.3],
      benchmarkReturns: [0.05, 0.1, 0.15],
    }).toString()).toBe("2");
    expect(PortfolioManagement.diversificationRatio({
      weights: ["0.5", "0.5"], assetVolatilities: ["0.2", "0.1"], portfolioVolatility: "0.15",
    }).toNumber()).toBeCloseTo(1, 10);
  });

  it("finds constrained minimum-variance allocations and samples a utility frontier", () => {
    const result = PortfolioManagement.minimumVariancePortfolio({
      expectedAssetReturns: ["0.05", "0.12"],
      covarianceMatrix,
      tolerance: "1e-10",
      maxIterations: 20_000,
    });
    expect(result.converged).toBe(true);
    expect(result.weights[0].toNumber()).toBeCloseTo(0.2, 6);
    expect(result.weights[1].toNumber()).toBeCloseTo(0.8, 6);
    expect(result.weights[0].add(result.weights[1]).toString()).toBe("1");
    const frontier = PortfolioManagement.meanVarianceFrontier({
      expectedAssetReturns: ["0.05", "0.12"],
      covarianceMatrix,
      riskAversionLevels: [0, 1, 10],
      maxIterations: 20_000,
    });
    expect(frontier).toHaveLength(3);
    expect(frontier[2].allocation.expectedReturn.gte(frontier[0].allocation.expectedReturn)).toBe(true);
  });

  it("rejects invalid portfolio weights and non-positive-semidefinite covariance matrices", () => {
    expect(() => PortfolioManagement.expectedPortfolioReturn({
      weights: [0.5, 0.6], expectedAssetReturns: [0.1, 0.2],
    })).toThrow();
    expect(() => PortfolioManagement.portfolioVariance({
      weights: [0.5, 0.5], covarianceMatrix: [[1, 2], [2, 1]],
    })).toThrow();
  });
});

describe("PortfolioManagement performance attribution", () => {
  it("reconciles Brinson-Fachler allocation, selection and interaction effects", () => {
    const result = PortfolioManagement.brinsonFachlerAttribution({ sectors: [
      { sector: "A", portfolioWeight: "0.6", benchmarkWeight: "0.5", portfolioReturn: "0.1", benchmarkReturn: "0.08" },
      { sector: "B", portfolioWeight: "0.4", benchmarkWeight: "0.5", portfolioReturn: "0.05", benchmarkReturn: "0.04" },
    ] });
    expect(result.portfolioReturn.toString()).toBe("0.08");
    expect(result.benchmarkReturn.toString()).toBe("0.06");
    expect(result.activeReturn.toString()).toBe("0.02");
    expect(result.allocationEffect.toString()).toBe("0.004");
    expect(result.selectionEffect.toString()).toBe("0.015");
    expect(result.interactionEffect.toString()).toBe("0.001");
    expect(result.reconciliationDifference.toString()).toBe("0");
    expect(result.sectors).toHaveLength(2);
  });
});
