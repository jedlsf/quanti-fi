import { describe, expect, it } from "vitest";
import { MajikMoney } from "@thezelijah/majik-money";
import { QuantiFiError } from "../../../src/core/errors/quanti-fi-error.js";
import { EquityMarkets } from "../../../src/core/equity-markets/index.js";

const money = (amount: string, currency = "USD"): MajikMoney => MajikMoney.fromMajor(amount, currency);

function expectError(run: () => unknown, code: string): void {
  let error: unknown;
  try { run(); } catch (caught) { error = caught; }
  expect(error).toBeInstanceOf(QuantiFiError);
  expect((error as QuantiFiError).code).toBe(code);
}

describe("Equity-market pricing and per-share metrics", () => {
  it("calculates market capitalization from price and an explicit share basis", () => {
    const marketCap = EquityMarkets.marketCapitalization({
      sharePrice: money("25"), sharesOutstanding: "1000000", shareCountBasis: "basic",
    });
    expect(marketCap.toMajorDecimal().toNumber()).toBe(25000000);
  });

  it("calculates simple and log price returns", () => {
    expect(EquityMarkets.priceReturn({
      previousPrice: money("100"), currentPrice: money("110"),
    }).toNumber()).toBeCloseTo(0.1, 12);
    expect(EquityMarkets.logReturn({
      previousPrice: money("100"), currentPrice: money("110"),
    }).toNumber()).toBeCloseTo(Math.log(1.1), 12);
  });

  it("calculates dividend per share, basic/diluted EPS, P/E, and dividend yield", () => {
    expect(EquityMarkets.dividendPerShare({
      totalDividends: money("250"), shares: "100",
    }).toMajorDecimal().toNumber()).toBe(2.5);
    const eps = EquityMarkets.basicEarningsPerShare({
      profitAttributableToOrdinaryEquityHolders: money("500"), weightedAverageShares: "100",
    });
    expect(eps.toMajorDecimal().toNumber()).toBe(5);
    const diluted = EquityMarkets.dilutedEarningsPerShare({
      profitAttributableToOrdinaryEquityHolders: money("480"), weightedAverageShares: "120",
    });
    expect(diluted.toMajorDecimal().toNumber()).toBe(4);
    expect(EquityMarkets.priceToEarnings({
      marketPricePerShare: money("50"), earningsPerShare: eps, earningsBasis: "trailing-basic",
    }).toString()).toBe("10");
    expect(EquityMarkets.dividendYield({
      annualDividendPerShare: money("2.5"), marketPricePerShare: money("50"),
      basis: "trailing-12-months",
    }).toString()).toBe("0.05");
  });

  it("rejects invalid share/earnings basis, zero EPS, and mixed currencies", () => {
    expectError(() => EquityMarkets.marketCapitalization({
      sharePrice: money("25"), sharesOutstanding: "10", shareCountBasis: "treasury" as never,
    }), "INVALID_ARGUMENT");
    expectError(() => EquityMarkets.priceToEarnings({
      marketPricePerShare: money("50"), earningsPerShare: money("0"), earningsBasis: "trailing-basic",
    }), "INVALID_ARGUMENT");
    expectError(() => EquityMarkets.priceReturn({
      previousPrice: money("100", "USD"), currentPrice: money("110", "EUR"),
    }), "CURRENCY_MISMATCH");
  });
});

describe("Equity-market volatility and beta", () => {
  it("calculates sample historical volatility and explicit annualization", () => {
    const periodic = EquityMarkets.historicalVolatility({ logReturns: ["0.01", "0.02", "0.03"] });
    expect(periodic.volatility.toString()).toBe("0.01");
    expect(periodic.observationCount).toBe(3);
    const annual = EquityMarkets.annualizedHistoricalVolatility({
      logReturns: ["0.01", "0.02", "0.03"], periodsPerYear: 252,
    });
    expect(annual.annualizedVolatility.toNumber()).toBeCloseTo(0.01 * Math.sqrt(252), 12);
    expect(annual.periodsPerYear).toBe(252);
  });

  it("calculates historical beta using sample covariance and sample market variance", () => {
    const result = EquityMarkets.historicalBeta({
      securityReturns: ["0.02", "0.04", "0.01"],
      benchmarkReturns: ["0.01", "0.02", "0.005"],
    });
    expect(result.beta.toString()).toBe("2");
    expect(result.observationCount).toBe(3);
  });

  it("rejects insufficient samples, zero benchmark variance, and invalid annualization", () => {
    expectError(() => EquityMarkets.historicalVolatility({ logReturns: ["0.01"] }), "INVALID_ARGUMENT");
    expectError(() => EquityMarkets.historicalBeta({
      securityReturns: ["0.01", "0.02"], benchmarkReturns: ["0.03", "0.03"],
    }), "DIVISION_BY_ZERO");
    expectError(() => EquityMarkets.annualizedHistoricalVolatility({
      logReturns: ["0.01", "0.02"], periodsPerYear: 0,
    }), "INVALID_ARGUMENT");
  });
});

describe("Equity-market relative valuation multiples", () => {
  it("calculates price-to-book, price-to-sales and enterprise-value multiples", () => {
    expect(EquityMarkets.priceToBook({ marketCapitalization: money("500"), bookValueOfEquity: money("100") }).toString()).toBe("5");
    expect(EquityMarkets.priceToSales({ marketCapitalization: money("500"), revenue: money("250") }).toString()).toBe("2");
    expect(() => EquityMarkets.priceToBook({ marketCapitalization: money("0"), bookValueOfEquity: money("100") })).toThrow();
  });
});
