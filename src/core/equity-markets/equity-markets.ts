import type { MajikMoney } from "@thezelijah/majik-money";
import { QuantiFiDecimal, type QuantiFiDecimalInstance } from "../numeric/decimal-context.js";
import { decimalToMoney, moneyToDecimal } from "../numeric/money-adapter.js";
import { assertSameCurrency } from "../validation/currency.js";
import { assertPositive } from "../validation/numeric.js";
import { assertNonNegativeMoney } from "../financial/money-calculations.js";
import { QuantiFiError } from "../errors/quanti-fi-error.js";
import { standardDeviation, covariance, variance } from "../statistics/statistics.js";
import type {
  AnnualizedHistoricalVolatilityInput, AnnualizedHistoricalVolatilityResult,
  PriceToBookInput, PriceToSalesInput,
  DividendPerShareInput, DividendYieldInput, EarningsPerShareInput,
  HistoricalBetaInput, HistoricalBetaResult, HistoricalVolatilityInput,
  HistoricalVolatilityResult, MarketCapitalizationInput, PriceReturnInput,
  PriceToEarningsInput,
} from "./types.js";

/** Divides positive same-currency market capitalization by a positive equity/operating metric. */
function positiveMetricMultiple(numerator: MajikMoney, denominator: MajikMoney, field: string): QuantiFiDecimalInstance {
  assertSameCurrency([numerator, denominator]);
  assertPositive(moneyToDecimal(numerator), "marketCapitalization");
  const divisor = moneyToDecimal(denominator);
  if (divisor.isZero()) throw new QuantiFiError("DIVISION_BY_ZERO", field + " must not be zero.");
  if (divisor.lt(0)) throw new QuantiFiError("INVALID_ARGUMENT", field + " must be greater than zero.");
  return moneyToDecimal(numerator).div(divisor);
}

/** Validates the observation count required for a sample statistic. */
function assertObservations(values: readonly unknown[], field: string): void {
  if (!Array.isArray(values) || values.length < 2) {
    throw new QuantiFiError("INVALID_ARGUMENT", field + " must contain at least two observations.", { field });
  }
}

/** Validates that an explicit share-count basis is recognized. */
function assertShareCountBasis(value: string, field: string): void {
  if (value !== "basic" && value !== "diluted") {
    throw new QuantiFiError("INVALID_ARGUMENT", field + " must be 'basic' or 'diluted'.", { field });
  }
}

/** Calculates basic or caller-adjusted diluted EPS from a supplied numerator and weighted-average share count. */
function calculateEps(input: EarningsPerShareInput): MajikMoney {
  assertSameCurrency([input.profitAttributableToOrdinaryEquityHolders]);
  const shares = assertPositive(input.weightedAverageShares, "weightedAverageShares");
  return decimalToMoney(moneyToDecimal(input.profitAttributableToOrdinaryEquityHolders).div(shares), input.profitAttributableToOrdinaryEquityHolders.currency.code);
}

/** Calculates sample standard deviation of aligned log-return observations. */
function historicalVolatility(input: HistoricalVolatilityInput): HistoricalVolatilityResult {
  assertObservations(input.logReturns, "logReturns");
  const volatility = standardDeviation(input.logReturns, true);
  return Object.freeze({ volatility, observationCount: input.logReturns.length, deviation: "sample" });
}

/** Equity-market prices, share metrics, earnings/dividends, beta, and volatility calculations. */
export class EquityMarkets {
  /**
   * Calculates market capitalization from quoted price and an explicit share-count basis.
   * Formula ID: EQ.MARKET_CAPITALIZATION.SHARE_COUNT_BASIS. Sources: S15, S11.
   * @param input Share price, shares outstanding, and basic/diluted basis.
   * @returns Currency-rounded market capitalization.
   * @remarks Corporate actions, share classes, treasury shares, and date alignment are caller-owned.
   */
  public static marketCapitalization(input: MarketCapitalizationInput): MajikMoney {
    assertShareCountBasis(input.shareCountBasis, "shareCountBasis");
    const price = assertNonNegativeMoney(input.sharePrice, "sharePrice");
    const shares = assertPositive(input.sharesOutstanding, "sharesOutstanding");
    return decimalToMoney(price.mul(shares), input.sharePrice.currency.code);
  }

  /**
   * Calculates simple price return: current quoted price / previous quoted price − 1.
   * Formula ID: EQ.RETURN.PRICE_SIMPLE. Source: S15.
   * @param input Previous and current prices in one currency.
   * @returns Price return as a decimal fraction; dividends are excluded.
   */
  public static priceReturn(input: PriceReturnInput): QuantiFiDecimalInstance {
    assertSameCurrency([input.previousPrice, input.currentPrice]);
    const previous = assertPositive(moneyToDecimal(input.previousPrice), "previousPrice");
    const current = assertNonNegativeMoney(input.currentPrice, "currentPrice");
    return current.div(previous).minus(1);
  }

  /**
   * Calculates continuously compounded/log price return ln(Pₜ / Pₜ₋₁).
   * Formula ID: EQ.RETURN.LOG. Source: S15.
   * @param input Strictly positive previous and current prices in one currency.
   * @returns Log return as a decimal scalar; distributions are excluded.
   */
  public static logReturn(input: PriceReturnInput): QuantiFiDecimalInstance {
    assertSameCurrency([input.previousPrice, input.currentPrice]);
    const previous = assertPositive(moneyToDecimal(input.previousPrice), "previousPrice");
    const current = assertPositive(moneyToDecimal(input.currentPrice), "currentPrice");
    return current.div(previous).ln();
  }

  /**
   * Calculates dividends per share from total distributions and a supplied share count.
   * Formula ID: EQ.DIVIDEND.PER_SHARE. Source: S15.
   * @param input Total dividends and positive selected share count.
   * @returns Currency-rounded dividend per share.
   * @remarks The dividend period and basic/diluted or point-in-time share policy are caller-selected.
   */
  public static dividendPerShare(input: DividendPerShareInput): MajikMoney {
    const dividends = assertNonNegativeMoney(input.totalDividends, "totalDividends");
    const shares = assertPositive(input.shares, "shares");
    return decimalToMoney(dividends.div(shares), input.totalDividends.currency.code);
  }

  /**
   * Calculates basic EPS from a caller-supplied numerator and weighted-average ordinary shares.
   * Formula ID: EQ.EPS.BASIC. Source: S11.
   * @param input Profit attributable to ordinary holders and weighted-average ordinary shares.
   * @returns Currency-rounded basic earnings per share.
   * @remarks This is arithmetic over supplied IAS 33-style inputs; it does not determine numerator adjustments, share issues, bonus elements, or restatements.
   */
  public static basicEarningsPerShare(input: EarningsPerShareInput): MajikMoney {
    return calculateEps(input);
  }

  /**
   * Calculates diluted EPS from a caller-supplied adjusted numerator and diluted weighted-average shares.
   * Formula ID: EQ.EPS.DILUTED.CALLER_ADJUSTED. Source: S11.
   * @param input Diluted numerator after applicable adjustments and diluted weighted-average shares.
   * @returns Currency-rounded diluted earnings per share.
   * @remarks The caller must perform the relevant dilutive-instrument and numerator adjustments; this helper is not a complete IAS 33 diluted EPS determination.
   */
  public static dilutedEarningsPerShare(input: EarningsPerShareInput): MajikMoney {
    return calculateEps(input);
  }

  /**
   * Calculates price/earnings multiple with an explicit earnings basis.
   * Formula ID: EQ.MULTIPLE.PRICE_EARNINGS. Sources: S11, S15.
   * @param input Market price, positive EPS, and trailing/forward/basic/diluted basis.
   * @returns Price-to-earnings multiple as a scalar.
   * @remarks Negative or zero EPS does not produce a meaningful positive P/E; adjusted earnings remain caller-defined.
   */
  public static priceToEarnings(input: PriceToEarningsInput): QuantiFiDecimalInstance {
    if (!["trailing-basic", "trailing-diluted", "forward-basic", "forward-diluted", "adjusted-trailing", "adjusted-forward"].includes(input.earningsBasis)) {
      throw new QuantiFiError("INVALID_ARGUMENT", "earningsBasis is not a supported P/E basis.");
    }
    assertSameCurrency([input.marketPricePerShare, input.earningsPerShare]);
    const price = assertNonNegativeMoney(input.marketPricePerShare, "marketPricePerShare");
    const earnings = assertPositive(moneyToDecimal(input.earningsPerShare), "earningsPerShare");
    return price.div(earnings);
  }

  /**
   * Calculates annual dividend yield with an explicit trailing or forward-indicated annualization basis.
   * Formula ID: EQ.DIVIDEND.YIELD.ANNUAL. Source: S15.
   * @param input Annualized dividend per share, market price per share, and dividend basis.
   * @returns Dividend yield as a decimal fraction.
   * @remarks The method does not forecast or annualize periodic payments; the caller supplies the annualized amount.
   */
  public static dividendYield(input: DividendYieldInput): QuantiFiDecimalInstance {
    if (input.basis !== "trailing-12-months" && input.basis !== "forward-indicated") {
      throw new QuantiFiError("INVALID_ARGUMENT", "basis must be 'trailing-12-months' or 'forward-indicated'.");
    }
    assertSameCurrency([input.annualDividendPerShare, input.marketPricePerShare]);
    const dividend = assertNonNegativeMoney(input.annualDividendPerShare, "annualDividendPerShare");
    const price = assertPositive(moneyToDecimal(input.marketPricePerShare), "marketPricePerShare");
    return dividend.div(price);
  }

  /**
   * Calculates sample historical volatility from periodic log returns.
   * Formula ID: EQ.VOLATILITY.HISTORICAL.SAMPLE. Sources: S15, S39.
   * @param input At least two aligned/ordered log-return observations.
   * @returns Sample standard deviation and observation count; no annualization is performed.
   */
  public static historicalVolatility(input: HistoricalVolatilityInput): HistoricalVolatilityResult {
    return historicalVolatility(input);
  }

  /**
   * Annualizes sample historical volatility by square-root-of-time scaling.
   * Formula ID: EQ.VOLATILITY.HISTORICAL.ANNUALIZED. Source: S39.
   * @param input Log returns and an explicit positive integer observations-per-year value.
   * @returns Periodic and annualized sample volatility plus the selected scaling factor.
   * @remarks Square-root-of-time scaling assumes an appropriate return aggregation model; serial correlation can invalidate it.
   */
  public static annualizedHistoricalVolatility(input: AnnualizedHistoricalVolatilityInput): AnnualizedHistoricalVolatilityResult {
    if (!Number.isSafeInteger(input.periodsPerYear) || input.periodsPerYear < 1) {
      throw new QuantiFiError("INVALID_ARGUMENT", "periodsPerYear must be a positive safe integer.");
    }
    const result = historicalVolatility(input);
    const annualizedVolatility = result.volatility.mul(new QuantiFiDecimal(input.periodsPerYear).sqrt());
    return Object.freeze({ ...result, annualizedVolatility, periodsPerYear: input.periodsPerYear });
  }

  /**
   * Estimates historical beta as sample covariance(security, benchmark) / sample variance(benchmark).
   * Formula ID: EQ.BETA.HISTORICAL.SAMPLE. Sources: S15, S16, S34.
   * @param input Equally sized aligned security and benchmark return series.
   * @returns Beta, sample covariance, sample benchmark variance, and observation count.
   * @remarks Window, frequency, benchmark proxy, and corporate-action adjustment are caller-selected.
   */
  public static historicalBeta(input: HistoricalBetaInput): HistoricalBetaResult {
    if (!Array.isArray(input.securityReturns) || !Array.isArray(input.benchmarkReturns)
      || input.securityReturns.length !== input.benchmarkReturns.length) {
      throw new QuantiFiError("INVALID_ARGUMENT", "securityReturns and benchmarkReturns must be equally sized arrays.");
    }
    assertObservations(input.securityReturns, "securityReturns");
    const cov = covariance(input.securityReturns, input.benchmarkReturns, true);
    const benchmarkVariance = variance(input.benchmarkReturns, true);
    if (benchmarkVariance.isZero()) throw new QuantiFiError("DIVISION_BY_ZERO", "benchmark return variance must be greater than zero.");
    return Object.freeze({
      beta: cov.div(benchmarkVariance),
      observationCount: input.securityReturns.length,
      covariance: cov,
      benchmarkVariance,
    });
  }



  /** Calculates market capitalization divided by common book equity. Formula ID: EQ.MULTIPLE.PRICE_TO_BOOK. Source: S15. */
  public static priceToBook(input: PriceToBookInput): QuantiFiDecimalInstance { return positiveMetricMultiple(input.marketCapitalization, input.bookValueOfEquity, "bookValueOfEquity"); }
  /** Calculates market capitalization divided by revenue. Formula ID: EQ.MULTIPLE.PRICE_TO_SALES. Source: S15. */
  public static priceToSales(input: PriceToSalesInput): QuantiFiDecimalInstance { return positiveMetricMultiple(input.marketCapitalization, input.revenue, "revenue"); }

  /** Prevents instances; use the class's static formula methods instead. */
  private constructor() {}

}
