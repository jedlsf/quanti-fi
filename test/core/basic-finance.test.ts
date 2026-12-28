import { describe, expect, it } from "vitest";
import { MajikMoney } from "@thezelijah/majik-money";
import { QuantiFiError } from "../../src/core/errors/quanti-fi-error.js";
import { BasicFinance } from "../../src/core/basic-finance/basic-finance.js";

function money(amount: string, currency = "USD"): MajikMoney {
  return MajikMoney.fromMajor(amount, currency);
}

function expectError(callback: () => unknown, code: string): void {
  let thrown: unknown;
  try {
    callback();
  } catch (error) {
    thrown = error;
  }
  expect(thrown).toBeInstanceOf(QuantiFiError);
  expect((thrown as QuantiFiError).code).toBe(code);
}

describe("BasicFinance percentages and ratios", () => {
  it("calculates percentage amounts using decimal-fraction rates", () => {
    expect(BasicFinance.percentageOf(money("500"), "0.2").toMajorDecimal().toString()).toBe("100");
  });

  it("calculates percentage change and rejects a zero starting value", () => {
    expect(BasicFinance.percentageChange("80", "100").toFixed(8)).toBe("0.25000000");
    expectError(() => BasicFinance.percentageChange("0", "100"), "DIVISION_BY_ZERO");
  });

  it("calculates ratios and rejects zero denominators", () => {
    expect(BasicFinance.ratio("15", "6").toString()).toBe("2.5");
    expectError(() => BasicFinance.ratio("1", "0"), "DIVISION_BY_ZERO");
  });

  it("calculates margin only across matching currencies", () => {
    expect(BasicFinance.margin(money("30"), money("120")).toString()).toBe("0.25");
    expectError(() => BasicFinance.margin(money("30", "USD"), money("120", "EUR")), "CURRENCY_MISMATCH");
    expectError(() => BasicFinance.margin(money("30"), money("0")), "DIVISION_BY_ZERO");
  });
});

describe("BasicFinance growth", () => {
  it("calculates absolute and relative growth", () => {
    expect(BasicFinance.absoluteGrowth(money("100"), money("125")).toMajorDecimal().toString()).toBe("25");
    expect(BasicFinance.relativeGrowth(money("100"), money("125")).toString()).toBe("0.25");
    expectError(() => BasicFinance.relativeGrowth(money("0"), money("125")), "DIVISION_BY_ZERO");
    expectError(() => BasicFinance.absoluteGrowth(money("100", "USD"), money("125", "EUR")), "CURRENCY_MISMATCH");
  });

  it("distinguishes simple growth from compound growth", () => {
    expect(BasicFinance.simpleGrowth(money("100"), "0.05", "3").toMajorDecimal().toString()).toBe("115");
    expect(BasicFinance.compoundGrowth(money("100"), "0.05", "3").toMajorDecimal().toString()).toBe("115.7625");
  });

  it("calculates CAGR from positive endpoints and a positive elapsed period", () => {
    expect(BasicFinance.cagr("100", "121", "2").toFixed(8)).toBe("0.10000000");
    expectError(() => BasicFinance.cagr("0", "121", "2"), "INVALID_ARGUMENT");
    expectError(() => BasicFinance.cagr("100", "-121", "2"), "INVALID_ARGUMENT");
    expectError(() => BasicFinance.cagr("100", "121", "0"), "INVALID_ARGUMENT");
  });
});

describe("BasicFinance rate and inflation utilities", () => {
  it("calculates discount factors and rejects rates at or below -100%", () => {
    expect(BasicFinance.discountFactor("0.1", "2").toFixed(10)).toBe("0.8264462809");
    expect(BasicFinance.discountFactor("0.1", "0").toString()).toBe("1");
    expectError(() => BasicFinance.discountFactor("-1", "2"), "INVALID_ARGUMENT");
  });

  it("adjusts nominal values using an explicit inflation rate or price index", () => {
    expect(BasicFinance.inflationAdjustedValue(money("121"), "0.1", "2").toMajorDecimal().toString()).toBe("100");
    expect(BasicFinance.inflationAdjustedByIndex(money("120"), "100", "120").toMajorDecimal().toString()).toBe("100");
    expectError(() => BasicFinance.inflationAdjustedValue(money("100"), "-1", "1"), "INVALID_ARGUMENT");
    expectError(() => BasicFinance.inflationAdjustedByIndex(money("100"), "0", "120"), "INVALID_ARGUMENT");
  });

  it("uses exact Fisher real and nominal rate relationships", () => {
    expect(BasicFinance.realRate("0.12", "0.04").toFixed(10)).toBe("0.0769230769");
    expect(BasicFinance.nominalRate("0.076923076923076923076923076923", "0.04").toFixed(8)).toBe("0.12000000");
    expectError(() => BasicFinance.realRate("0.1", "-1"), "INVALID_ARGUMENT");
  });

  it("exposes the canonical shared rate conversions", () => {
    expect(BasicFinance.nominalToEffectiveAnnual("0.12", 12).toFixed(8)).toBe("0.12682503");
    const effective = BasicFinance.periodicToEffectiveAnnual("0.01", 12);
    expect(BasicFinance.effectiveAnnualToPeriodic(effective, 12).toFixed(10)).toBe("0.0100000000");
    expect(BasicFinance.effectiveToNominalAnnual("0.12", 12).toFixed(10)).toBe("0.1138655154");
    expect(BasicFinance.continuousToEffectiveAnnual("0.12").exp().minus(1).toFixed(8)).toBe("0.12749685");
    expect(BasicFinance.effectiveAnnualToContinuous("0.12").exp().minus(1).toFixed(8)).toBe("0.12000000");
  });
});
