import type { MajikMoney } from "@thezelijah/majik-money";
import type { DecimalInput } from "../numeric/decimal-input.js";
import type { QuantiFiDecimalInstance } from "../numeric/decimal-context.js";
import type { DayCountConvention } from "../types/financial.js";
import type { IrrOptions } from "../time-value/time-value-types.js";

/** Inputs for CAGR over an explicit elapsed period. */
export interface CompoundAnnualGrowthRateInput {
  /** Positive beginning value. */
  readonly beginningValue: MajikMoney;
  /** Positive ending value in the same currency as beginningValue. */
  readonly endingValue: MajikMoney;
  /** Positive elapsed periods; the caller defines the period unit (commonly years). */
  readonly periods: DecimalInput;
}

/** Inputs for a holding-period or total-investment return calculation. */
export interface HoldingPeriodReturnInput {
  /** Positive value of the investment at the start of the measurement period. */
  readonly beginningValue: MajikMoney;
  /** Non-negative investment value at the end of the period, before distributions. */
  readonly endingValue: MajikMoney;
  /** Optional non-negative cash distributions received during the period. */
  readonly distributions?: MajikMoney;
}

/** Inputs for return on invested capital. */
export interface ReturnOnInvestedCapitalInput {
  /** Net operating profit after tax for the measurement period. */
  readonly nopat: MajikMoney;
  /** Positive average invested capital for the same measurement period. */
  readonly averageInvestedCapital: MajikMoney;
}

/** Inputs for return on equity. */
export interface ReturnOnEquityInput {
  /** Net income attributable to the relevant equity holders for the period. */
  readonly netIncome: MajikMoney;
  /** Positive average equity for the same measurement period. */
  readonly averageEquity: MajikMoney;
}

/** Inputs for return on assets. */
export interface ReturnOnAssetsInput {
  /** Net income for the measurement period. */
  readonly netIncome: MajikMoney;
  /** Positive average assets for the same measurement period. */
  readonly averageAssets: MajikMoney;
}

/** Inputs for geometrically linked time-weighted return. */
export interface TimeWeightedReturnInput {
  /** Sequential sub-period returns, each expressed as a decimal fraction. */
  readonly subperiodReturns: readonly DecimalInput[];
}

/** One investor-level external cash flow for a dated money-weighted return. */
export interface InvestmentCashFlowInput {
  /** Date on which the investor contribution or distribution occurs. */
  readonly date: string;
  /** Signed amount from the investor perspective: contributions negative, receipts positive. */
  readonly amount: MajikMoney;
}

/** Inputs for dated money-weighted return including an ending portfolio valuation. */
export interface MoneyWeightedReturnInput {
  /** Investor-level dated contributions and distributions on or before the valuation date. */
  readonly cashFlows: readonly InvestmentCashFlowInput[];
  /** Non-negative fair value of the remaining investment at the valuation date. */
  readonly endingValue: MajikMoney;
  /** Explicit measurement end date; the ending value is added as a positive flow on this date. */
  readonly valuationDate: string;
  /** Explicit year-fraction convention used for annualized XIRR. */
  readonly dayCountConvention: DayCountConvention;
  /** Optional bounded root-search controls; all discovered candidates are returned. */
  readonly searchOptions?: IrrOptions;
}

/** Inputs for a Sharpe ratio using an ex-post return series. */
export interface SharpeRatioInput {
  /** At least two portfolio sub-period returns, expressed as decimal fractions. */
  readonly portfolioReturns: readonly DecimalInput[];
  /** Risk-free return per sub-period on the same basis as portfolioReturns. */
  readonly riskFreeRatePerPeriod: DecimalInput;
}

/** Inputs for the Treynor ratio. */
export interface TreynorRatioInput {
  /** Portfolio returns over the same periodicity as the risk-free rate. */
  readonly portfolioReturns: readonly DecimalInput[];
  /** Risk-free return per period, as a decimal fraction. */
  readonly riskFreeRatePerPeriod: DecimalInput;
  /** Caller-estimated portfolio beta against the selected benchmark. */
  readonly beta: DecimalInput;
}

/** Inputs for the information ratio. */
export interface InformationRatioInput {
  /** Portfolio returns for each observed period. */
  readonly portfolioReturns: readonly DecimalInput[];
  /** Benchmark returns aligned one-to-one with portfolioReturns. */
  readonly benchmarkReturns: readonly DecimalInput[];
}

/** Inputs for Jensen alpha. */
export interface JensenAlphaInput {
  /** Portfolio returns for each observed period. */
  readonly portfolioReturns: readonly DecimalInput[];
  /** Benchmark market returns aligned one-to-one with portfolioReturns. */
  readonly marketReturns: readonly DecimalInput[];
  /** Risk-free return per period on the same basis as both return series. */
  readonly riskFreeRatePerPeriod: DecimalInput;
  /** Caller-estimated portfolio beta against marketReturns. */
  readonly beta: DecimalInput;
}

/** Inputs for the target-based Sortino ratio. */
export interface SortinoRatioInput {
  /** At least one portfolio return per observed period. */
  readonly portfolioReturns: readonly DecimalInput[];
  /** Minimum acceptable return (MAR) per period, expressed as a decimal fraction. */
  readonly minimumAcceptableReturnPerPeriod: DecimalInput;
}


/** Inputs for three-factor DuPont return-on-equity decomposition. */
export interface DuPontAnalysisInput {
  readonly netIncome: MajikMoney;
  readonly revenue: MajikMoney;
  readonly averageAssets: MajikMoney;
  readonly averageEquity: MajikMoney;
}
/** Three-factor DuPont decomposition showing margin, asset turnover, leverage, and ROE. */
export interface DuPontAnalysisResult {
  readonly netProfitMargin: QuantiFiDecimalInstance;
  readonly totalAssetTurnover: QuantiFiDecimalInstance;
  readonly equityMultiplier: QuantiFiDecimalInstance;
  readonly returnOnEquity: QuantiFiDecimalInstance;
}
