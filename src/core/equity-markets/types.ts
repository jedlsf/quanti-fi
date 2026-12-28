import type { MajikMoney } from "@thezelijah/majik-money";
import type { DecimalInput } from "../numeric/decimal-input.js";
import type { QuantiFiDecimalInstance } from "../numeric/decimal-context.js";

/** Share-count basis required for market capitalization and per-share interpretation. */
export type ShareCountBasis = "basic" | "diluted";

/** Inputs for equity market capitalization. */
export interface MarketCapitalizationInput {
  /** Non-negative quoted price per share. */
  readonly sharePrice: MajikMoney;
  /** Positive basic or diluted shares outstanding, in share units. */
  readonly sharesOutstanding: DecimalInput;
  /** Explicit share-count basis used in the calculation. */
  readonly shareCountBasis: ShareCountBasis;
}

/** Inputs for a simple holding-period stock price return. */
export interface PriceReturnInput {
  /** Positive previous quoted price per share. */
  readonly previousPrice: MajikMoney;
  /** Non-negative current quoted price per share. */
  readonly currentPrice: MajikMoney;
}

/** Inputs for dividend per share. */
export interface DividendPerShareInput {
  /** Total dividends attributable to the selected ordinary share class. */
  readonly totalDividends: MajikMoney;
  /** Positive weighted-average or point-in-time shares as selected by the caller. */
  readonly shares: DecimalInput;
}

/** Inputs for basic earnings per share. */
export interface EarningsPerShareInput {
  /** Profit attributable to ordinary equity holders, after any numerator adjustments. */
  readonly profitAttributableToOrdinaryEquityHolders: MajikMoney;
  /** Positive weighted-average shares for the selected EPS basis. */
  readonly weightedAverageShares: DecimalInput;
}

/** Earnings basis that must be disclosed when interpreting a price/earnings multiple. */
export type PriceEarningsBasis =
  | "trailing-basic"
  | "trailing-diluted"
  | "forward-basic"
  | "forward-diluted"
  | "adjusted-trailing"
  | "adjusted-forward";

/** Inputs for a caller-defined price/earnings multiple. */
export interface PriceToEarningsInput {
  readonly marketPricePerShare: MajikMoney;
  readonly earningsPerShare: MajikMoney;
  readonly earningsBasis: PriceEarningsBasis;
}

/** Dividend annualization basis for dividend yield. */
export type DividendYieldBasis = "trailing-12-months" | "forward-indicated";

/** Inputs for dividend yield. */
export interface DividendYieldInput {
  /** Annualized dividend per share using the selected basis. */
  readonly annualDividendPerShare: MajikMoney;
  readonly marketPricePerShare: MajikMoney;
  readonly basis: DividendYieldBasis;
}

/** Inputs for sample historical volatility from log returns. */
export interface HistoricalVolatilityInput {
  /** At least two sequential log returns, each expressed as a decimal fraction. */
  readonly logReturns: readonly DecimalInput[];
}

/** Inputs for simple square-root-of-time annualized volatility. */
export interface AnnualizedHistoricalVolatilityInput extends HistoricalVolatilityInput {
  /** Number of observations represented by one year, e.g. caller-selected trading periods. */
  readonly periodsPerYear: number;
}

/** Inputs for historical equity beta from aligned periodic return series. */
export interface HistoricalBetaInput {
  /** Security returns for the selected measurement window. */
  readonly securityReturns: readonly DecimalInput[];
  /** Benchmark returns aligned one-to-one with securityReturns. */
  readonly benchmarkReturns: readonly DecimalInput[];
}

/** Result of historical volatility calculation with its estimation convention. */
export interface HistoricalVolatilityResult {
  readonly volatility: QuantiFiDecimalInstance;
  readonly observationCount: number;
  readonly deviation: "sample";
}

/** Result of annualized historical volatility. */
export interface AnnualizedHistoricalVolatilityResult extends HistoricalVolatilityResult {
  readonly annualizedVolatility: QuantiFiDecimalInstance;
  readonly periodsPerYear: number;
}

/** Historical beta result with its observation count. */
export interface HistoricalBetaResult {
  readonly beta: QuantiFiDecimalInstance;
  readonly observationCount: number;
  readonly covariance: QuantiFiDecimalInstance;
  readonly benchmarkVariance: QuantiFiDecimalInstance;
}


/** Inputs for price-to-book using market capitalization and common book equity. */
export interface PriceToBookInput { readonly marketCapitalization: MajikMoney; readonly bookValueOfEquity: MajikMoney; }
/** Inputs for price-to-sales using market capitalization and period revenue. */
export interface PriceToSalesInput { readonly marketCapitalization: MajikMoney; readonly revenue: MajikMoney; }
