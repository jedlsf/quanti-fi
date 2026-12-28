import { describe, expect, it } from "vitest";
import { MajikMoney } from "@thezelijah/majik-money";
import { QuantiFiError } from "../../../src/core/errors/quanti-fi-error.js";
import { Derivatives } from "../../../src/core/derivatives/index.js";

const money = (amount: string, currency = "USD"): MajikMoney => MajikMoney.fromMajor(amount, currency);
function expectError(run: () => unknown, code: string): void {
  let error: unknown;
  try { run(); } catch (caught) { error = caught; }
  expect(error).toBeInstanceOf(QuantiFiError);
  expect((error as QuantiFiError).code).toBe(code);
}
const callInput = {
  optionType: "call" as const,
  spotPrice: money("100"), strikePrice: money("100"),
  riskFreeRate: "0.05", dividendYield: "0",
  volatility: "0.2", timeToMaturityYears: "1",
};

describe("Derivative linear contracts and option components", () => {
  it("prices a forward/futures contract using continuous carry", () => {
    expect(Derivatives.forwardPrice({
      spotPrice: money("100"), riskFreeRate: "0.05", timeToMaturityYears: "0.5",
      continuousYield: "0",
    }).toMajorDecimal().toNumber()).toBeCloseTo(102.53, 2);
    expect(Derivatives.futuresPrice({
      spotPrice: money("100"), riskFreeRate: "0.05", timeToMaturityYears: "0.5",
      continuousYield: "0",
    }).toMajorDecimal().toNumber()).toBeCloseTo(102.53, 2);
  });

  it("prices a forward with explicit known discrete distributions", () => {
    const value = Derivatives.forwardPrice({
      spotPrice: money("100"), riskFreeRate: "0.05", timeToMaturityYears: "0.5",
      discreteCashDistributions: [{ timeYears: "0.25", amount: money("5") }],
    });
    expect(value.toMajorDecimal().toNumber()).toBeCloseTo((100 - 5 * Math.exp(-0.05 * 0.25)) * Math.exp(0.05 * 0.5), 2);
  });

  it("calculates long and short settlement payoffs with explicit quantity", () => {
    expect(Derivatives.linearContractPayoff({
      position: "long", spotAtMaturity: money("110"), deliveryPrice: money("100"), quantity: "10",
    }).toMajorDecimal().toNumber()).toBe(100);
    expect(Derivatives.linearContractPayoff({
      position: "short", spotAtMaturity: money("110"), deliveryPrice: money("100"), quantity: "10",
    }).toMajorDecimal().toNumber()).toBe(-100);
  });

  it("separates option intrinsic and time value from the quoted premium", () => {
    const result = Derivatives.optionValueComponents({
      optionType: "call", spotPrice: money("110"), strikePrice: money("100"), marketOptionPrice: money("15"),
    });
    expect(result.intrinsicValue.toMajorDecimal().toNumber()).toBe(10);
    expect(result.timeValue.toMajorDecimal().toNumber()).toBe(5);

    // An out-of-the-money put has zero intrinsic value; a premium above zero is valid.
    const outOfTheMoneyPut = Derivatives.optionValueComponents({
      optionType: "put", spotPrice: money("110"), strikePrice: money("100"), marketOptionPrice: money("2"),
    });
    expect(outOfTheMoneyPut.intrinsicValue.toMajorDecimal().toNumber()).toBe(0);
    expect(outOfTheMoneyPut.timeValue.toMajorDecimal().toNumber()).toBe(2);

    // An in-the-money put with intrinsic value 10 cannot trade below that value.
    expectError(() => Derivatives.optionValueComponents({
      optionType: "put", spotPrice: money("90"), strikePrice: money("100"), marketOptionPrice: money("2"),
    }), "INVALID_ARGUMENT");
  });

  it("rejects conflicting distribution assumptions and mixed currencies", () => {
    expectError(() => Derivatives.forwardPrice({
      spotPrice: money("100"), riskFreeRate: "0.05", timeToMaturityYears: "1",
      continuousYield: "0.02", discreteCashDistributions: [{ timeYears: "0.5", amount: money("1") }],
    }), "INVALID_ARGUMENT");
    expectError(() => Derivatives.linearContractPayoff({
      position: "long", spotAtMaturity: money("100", "USD"), deliveryPrice: money("90", "EUR"),
    }), "CURRENCY_MISMATCH");
  });
});

describe("Black-Scholes-Merton and option risk", () => {
  it("prices a European call and put within the shared normal-CDF approximation tolerance", () => {
    const call = Derivatives.blackScholesMerton(callInput);
    expect(call.optionPrice.toMajorDecimal().toNumber()).toBeCloseTo(10.45, 2);
    expect(call.d1.toNumber()).toBeCloseTo(0.35, 8);
    expect(call.d2.toNumber()).toBeCloseTo(0.15, 8);
    const put = Derivatives.blackScholesMerton({ ...callInput, optionType: "put" });
    expect(put.optionPrice.toMajorDecimal().toNumber()).toBeCloseTo(5.57, 2);
  });

  it("calculates analytic Greeks with documented scaling and theta convention", () => {
    const result = Derivatives.blackScholesMertonGreeks(callInput);
    expect(result.delta.toNumber()).toBeCloseTo(0.6368, 3);
    expect(result.gamma.toNumber()).toBeCloseTo(0.01876, 4);
    expect(result.vegaPerVolatilityUnit.toMajorDecimal().toNumber()).toBeCloseTo(37.52, 1);
    expect(result.rhoPerRateUnit.toMajorDecimal().toNumber()).toBeCloseTo(53.23, 1);
    expect(result.thetaPerYear.toMajorDecimal().toNumber()).toBeCloseTo(-6.41, 1);
  });

  it("checks put-call parity and solves the market premium's implied volatility", () => {
    const call = Derivatives.blackScholesMerton(callInput).optionPrice;
    const put = Derivatives.blackScholesMerton({ ...callInput, optionType: "put" }).optionPrice;
    expect(Math.abs(Derivatives.putCallParityResidual({
      callPrice: call, putPrice: put, spotPrice: money("100"), strikePrice: money("100"),
      riskFreeRate: "0.05", dividendYield: "0", timeToMaturityYears: "1",
    }).toMajorDecimal().toNumber())).toBeLessThan(0.02);
    const iv = Derivatives.impliedVolatility({
      optionType: "call", spotPrice: money("100"), strikePrice: money("100"),
      riskFreeRate: "0.05", dividendYield: "0", timeToMaturityYears: "1",
      marketOptionPrice: call,
    });
    expect(iv.converged).toBe(true);
    expect(iv.impliedVolatility.toNumber()).toBeCloseTo(0.2, 3);
    expect(Math.abs(iv.residualUnrounded.toNumber())).toBeLessThan(0.01);
  });

  it("rejects impossible option bounds, invalid time, volatility, and currencies", () => {
    expectError(() => Derivatives.blackScholesMerton({ ...callInput, volatility: "0" }), "INVALID_ARGUMENT");
    expectError(() => Derivatives.blackScholesMerton({ ...callInput, timeToMaturityYears: "0" }), "INVALID_ARGUMENT");
    expectError(() => Derivatives.blackScholesMerton({ ...callInput, strikePrice: money("100", "EUR") }), "CURRENCY_MISMATCH");
    expectError(() => Derivatives.impliedVolatility({
      optionType: "call", spotPrice: money("100"), strikePrice: money("100"),
      riskFreeRate: "0.05", dividendYield: "0", timeToMaturityYears: "1",
      marketOptionPrice: money("101"),
    }), "INVALID_ARGUMENT");
  });
});

describe("Binomial options and swap valuation", () => {
  it("estimates seeded European option prices reproducibly with Monte Carlo standard error", () => {
    const input = {
      ...callInput,
      paths: 20_000,
      seed: 42_424_242,
      antitheticVariates: true,
    };
    const first = Derivatives.monteCarloOptionPrice(input);
    const second = Derivatives.monteCarloOptionPrice(input);
    const analytic = Derivatives.blackScholesMerton(callInput).optionPrice.toMajorDecimal().toNumber();
    const simulated = first.optionPrice.toMajorDecimal().toNumber();
    expect(simulated).toBe(second.optionPrice.toMajorDecimal().toNumber());
    expect(first.standardError.toMajorDecimal().toNumber()).toBe(second.standardError.toMajorDecimal().toNumber());
    expect(first.paths).toBe(20_000);
    expect(first.antitheticVariates).toBe(true);
    expect(Math.abs(simulated - analytic)).toBeLessThan(first.standardErrorUnrounded.toNumber() * 4 + 0.05);
    expect(first.standardErrorUnrounded.toNumber()).toBeGreaterThan(0);
  });

  it("validates Monte Carlo seed, path count, and antithetic pairing", () => {
    expectError(() => Derivatives.monteCarloOptionPrice({
      ...callInput, paths: 100, seed: 0,
    }), "INVALID_ARGUMENT");
    expectError(() => Derivatives.monteCarloOptionPrice({
      ...callInput, paths: 101, seed: 1, antitheticVariates: true,
    }), "INVALID_ARGUMENT");
    expectError(() => Derivatives.monteCarloOptionPrice({
      ...callInput, paths: 99, seed: 1, antitheticVariates: false,
    }), "INVALID_ARGUMENT");
  });

  it("prices European and American options by a bounded CRR tree", () => {
    const european = Derivatives.binomialOptionPrice({
      ...callInput, steps: 100, exerciseStyle: "european",
    });
    expect(european.optionPrice.toMajorDecimal().toNumber()).toBeCloseTo(10.45, 1);
    const americanPut = Derivatives.binomialOptionPrice({
      ...callInput, optionType: "put", steps: 50, exerciseStyle: "american",
    });
    const europeanPut = Derivatives.binomialOptionPrice({
      ...callInput, optionType: "put", steps: 50, exerciseStyle: "european",
    });
    expect(americanPut.optionPrice.toMajorDecimal().toNumber()).toBeGreaterThanOrEqual(europeanPut.optionPrice.toMajorDecimal().toNumber());
  });

  it("values fixed and floating swap legs, then solves the par fixed rate", () => {
    const periods = [
      { notional: money("1000000"), accrualFraction: "0.5", discountFactor: "0.95", forwardRate: "0.04" },
      { notional: money("1000000"), accrualFraction: "0.5", discountFactor: "0.9", forwardRate: "0.06" },
    ];
    const fixed = Derivatives.fixedSwapLeg({ periods, fixedRate: "0.05" });
    const floating = Derivatives.floatingSwapLeg({ periods, spread: "0.001" });
    expect(fixed.presentValue.toMajorDecimal().toNumber()).toBe(46250);
    expect(floating.presentValue.toMajorDecimal().toNumber()).toBe(46925);
    const par = Derivatives.parSwapRate({ periods, floatingLegPresentValue: floating.presentValue });
    expect(par.toNumber()).toBeCloseTo(46925 / 925000, 10);
  });

  it("rejects nonpositive swap accrual/discount data and missing floating fixings", () => {
    expectError(() => Derivatives.fixedSwapLeg({
      periods: [{ notional: money("1000"), accrualFraction: "0", discountFactor: "0.9" }],
      fixedRate: "0.05",
    }), "INVALID_ARGUMENT");
    expectError(() => Derivatives.floatingSwapLeg({
      periods: [{ notional: money("1000"), accrualFraction: "0.5", discountFactor: "0.9" }],
    }), "INVALID_ARGUMENT");
  });
});
