import { describe, expect, it } from "vitest";
import { MajikMoney } from "@thezelijah/majik-money";
import { QuantiFiError } from "../../../src/core/errors/quanti-fi-error.js";
import { Investment } from "../../../src/core/investment/index.js";

const money = (amount: string, currency = "USD"): MajikMoney => MajikMoney.fromMajor(amount, currency);

function expectError(run: () => unknown, code: string): void {
  let error: unknown;
  try { run(); } catch (caught) { error = caught; }
  expect(error).toBeInstanceOf(QuantiFiError);
  expect((error as QuantiFiError).code).toBe(code);
}

describe("Investment returns", () => {
  it("delegates CAGR to BasicFinance and calculates holding-period return/ROI", () => {
    expect(Investment.compoundAnnualGrowthRate({
      beginningValue: money("100"), endingValue: money("121"), periods: "2",
    }).toString()).toBe("0.1");
    const input = { beginningValue: money("100"), endingValue: money("115"), distributions: money("5") };
    expect(Investment.holdingPeriodReturn(input).toString()).toBe("0.2");
    expect(Investment.returnOnInvestment(input).toString()).toBe("0.2");
  });

  it("calculates ROIC, ROE, and ROA using positive average capital bases", () => {
    expect(Investment.returnOnInvestedCapital({ nopat: money("18"), averageInvestedCapital: money("120") }).toString()).toBe("0.15");
    expect(Investment.returnOnEquity({ netIncome: money("12"), averageEquity: money("80") }).toString()).toBe("0.15");
    expect(Investment.returnOnAssets({ netIncome: money("6"), averageAssets: money("60") }).toString()).toBe("0.1");
  });

  it("rejects invalid beginning values, zero denominators, and mixed currencies", () => {
    expectError(() => Investment.compoundAnnualGrowthRate({
      beginningValue: money("100"), endingValue: money("121"), periods: "0",
    }), "INVALID_ARGUMENT");
    expectError(() => Investment.holdingPeriodReturn({
      beginningValue: money("0"), endingValue: money("10"),
    }), "DIVISION_BY_ZERO");
    expectError(() => Investment.returnOnEquity({
      netIncome: money("10"), averageEquity: money("0"),
    }), "DIVISION_BY_ZERO");
    expectError(() => Investment.holdingPeriodReturn({
      beginningValue: money("100", "USD"), endingValue: money("110", "EUR"),
    }), "CURRENCY_MISMATCH");
  });
});

describe("Investment portfolio performance", () => {
  it("geometrically links sub-period returns into a time-weighted return", () => {
    expect(Investment.timeWeightedReturn({ subperiodReturns: ["0.1", "-0.1", "0.05"] }).toString()).toBe("0.0395");
  });

  it("uses dated investor cash flows and ending value to discover XIRR candidates", () => {
    const result = Investment.moneyWeightedReturn({
      cashFlows: [{ date: "2023-01-01", amount: money("-1000") }],
      endingValue: money("1100"),
      valuationDate: "2024-01-01",
      dayCountConvention: "ACT/365F",
    });
    expect(result.status).toBe("unique-root");
    expect(result.roots).toHaveLength(1);
    expect(result.roots[0].rate.toNumber()).toBeCloseTo(0.1, 8);
  });

  it("rejects future cash flows and mismatched cash-flow currencies", () => {
    expectError(() => Investment.moneyWeightedReturn({
      cashFlows: [{ date: "2024-01-02", amount: money("-100") }],
      endingValue: money("110"),
      valuationDate: "2024-01-01",
      dayCountConvention: "ACT/365F",
    }), "INVALID_ARGUMENT");
    expectError(() => Investment.moneyWeightedReturn({
      cashFlows: [{ date: "2023-01-01", amount: money("-100", "USD") }],
      endingValue: money("110", "EUR"),
      valuationDate: "2024-01-01",
      dayCountConvention: "ACT/365F",
    }), "CURRENCY_MISMATCH");
  });
});

describe("Investment risk-adjusted ratios", () => {
  const portfolioReturns = ["0.1", "0.2", "0.15"];

  it("calculates Sharpe and Treynor ratios without implicit annualization", () => {
    expect(Investment.sharpeRatio({ portfolioReturns, riskFreeRatePerPeriod: "0.05" }).toString()).toBe("2");
    expect(Investment.treynorRatio({ portfolioReturns, riskFreeRatePerPeriod: "0.05", beta: "1.25" }).toString()).toBe("0.08");
  });

  it("calculates information ratio and Jensen alpha from aligned return periods", () => {
    expect(Investment.informationRatio({
      portfolioReturns, benchmarkReturns: ["0.05", "0.1", "0.15"],
    }).toString()).toBe("1");
    expect(Investment.jensenAlpha({
      portfolioReturns: ["0.12", "0.16"],
      marketReturns: ["0.1", "0.14"],
      riskFreeRatePerPeriod: "0.02",
      beta: "1.5",
    }).toString()).toBe("-0.03");
  });

  it("calculates target-based Sortino ratio with all periods in the denominator", () => {
    expect(Investment.sortinoRatio({
      portfolioReturns: ["0.1", "-0.1", "0.2"],
      minimumAcceptableReturnPerPeriod: "0",
    }).toNumber()).toBeCloseTo(1.154700538, 8);
  });

  it("rejects zero risk denominators and misaligned or invalid observations", () => {
    expectError(() => Investment.sharpeRatio({
      portfolioReturns: ["0.1", "0.1"], riskFreeRatePerPeriod: "0",
    }), "DIVISION_BY_ZERO");
    expectError(() => Investment.treynorRatio({
      portfolioReturns, riskFreeRatePerPeriod: "0", beta: "0",
    }), "DIVISION_BY_ZERO");
    expectError(() => Investment.informationRatio({
      portfolioReturns, benchmarkReturns: ["0.1"],
    }), "INVALID_ARGUMENT");
    expectError(() => Investment.sortinoRatio({
      portfolioReturns: ["0.1", "0.2"], minimumAcceptableReturnPerPeriod: "0",
    }), "DIVISION_BY_ZERO");
    expectError(() => Investment.timeWeightedReturn({ subperiodReturns: ["-1"] }), "INVALID_ARGUMENT");
  });
});

describe("Investment financial-statement analysis", () => {
  it("decomposes ROE using the three-factor DuPont identity", () => {
    const result = Investment.duPontAnalysis({ netIncome: money("15"), revenue: money("150"), averageAssets: money("100"), averageEquity: money("50") });
    expect(result.netProfitMargin.toString()).toBe("0.1");
    expect(result.totalAssetTurnover.toString()).toBe("1.5");
    expect(result.equityMultiplier.toString()).toBe("2");
    expect(result.returnOnEquity.toString()).toBe("0.3");
    expect(result.netProfitMargin.mul(result.totalAssetTurnover).mul(result.equityMultiplier).toString()).toBe("0.3");
  });
});
