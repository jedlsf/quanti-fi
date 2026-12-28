import { describe, expect, it } from "vitest";
import { MajikMoney } from "@thezelijah/majik-money";
import { QuantiFiError } from "../../../src/core/errors/quanti-fi-error.js";
import { TaxContext, TaxProfile } from "../../../src/core/tax/index.js";
import { Valuation } from "../../../src/core/valuation/index.js";

function money(amount: string, currency = "USD"): MajikMoney {
  return MajikMoney.fromMajor(amount, currency);
}

function taxApplication() {
  const profile = TaxProfile.create({
    id: "valuation-tax",
    name: "Explicit valuation tax profile",
    rules: [{
      id: "operating-tax",
      version: "1",
      calculation: { kind: "percentage", rate: "0.25" },
    }],
  });
  return { context: TaxContext.create({ profile }), ruleId: "operating-tax" };
}

function expectError(callback: () => unknown, code: string): void {
  let thrown: unknown;
  try { callback(); } catch (error) { thrown = error; }
  expect(thrown).toBeInstanceOf(QuantiFiError);
  expect((thrown as QuantiFiError).code).toBe(code);
}

describe("Valuation operating profit and free cash flow", () => {
  it("calculates NOPAT with an explicit TaxApplication and returns tax metadata", () => {
    const result = Valuation.netOperatingProfitAfterTax({
      ebit: money("100"),
      taxApplication: taxApplication(),
    });
    expect(result.nopat.toMajorDecimal().toNumber()).toBe(75);
    expect(result.taxCalculation.taxAmount.toMajorDecimal().toNumber()).toBe(25);
    expect(result.taxCalculation.ruleId).toBe("operating-tax");
  });

  it("calculates FCFF from NOPAT, D&A, capex, and signed working-capital change", () => {
    const result = Valuation.freeCashFlowToFirm({
      ebit: money("100"),
      taxApplication: taxApplication(),
      depreciationAndAmortization: money("10"),
      capitalExpenditures: money("20"),
      changeInNetWorkingCapital: money("5"),
    });
    expect(result.nopat.toMajorDecimal().toNumber()).toBe(75);
    expect(result.freeCashFlowToFirm.toMajorDecimal().toNumber()).toBe(60);
  });

  it("calculates FCFE without applying tax a second time", () => {
    const result = Valuation.freeCashFlowToEquity({
      netIncome: money("50"),
      depreciationAndAmortization: money("10"),
      capitalExpenditures: money("20"),
      changeInNetWorkingCapital: money("5"),
      netBorrowing: money("15"),
    });
    expect(result.toMajorDecimal().toNumber()).toBe(50);
  });

  it("rejects negative taxable EBIT and mixed currency FCFF inputs", () => {
    expectError(() => Valuation.netOperatingProfitAfterTax({
      ebit: money("-10"), taxApplication: taxApplication(),
    }), "INVALID_ARGUMENT");
    expectError(() => Valuation.freeCashFlowToFirm({
      ebit: money("100", "USD"),
      taxApplication: taxApplication(),
      depreciationAndAmortization: money("10", "USD"),
      capitalExpenditures: money("20", "EUR"),
      changeInNetWorkingCapital: money("5", "USD"),
    }), "CURRENCY_MISMATCH");
  });
});

describe("Valuation terminal value and discounted cash flow", () => {
  it("calculates Gordon-growth and exit-multiple terminal values", () => {
    expect(Valuation.gordonGrowthTerminalValue({
      nextPeriodCashFlow: money("110"),
      discountRatePerPeriod: "0.1",
      perpetualGrowthRatePerPeriod: "0.02",
    }).toMajorDecimal().toNumber()).toBeCloseTo(1375, 2);
    expect(Valuation.exitMultipleTerminalValue({
      terminalPeriodMetric: money("100"),
      exitMultiple: "8",
      metricBasis: "ebitda",
    }).toMajorDecimal().toNumber()).toBe(800);
    expectError(() => Valuation.gordonGrowthTerminalValue({
      nextPeriodCashFlow: money("110"),
      discountRatePerPeriod: "0.05",
      perpetualGrowthRatePerPeriod: "0.05",
    }), "INVALID_ARGUMENT");
  });

  it("values FCFF at explicit WACC to produce enterprise value", () => {
    const result = Valuation.discountedCashFlowToFirm({
      forecastCashFlows: [money("100"), money("110")],
      terminalValue: money("1210"),
      waccPerPeriod: "0.1",
    });
    expect(result.presentValueOfForecastCashFlows.toMajorDecimal().toNumber()).toBeCloseTo(181.82, 2);
    expect(result.presentValueOfTerminalValue.toMajorDecimal().toNumber()).toBe(1000);
    expect(result.enterpriseValue.toMajorDecimal().toNumber()).toBeCloseTo(1181.82, 2);
  });

  it("values FCFE at explicit cost of equity to produce equity value", () => {
    const result = Valuation.discountedCashFlowToEquity({
      forecastCashFlows: [money("80"), money("88")],
      terminalValue: money("880"),
      costOfEquityPerPeriod: "0.1",
    });
    expect(result.presentValueOfForecastCashFlows.toMajorDecimal().toNumber()).toBeCloseTo(145.45, 2);
    expect(result.presentValueOfTerminalValue.toMajorDecimal().toNumber()).toBeCloseTo(727.27, 2);
    expect(result.equityValue.toMajorDecimal().toNumber()).toBeCloseTo(872.73, 2);
  });

  it("calculates a DCF sensitivity grid without rounding terminal values before discounting", () => {
    const result = Valuation.discountedCashFlowSensitivity({
      forecastCashFlows: [money("100"), money("110.11")],
      basis: "fcff",
      discountRatesPerPeriod: ["0.117", "0.12"],
      perpetualGrowthRatesPerPeriod: ["0.023", "0.03"],
    });
    expect(result.points).toHaveLength(4);
    expect(result.points[0].terminalValue.toMajorDecimal().toNumber()).toBeCloseTo(1198.32, 2);
    // Discounting the unrounded Decimal terminal value rounds this PV to 960.44.
    // Rounding terminal value to cents before discounting would instead produce 960.43.
    expect(result.points[0].presentValueOfTerminalValue.toMajorDecimal().toNumber()).toBe(960.44);
    expect(result.points[0].value.toMajorDecimal().toNumber()).toBeGreaterThan(0);
  });

  it("rejects invalid DCF inputs and forecast currency mismatches", () => {
    expectError(() => Valuation.discountedCashFlowToFirm({
      forecastCashFlows: [money("100", "USD"), money("110", "EUR")],
      terminalValue: money("1210", "USD"),
      waccPerPeriod: "0.1",
    }), "CURRENCY_MISMATCH");
    expectError(() => Valuation.discountedCashFlowToEquity({
      forecastCashFlows: [money("100")],
      terminalValue: money("121"),
      costOfEquityPerPeriod: "-1",
    }), "INVALID_ARGUMENT");
    expectError(() => Valuation.discountedCashFlowSensitivity({
      forecastCashFlows: [money("100")],
      basis: "fcff",
      discountRatesPerPeriod: ["0.1"],
      perpetualGrowthRatesPerPeriod: ["0.1"],
    }), "INVALID_ARGUMENT");
  });
});

describe("Valuation per-share and comparable-company arithmetic", () => {
  it("calculates DDM, implied enterprise multiples, and enterprise-to-equity bridge", () => {
    const ddm = Valuation.dividendDiscountModel({
      forecastDividendsPerShare: [money("1"), money("1.1")],
      costOfEquityPerPeriod: "0.1",
      terminalShareValue: money("11.1"),
    });
    expect(ddm.presentValueOfForecastDividends.toMajorDecimal().toNumber()).toBeCloseTo(1.82, 2);
    expect(ddm.presentValueOfTerminalShareValue.toMajorDecimal().toNumber()).toBeCloseTo(9.17, 2);
    expect(ddm.intrinsicValuePerShare.toMajorDecimal().toNumber()).toBeCloseTo(10.99, 2);

    expect(Valuation.impliedEnterpriseValueFromMultiple({
      targetMetric: money("100"), selectedMultiple: "10", metricBasis: "ebitda",
    }).toMajorDecimal().toNumber()).toBe(1000);
    expect(Valuation.enterpriseToEquityValue({
      enterpriseValue: money("1000"),
      cashAndCashEquivalents: money("50"),
      nonOperatingAssets: money("20"),
      debt: money("300"),
      otherSeniorClaims: money("70"),
    }).toMajorDecimal().toNumber()).toBe(700);
    expect(Valuation.enterpriseToEquityValue({
      enterpriseValue: money("-10"),
      cashAndCashEquivalents: money("100"),
      nonOperatingAssets: money("0"),
      debt: money("0"),
      otherSeniorClaims: money("0"),
    }).toMajorDecimal().toNumber()).toBe(90);
  });

  it("calculates per-share value using an explicit basic or diluted share basis", () => {
    const result = Valuation.impliedValuePerShare({
      equityValue: money("700"),
      sharesOutstanding: "100",
      shareCountBasis: "diluted",
    });
    expect(result.valuePerShare.toMajorDecimal().toNumber()).toBe(7);
    expect(result.shareCountBasis).toBe("diluted");
  });

  it("rejects inconsistent dividend currencies and invalid share counts", () => {
    expectError(() => Valuation.dividendDiscountModel({
      forecastDividendsPerShare: [money("1", "USD"), money("1.1", "EUR")],
      costOfEquityPerPeriod: "0.1",
    }), "CURRENCY_MISMATCH");
    expectError(() => Valuation.impliedValuePerShare({
      equityValue: money("700"), sharesOutstanding: "0", shareCountBasis: "basic",
    }), "INVALID_ARGUMENT");
  });
});


describe("Valuation enterprise trading multiples", () => {
  it("calculates EV/EBITDA and EV/revenue with positive denominators", () => {
    expect(Valuation.enterpriseValueToEbitda({ enterpriseValue: money("600"), ebitda: money("50") }).toString()).toBe("12");
    expect(Valuation.enterpriseValueToRevenue({ enterpriseValue: money("600"), revenue: money("250") }).toString()).toBe("2.4");
  });
});
