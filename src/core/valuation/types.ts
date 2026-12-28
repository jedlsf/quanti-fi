import type { MajikMoney } from "@thezelijah/majik-money";
import type { DecimalInput } from "../numeric/decimal-input.js";
import type { QuantiFiDecimalInstance } from "../numeric/decimal-context.js";
import type { TaxApplication, TaxCalculationResult } from "../tax/tax-types.js";

/** Caller-selected denominator for a terminal or comparable-company multiple. */
export type ValuationMetricBasis = "revenue" | "ebit" | "ebitda" | "other";

/** Inputs for net operating profit after tax. */
export interface NetOperatingProfitAfterTaxInput {
  /** Non-negative operating income before interest and tax (EBIT). */
  readonly ebit: MajikMoney;
  /** Explicit tax rule/context applied to EBIT; no tax rate or jurisdiction is inferred. */
  readonly taxApplication: TaxApplication;
}

/** NOPAT plus the selected tax calculation. */
export interface NetOperatingProfitAfterTaxResult {
  readonly ebit: MajikMoney;
  readonly taxCalculation: TaxCalculationResult;
  readonly nopat: MajikMoney;
}

/** Inputs for free cash flow to the firm. */
export interface FreeCashFlowToFirmInput extends NetOperatingProfitAfterTaxInput {
  readonly depreciationAndAmortization: MajikMoney;
  readonly capitalExpenditures: MajikMoney;
  /** Increase in net working capital is positive; a release is negative. */
  readonly changeInNetWorkingCapital: MajikMoney;
}

/** FCFF result, including after-tax operating income and tax metadata. */
export interface FreeCashFlowToFirmResult extends NetOperatingProfitAfterTaxResult {
  readonly freeCashFlowToFirm: MajikMoney;
}

/** Inputs for free cash flow to equity. */
export interface FreeCashFlowToEquityInput {
  /** Net income after interest and tax for the selected equity holders. */
  readonly netIncome: MajikMoney;
  readonly depreciationAndAmortization: MajikMoney;
  readonly capitalExpenditures: MajikMoney;
  /** Increase in net working capital is positive; a release is negative. */
  readonly changeInNetWorkingCapital: MajikMoney;
  /** Net borrowing is positive for new borrowing and negative for net repayment. */
  readonly netBorrowing: MajikMoney;
}

/** Inputs for a Gordon-growth terminal value. */
export interface GordonGrowthTerminalValueInput {
  /** Explicit cash flow in the first period after the forecast horizon. */
  readonly nextPeriodCashFlow: MajikMoney;
  /** Per-period discount rate. */
  readonly discountRatePerPeriod: DecimalInput;
  /** Per-period perpetual growth rate, which must be less than discountRatePerPeriod. */
  readonly perpetualGrowthRatePerPeriod: DecimalInput;
}

/** Inputs for exit-multiple terminal value. */
export interface ExitMultipleTerminalValueInput {
  /** Non-negative terminal-period metric (for example, EBITDA). */
  readonly terminalPeriodMetric: MajikMoney;
  /** Caller-selected non-negative exit multiple. */
  readonly exitMultiple: DecimalInput;
  readonly metricBasis: ValuationMetricBasis;
}

/** Shared inputs for a finite-horizon discounted cash-flow model. */
export interface DiscountedCashFlowInput {
  /** Forecast cash flows for periods 1 through n; no time-zero cash flow is included. */
  readonly forecastCashFlows: readonly MajikMoney[];
  /** Terminal value measured at the end of period n in the same currency. */
  readonly terminalValue: MajikMoney;
}

/** Inputs for enterprise DCF: FCFF discounted at WACC. */
export interface DiscountedCashFlowToFirmInput extends DiscountedCashFlowInput {
  /** WACC expressed per forecast period and matched to the FCFF periodicity. */
  readonly waccPerPeriod: DecimalInput;
}

/** Inputs for equity DCF: FCFE discounted at cost of equity. */
export interface DiscountedCashFlowToEquityInput extends DiscountedCashFlowInput {
  /** Cost of equity expressed per forecast period and matched to the FCFE periodicity. */
  readonly costOfEquityPerPeriod: DecimalInput;
}

/** Present value components common to FCFF and FCFE discounted cash-flow results. */
export interface DiscountedCashFlowComponents {
  readonly presentValueOfForecastCashFlows: MajikMoney;
  readonly presentValueOfTerminalValue: MajikMoney;
}

/** Enterprise-value result from an FCFF/WACC discounted cash-flow model. */
export interface DiscountedCashFlowToFirmResult extends DiscountedCashFlowComponents {
  readonly enterpriseValue: MajikMoney;
}

/** Equity-value result from an FCFE/cost-of-equity discounted cash-flow model. */
export interface DiscountedCashFlowToEquityResult extends DiscountedCashFlowComponents {
  readonly equityValue: MajikMoney;
}

/** Inputs for a dividend discount model using forecast per-share dividends. */
export interface DividendDiscountModelInput {
  /** Positive or zero dividends per share for periods 1 through n. */
  readonly forecastDividendsPerShare: readonly MajikMoney[];
  /** Cost of equity per dividend period. */
  readonly costOfEquityPerPeriod: DecimalInput;
  /** Optional terminal share value measured at the end of period n. */
  readonly terminalShareValue?: MajikMoney;
}

/** Intrinsic value per share and its discounted components. */
export interface DividendDiscountModelResult {
  readonly presentValueOfForecastDividends: MajikMoney;
  readonly presentValueOfTerminalShareValue: MajikMoney;
  readonly intrinsicValuePerShare: MajikMoney;
}

/** Inputs for a Gordon-growth DCF sensitivity grid. */
export interface DiscountedCashFlowSensitivityInput {
  /** FCFF or FCFE forecast for periods 1 through n. */
  readonly forecastCashFlows: readonly MajikMoney[];
  readonly basis: "fcff" | "fcfe";
  readonly discountRatesPerPeriod: readonly DecimalInput[];
  readonly perpetualGrowthRatesPerPeriod: readonly DecimalInput[];
}

/** One DCF sensitivity point for a selected discount-rate/growth-rate pair. */
export interface DiscountedCashFlowSensitivityPoint {
  readonly discountRatePerPeriod: QuantiFiDecimalInstance;
  readonly perpetualGrowthRatePerPeriod: QuantiFiDecimalInstance;
  readonly terminalValue: MajikMoney;
  readonly presentValueOfForecastCashFlows: MajikMoney;
  readonly presentValueOfTerminalValue: MajikMoney;
  /** Enterprise value for FCFF, equity value for FCFE. */
  readonly value: MajikMoney;
}

/** DCF sensitivity grid, with every pair of caller-supplied discount and growth rates. */
export interface DiscountedCashFlowSensitivityResult {
  readonly basis: "fcff" | "fcfe";
  readonly points: readonly DiscountedCashFlowSensitivityPoint[];
}

/** Inputs for deriving enterprise value from an explicit trading multiple. */
export interface ImpliedEnterpriseValueInput {
  readonly targetMetric: MajikMoney;
  readonly selectedMultiple: DecimalInput;
  readonly metricBasis: ValuationMetricBasis;
}

/** Inputs for the enterprise-value to equity-value bridge. */
export interface EnterpriseToEquityValueInput {
  readonly enterpriseValue: MajikMoney;
  readonly cashAndCashEquivalents: MajikMoney;
  readonly nonOperatingAssets: MajikMoney;
  readonly debt: MajikMoney;
  readonly otherSeniorClaims: MajikMoney;
}

/** Inputs for converting equity value into an implied value per share. */
export interface ImpliedValuePerShareInput {
  readonly equityValue: MajikMoney;
  readonly sharesOutstanding: DecimalInput;
  readonly shareCountBasis: "basic" | "diluted";
}

/** Per-share value with the caller-selected share count basis. */
export interface ImpliedValuePerShareResult {
  readonly valuePerShare: MajikMoney;
  readonly shareCountBasis: "basic" | "diluted";
}


/** Inputs for enterprise-value-to-EBITDA trading multiple. */
export interface EnterpriseValueToEbitdaInput { readonly enterpriseValue: MajikMoney; readonly ebitda: MajikMoney; }
/** Inputs for enterprise-value-to-revenue trading multiple. */
export interface EnterpriseValueToRevenueInput { readonly enterpriseValue: MajikMoney; readonly revenue: MajikMoney; }
