import type { MajikMoney } from "@thezelijah/majik-money";
import { QuantiFiDecimal, type QuantiFiDecimalInstance } from "../numeric/decimal-context.js";
import { toDecimal, type DecimalInput } from "../numeric/decimal-input.js";
import { decimalToMoney, moneyToDecimal } from "../numeric/money-adapter.js";
import { assertSameCurrency, assertMoney } from "../validation/currency.js";
import { assertPositive } from "../validation/numeric.js";
import { assertNonNegativeMoney } from "../financial/money-calculations.js";
import { QuantiFiError } from "../errors/quanti-fi-error.js";
import { Tax } from "../tax/tax.js";
import type { NetOperatingProfitAfterTaxInput, NetOperatingProfitAfterTaxResult } from "./types.js";
import type {
  EnterpriseValueToEbitdaInput, EnterpriseValueToRevenueInput,
  DiscountedCashFlowSensitivityInput, DiscountedCashFlowSensitivityPoint,
  DiscountedCashFlowSensitivityResult, DiscountedCashFlowToEquityInput,
  DiscountedCashFlowToEquityResult, DiscountedCashFlowToFirmInput,
  DiscountedCashFlowToFirmResult, DividendDiscountModelInput,
  DividendDiscountModelResult, EnterpriseToEquityValueInput,
  ExitMultipleTerminalValueInput, FreeCashFlowToEquityInput,
  FreeCashFlowToFirmInput, FreeCashFlowToFirmResult,
  GordonGrowthTerminalValueInput, ImpliedEnterpriseValueInput,
  ImpliedValuePerShareInput, ImpliedValuePerShareResult,
} from "./types.js";

/** Validates a per-period discount rate with a positive accumulation factor. */
function discountRate(value: DecimalInput, field: string): QuantiFiDecimalInstance {
  const rate = toDecimal(value);
  if (rate.lte(-1)) throw new QuantiFiError("INVALID_ARGUMENT", field + " must be greater than -1.", { field });
  return rate;
}

/** Discounts period-one-through-n cash flows and a period-n terminal amount without intermediate currency rounding. */
function discountedAmounts(
  forecastCashFlows: readonly MajikMoney[],
  terminalValue: QuantiFiDecimalInstance,
  rate: QuantiFiDecimalInstance,
): { readonly forecast: QuantiFiDecimalInstance; readonly terminal: QuantiFiDecimalInstance } {
  const accumulation = new QuantiFiDecimal(1).add(rate);
  const forecast = forecastCashFlows.reduce((total, cashFlow, index) => {
    return total.add(moneyToDecimal(cashFlow).div(accumulation.pow(index + 1)));
  }, new QuantiFiDecimal(0));
  const terminal = terminalValue.div(accumulation.pow(forecastCashFlows.length));
  return Object.freeze({ forecast, terminal });
}

/** Validates same-currency DCF components and returns their common currency. */
function dcfCurrency(forecastCashFlows: readonly MajikMoney[], terminalValue: MajikMoney): string {
  if (!Array.isArray(forecastCashFlows) || forecastCashFlows.length === 0) {
    throw new QuantiFiError("EMPTY_COLLECTION", "forecastCashFlows must contain at least one period.");
  }
  return assertSameCurrency([...forecastCashFlows, terminalValue]);
}

/** Validates a terminal or comparable-company metric label. */
function assertMetricBasis(value: string, field: string): void {
  if (value !== "revenue" && value !== "ebit" && value !== "ebitda" && value !== "other") {
    throw new QuantiFiError("INVALID_ARGUMENT", field + " must be revenue, ebit, ebitda, or other.", { field });
  }
}

/** Resolves NOPAT from EBIT and one explicit caller-selected tax rule. */
function calculateNopat(input: NetOperatingProfitAfterTaxInput): NetOperatingProfitAfterTaxResult {
  assertNonNegativeMoney(input.ebit, "ebit");
  const taxCalculation = Tax.calculate({ taxableBase: input.ebit, application: input.taxApplication });
  const nopat = moneyToDecimal(input.ebit).minus(moneyToDecimal(taxCalculation.taxAmount));
  return Object.freeze({
    ebit: input.ebit,
    taxCalculation,
    nopat: decimalToMoney(nopat, input.ebit.currency.code),
  });
}

/** Enterprise/equity valuation, free cash flow, terminal value, and comparable-multiple arithmetic. */
export class Valuation {
  /**
   * Calculates NOPAT as EBIT less tax calculated from an explicit TaxApplication.
   * Formula ID: VAL.NOPAT.TAX_APPLICATION. Sources: S07, S15.
   * @param input Non-negative EBIT and one selected caller-owned tax application.
   * @returns NOPAT and the exact tax calculation/rule metadata used.
   * @remarks Negative EBIT tax benefits are not inferred; the initial Tax engine rejects negative taxable bases.
   */
  public static netOperatingProfitAfterTax(input: NetOperatingProfitAfterTaxInput): NetOperatingProfitAfterTaxResult {
    return calculateNopat(input);
  }

  /**
   * Calculates FCFF = NOPAT + D&A − CapEx − increase in NWC.
   * Formula ID: VAL.FCFF.OPERATING. Sources: S15, S07.
   * @param input EBIT, explicit TaxApplication, D&A, CapEx, and signed change in net working capital.
   * @returns FCFF, NOPAT, and tax-rule calculation metadata.
   * @remarks All amounts share one currency. Positive change in NWC is a cash use; negative change is a release.
   */
  public static freeCashFlowToFirm(input: FreeCashFlowToFirmInput): FreeCashFlowToFirmResult {
    assertSameCurrency([
      input.ebit, input.depreciationAndAmortization, input.capitalExpenditures,
      input.changeInNetWorkingCapital,
    ]);
    const nopat = calculateNopat(input);
    const depreciation = assertNonNegativeMoney(input.depreciationAndAmortization, "depreciationAndAmortization");
    const capex = assertNonNegativeMoney(input.capitalExpenditures, "capitalExpenditures");
    const changeNwc = moneyToDecimal(input.changeInNetWorkingCapital);
    const cashFlow = moneyToDecimal(nopat.nopat).add(depreciation).minus(capex).minus(changeNwc);
    return Object.freeze({
      ...nopat,
      freeCashFlowToFirm: decimalToMoney(cashFlow, input.ebit.currency.code),
    });
  }

  /**
   * Calculates FCFE = net income + D&A − CapEx − increase in NWC + net borrowing.
   * Formula ID: VAL.FCFE.EQUITY. Sources: S15, S07.
   * @param input After-tax net income, D&A, CapEx, signed change in NWC, and signed net borrowing.
   * @returns Currency-rounded free cash flow to equity.
   * @remarks Net income is assumed already after interest and tax; no second tax calculation is applied.
   */
  public static freeCashFlowToEquity(input: FreeCashFlowToEquityInput): MajikMoney {
    assertSameCurrency([
      input.netIncome, input.depreciationAndAmortization, input.capitalExpenditures,
      input.changeInNetWorkingCapital, input.netBorrowing,
    ]);
    const depreciation = assertNonNegativeMoney(input.depreciationAndAmortization, "depreciationAndAmortization");
    const capex = assertNonNegativeMoney(input.capitalExpenditures, "capitalExpenditures");
    const cashFlow = moneyToDecimal(input.netIncome).add(depreciation).minus(capex)
      .minus(moneyToDecimal(input.changeInNetWorkingCapital))
      .add(moneyToDecimal(input.netBorrowing));
    return decimalToMoney(cashFlow, input.netIncome.currency.code);
  }

  /**
   * Calculates Gordon-growth terminal value: next-period cash flow / (discount rate − perpetual growth).
   * Formula ID: VAL.TERMINAL.GORDON_GROWTH. Source: S15.
   * @param input Explicit next-period FCFF/FCFE and aligned per-period discount/growth rates.
   * @returns Terminal value at the end of the preceding forecast period.
   * @remarks The discount rate must exceed perpetual growth; rates must use the cash-flow period basis.
   */
  public static gordonGrowthTerminalValue(input: GordonGrowthTerminalValueInput): MajikMoney {
    const rate = discountRate(input.discountRatePerPeriod, "discountRatePerPeriod");
    const growth = toDecimal(input.perpetualGrowthRatePerPeriod);
    if (growth.lte(-1)) throw new QuantiFiError("INVALID_ARGUMENT", "perpetualGrowthRatePerPeriod must be greater than -1.");
    if (!rate.gt(growth)) throw new QuantiFiError("INVALID_ARGUMENT", "discountRatePerPeriod must exceed perpetualGrowthRatePerPeriod.");
    const value = moneyToDecimal(input.nextPeriodCashFlow).div(rate.minus(growth));
    return decimalToMoney(value, input.nextPeriodCashFlow.currency.code);
  }

  /**
   * Calculates an exit-multiple terminal value from a caller-selected terminal metric.
   * Formula ID: VAL.TERMINAL.EXIT_MULTIPLE. Sources: S15, S05.
   * @param input Terminal-period metric, selected exit multiple, and metric label.
   * @returns Currency-rounded terminal value.
   * @remarks The metric and multiple are supplied by the caller; this is a relative-valuation method, not a Gordon-growth DCF.
   */
  public static exitMultipleTerminalValue(input: ExitMultipleTerminalValueInput): MajikMoney {
    assertMetricBasis(input.metricBasis, "metricBasis");
    const metric = assertNonNegativeMoney(input.terminalPeriodMetric, "terminalPeriodMetric");
    const multiple = toDecimal(input.exitMultiple);
    if (multiple.lt(0)) throw new QuantiFiError("INVALID_ARGUMENT", "exitMultiple must be zero or greater.");
    return decimalToMoney(metric.mul(multiple), input.terminalPeriodMetric.currency.code);
  }

  /**
   * Values a firm by discounting period-one-through-n FCFF and terminal value at WACC.
   * Formula ID: VAL.DCF.FCFF.WACC. Sources: S15.
   * @param input FCFF forecast, terminal value at period n, and WACC per forecast period.
   * @returns Enterprise value with separately reported present values for forecast and terminal cash flows.
   * @remarks FCFF must be discounted at WACC. Forecast array index zero is period one, not period zero.
   */
  public static discountedCashFlowToFirm(input: DiscountedCashFlowToFirmInput): DiscountedCashFlowToFirmResult {
    const rate = discountRate(input.waccPerPeriod, "waccPerPeriod");
    const currency = dcfCurrency(input.forecastCashFlows, input.terminalValue);
    const amounts = discountedAmounts(input.forecastCashFlows, moneyToDecimal(input.terminalValue), rate);
    return Object.freeze({
      presentValueOfForecastCashFlows: decimalToMoney(amounts.forecast, currency),
      presentValueOfTerminalValue: decimalToMoney(amounts.terminal, currency),
      enterpriseValue: decimalToMoney(amounts.forecast.add(amounts.terminal), currency),
    });
  }

  /**
   * Values equity by discounting period-one-through-n FCFE and terminal equity value at cost of equity.
   * Formula ID: VAL.DCF.FCFE.COST_OF_EQUITY. Sources: S15.
   * @param input FCFE forecast, terminal equity value at period n, and cost of equity per period.
   * @returns Equity value with separately reported present values for forecast and terminal cash flows.
   * @remarks FCFE must be discounted at cost of equity; it must not be discounted at WACC.
   */
  public static discountedCashFlowToEquity(input: DiscountedCashFlowToEquityInput): DiscountedCashFlowToEquityResult {
    const rate = discountRate(input.costOfEquityPerPeriod, "costOfEquityPerPeriod");
    const currency = dcfCurrency(input.forecastCashFlows, input.terminalValue);
    const amounts = discountedAmounts(input.forecastCashFlows, moneyToDecimal(input.terminalValue), rate);
    return Object.freeze({
      presentValueOfForecastCashFlows: decimalToMoney(amounts.forecast, currency),
      presentValueOfTerminalValue: decimalToMoney(amounts.terminal, currency),
      equityValue: decimalToMoney(amounts.forecast.add(amounts.terminal), currency),
    });
  }

  /**
   * Calculates a multi-period dividend discount model with optional terminal share value.
   * Formula ID: VAL.DDM.MULTI_PERIOD. Sources: S15.
   * @param input Forecast dividends per share and cost of equity per dividend period.
   * @returns Intrinsic value per share with discounted dividends and terminal value shown separately.
   * @remarks Dividend forecasts, payout policy, and terminal value are caller-selected; no dividend growth is inferred.
   */
  public static dividendDiscountModel(input: DividendDiscountModelInput): DividendDiscountModelResult {
    if (!Array.isArray(input.forecastDividendsPerShare) || input.forecastDividendsPerShare.length === 0) {
      throw new QuantiFiError("EMPTY_COLLECTION", "forecastDividendsPerShare must contain at least one period.");
    }
    const all = input.terminalShareValue === undefined
      ? [...input.forecastDividendsPerShare]
      : [...input.forecastDividendsPerShare, input.terminalShareValue];
    const currency = assertSameCurrency(all);
    input.forecastDividendsPerShare.forEach((dividend, index) => assertNonNegativeMoney(dividend, "forecastDividendsPerShare[" + index + "]"));
    if (input.terminalShareValue !== undefined) assertNonNegativeMoney(input.terminalShareValue, "terminalShareValue");
    const rate = discountRate(input.costOfEquityPerPeriod, "costOfEquityPerPeriod");
    const accumulation = new QuantiFiDecimal(1).add(rate);
    const pvDividends = input.forecastDividendsPerShare.reduce((total, dividend, index) => {
      return total.add(moneyToDecimal(dividend).div(accumulation.pow(index + 1)));
    }, new QuantiFiDecimal(0));
    const pvTerminal = input.terminalShareValue === undefined
      ? new QuantiFiDecimal(0)
      : moneyToDecimal(input.terminalShareValue).div(accumulation.pow(input.forecastDividendsPerShare.length));
    return Object.freeze({
      presentValueOfForecastDividends: decimalToMoney(pvDividends, currency),
      presentValueOfTerminalShareValue: decimalToMoney(pvTerminal, currency),
      intrinsicValuePerShare: decimalToMoney(pvDividends.add(pvTerminal), currency),
    });
  }

  /**
   * Produces a Gordon-growth sensitivity grid across supplied discount and perpetual-growth rates.
   * Formula ID: VAL.DCF.SENSITIVITY.GORDON. Source: S15.
   * @param input FCFF/FCFE forecast and caller-selected rate/growth grids on one period basis.
   * @returns One valuation point for every discount-rate and growth-rate pair.
   * @remarks FCFF values represent enterprise value and FCFE values represent equity value. Each rate must exceed each growth rate.
   */
  public static discountedCashFlowSensitivity(input: DiscountedCashFlowSensitivityInput): DiscountedCashFlowSensitivityResult {
    if (input.basis !== "fcff" && input.basis !== "fcfe") {
      throw new QuantiFiError("INVALID_ARGUMENT", "basis must be 'fcff' or 'fcfe'.");
    }
    if (!Array.isArray(input.forecastCashFlows) || input.forecastCashFlows.length === 0) {
      throw new QuantiFiError("EMPTY_COLLECTION", "forecastCashFlows must contain at least one period.");
    }
    if (!Array.isArray(input.discountRatesPerPeriod) || input.discountRatesPerPeriod.length === 0
      || !Array.isArray(input.perpetualGrowthRatesPerPeriod) || input.perpetualGrowthRatesPerPeriod.length === 0) {
      throw new QuantiFiError("EMPTY_COLLECTION", "Both discountRatesPerPeriod and perpetualGrowthRatesPerPeriod must be non-empty.");
    }
    const currency = assertSameCurrency(input.forecastCashFlows);
    const lastCashFlow = moneyToDecimal(input.forecastCashFlows[input.forecastCashFlows.length - 1]);
    const points: DiscountedCashFlowSensitivityPoint[] = [];
    for (const rateInput of input.discountRatesPerPeriod) {
      const rate = discountRate(rateInput, "discountRatesPerPeriod");
      for (const growthInput of input.perpetualGrowthRatesPerPeriod) {
        const growth = toDecimal(growthInput);
        if (growth.lte(-1)) throw new QuantiFiError("INVALID_ARGUMENT", "perpetualGrowthRatesPerPeriod values must be greater than -1.");
        if (!rate.gt(growth)) throw new QuantiFiError("INVALID_ARGUMENT", "Every discount rate must exceed every paired perpetual growth rate.");
        const terminalValue = lastCashFlow.mul(new QuantiFiDecimal(1).add(growth)).div(rate.minus(growth));
        const amounts = discountedAmounts(input.forecastCashFlows, terminalValue, rate);
        const total = amounts.forecast.add(amounts.terminal);
        points.push(Object.freeze({
          discountRatePerPeriod: rate,
          perpetualGrowthRatePerPeriod: growth,
          terminalValue: decimalToMoney(terminalValue, currency),
          presentValueOfForecastCashFlows: decimalToMoney(amounts.forecast, currency),
          presentValueOfTerminalValue: decimalToMoney(amounts.terminal, currency),
          value: decimalToMoney(total, currency),
        }));
      }
    }
    return Object.freeze({ basis: input.basis, points: Object.freeze(points) });
  }

  /**
   * Calculates implied enterprise value from a selected trading multiple and target metric.
   * Formula ID: VAL.COMPARABLES.ENTERPRISE_MULTIPLE. Source: S15.
   * @param input Caller-selected target metric, multiple, and metric basis.
   * @returns Implied enterprise value in the metric currency.
   * @remarks Peer selection, metric normalization, and multiple selection are not automated.
   */
  public static impliedEnterpriseValueFromMultiple(input: ImpliedEnterpriseValueInput): MajikMoney {
    assertMetricBasis(input.metricBasis, "metricBasis");
    const metric = assertNonNegativeMoney(input.targetMetric, "targetMetric");
    const multiple = toDecimal(input.selectedMultiple);
    if (multiple.lt(0)) throw new QuantiFiError("INVALID_ARGUMENT", "selectedMultiple must be zero or greater.");
    return decimalToMoney(metric.mul(multiple), input.targetMetric.currency.code);
  }

  /**
   * Bridges enterprise value to equity value: EV + cash + non-operating assets − debt − other senior claims.
   * Formula ID: VAL.ENTERPRISE_TO_EQUITY.BRIDGE. Source: S15.
   * @param input Enterprise value and explicitly classified non-operating assets/claims.
   * @returns Implied common equity value; negative results are preserved.
   * @remarks Enterprise value may be negative. Bridge components must be non-negative; do not double-count leases, pensions, preferred claims, or investments.
   */
  public static enterpriseToEquityValue(input: EnterpriseToEquityValueInput): MajikMoney {
    const amounts = [
      input.enterpriseValue, input.cashAndCashEquivalents, input.nonOperatingAssets,
      input.debt, input.otherSeniorClaims,
    ];
    const currency = assertSameCurrency(amounts);
    // Enterprise value may be negative when net cash exceeds operating value; bridge components remain non-negative.
    amounts.slice(1).forEach((value, index) => assertNonNegativeMoney(value, "enterpriseToEquityValue.amounts[" + (index + 1) + "]"));
    const equity = moneyToDecimal(input.enterpriseValue)
      .add(moneyToDecimal(input.cashAndCashEquivalents))
      .add(moneyToDecimal(input.nonOperatingAssets))
      .minus(moneyToDecimal(input.debt))
      .minus(moneyToDecimal(input.otherSeniorClaims));
    return decimalToMoney(equity, currency);
  }

  /**
   * Converts equity value to per-share value using explicit basic or diluted shares outstanding.
   * Formula ID: VAL.EQUITY.VALUE_PER_SHARE. Source: S11.
   * @param input Equity value, positive share count, and share-count basis.
   * @returns Implied per-share value and the selected share-count basis.
   */
  public static impliedValuePerShare(input: ImpliedValuePerShareInput): ImpliedValuePerShareResult {
    assertMoney(input.equityValue);
    if (input.shareCountBasis !== "basic" && input.shareCountBasis !== "diluted") {
      throw new QuantiFiError("INVALID_ARGUMENT", "shareCountBasis must be 'basic' or 'diluted'.");
    }
    const shares = assertPositive(input.sharesOutstanding, "sharesOutstanding");
    return Object.freeze({
      valuePerShare: decimalToMoney(moneyToDecimal(input.equityValue).div(shares), input.equityValue.currency.code),
      shareCountBasis: input.shareCountBasis,
    });
  }


  /** Calculates enterprise value divided by a positive, same-currency EBITDA measure. Formula ID: VAL.MULTIPLE.EV_TO_EBITDA. Source: S15. */
  public static enterpriseValueToEbitda(input: EnterpriseValueToEbitdaInput): QuantiFiDecimalInstance {
    assertSameCurrency([input.enterpriseValue, input.ebitda]);
    const denominator = moneyToDecimal(input.ebitda);
    if (denominator.isZero()) throw new QuantiFiError("DIVISION_BY_ZERO", "ebitda must not be zero.");
    if (denominator.lt(0)) throw new QuantiFiError("INVALID_ARGUMENT", "ebitda must be greater than zero.");
    return moneyToDecimal(input.enterpriseValue).div(denominator);
  }

  /** Calculates enterprise value divided by a positive, same-currency revenue measure. Formula ID: VAL.MULTIPLE.EV_TO_REVENUE. Source: S15. */
  public static enterpriseValueToRevenue(input: EnterpriseValueToRevenueInput): QuantiFiDecimalInstance {
    assertSameCurrency([input.enterpriseValue, input.revenue]);
    const denominator = moneyToDecimal(input.revenue);
    if (denominator.isZero()) throw new QuantiFiError("DIVISION_BY_ZERO", "revenue must not be zero.");
    if (denominator.lt(0)) throw new QuantiFiError("INVALID_ARGUMENT", "revenue must be greater than zero.");
    return moneyToDecimal(input.enterpriseValue).div(denominator);
  }

  /** Prevents instances; use the class's static formula methods instead. */
  private constructor() {}
}
