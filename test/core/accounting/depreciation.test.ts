import { describe, expect, it } from "vitest";
import { MajikMoney } from "@thezelijah/majik-money";
import { QuantiFiError } from "../../../src/core/errors/quanti-fi-error.js";
import { Accounting } from "../../../src/core/accounting/accounting.js";

function money(amount: string, currency = "USD"): MajikMoney {
  return MajikMoney.fromMajor(amount, currency);
}

function expectError(callback: () => unknown, code: string): void {
  let thrown: unknown;
  try { callback(); } catch (error) { thrown = error; }
  expect(thrown).toBeInstanceOf(QuantiFiError);
  expect((thrown as QuantiFiError).code).toBe(code);
}

describe("Accounting depreciation and intangible amortization", () => {
  it("calculates straight-line depreciation from depreciable amount", () => {
    expect(Accounting.straightLineDepreciation({
      cost: money("1000"), residualValue: money("100"), usefulLife: "3",
    }).toMajorDecimal().toString()).toBe("300");
  });

  it("calculates declining and double-declining depreciation with a residual floor", () => {
    expect(Accounting.decliningBalanceDepreciation({
      openingCarryingAmount: money("1000"), residualValue: money("100"), depreciationRate: "0.2",
    }).toMajorDecimal().toString()).toBe("200");
    expect(Accounting.doubleDecliningBalanceDepreciation({
      openingCarryingAmount: money("1000"), residualValue: money("100"), usefulLife: "5",
    }).toMajorDecimal().toString()).toBe("400");
    expect(Accounting.decliningBalanceDepreciation({
      openingCarryingAmount: money("150"), residualValue: money("100"), depreciationRate: "0.9",
    }).toMajorDecimal().toString()).toBe("50");
  });

  it("calculates sum-of-years-digits and units-of-production depreciation", () => {
    expect(Accounting.sumOfYearsDigitsDepreciation({
      cost: money("1000"), residualValue: money("100"), usefulLife: 5, period: 1,
    }).toMajorDecimal().toString()).toBe("300");
    expect(Accounting.unitsOfProductionDepreciation({
      cost: money("1000"), residualValue: money("100"), unitsThisPeriod: "500", estimatedTotalUnits: "3000",
    }).toMajorDecimal().toString()).toBe("150");
  });

  it("amortizes finite-life intangibles and leaves indefinite-life intangibles unamortized", () => {
    expect(Accounting.intangibleAmortization({
      cost: money("600"), residualValue: money("0"), usefulLife: "3",
    }).toMajorDecimal().toString()).toBe("200");
    expect(Accounting.intangibleAmortization({
      cost: money("600"), residualValue: money("0"), usefulLife: null,
    }).toMajorDecimal().toString()).toBe("0");
  });

  it("rejects inconsistent salvage values and invalid useful lives", () => {
    expectError(() => Accounting.straightLineDepreciation({
      cost: money("100"), residualValue: money("120"), usefulLife: "5",
    }), "INVALID_ARGUMENT");
    expectError(() => Accounting.sumOfYearsDigitsDepreciation({
      cost: money("100"), residualValue: money("0"), usefulLife: 5, period: 6,
    }), "INVALID_PERIOD");
  });
});
