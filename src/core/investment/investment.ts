import type { MajikMoney } from "@thezelijah/majik-money";
import { QuantiFiDecimal, type QuantiFiDecimalInstance } from "../numeric/decimal-context.js";
import { toDecimal, type DecimalInput } from "../numeric/decimal-input.js";
import type {
  CompoundAnnualGrowthRateInput, DuPontAnalysisInput, DuPontAnalysisResult, HoldingPeriodReturnInput, InformationRatioInput, JensenAlphaInput,
  MoneyWeightedReturnInput, ReturnOnAssetsInput, ReturnOnEquityInput,
  ReturnOnInvestedCapitalInput, SharpeRatioInput, SortinoRatioInput,
  TimeWeightedReturnInput, TreynorRatioInput,
} from "./types.js";
import { moneyToDecimal } from "../numeric/money-adapter.js";
import { assertSameCurrency } from "../validation/currency.js";
import { assertNonNegativeMoney } from "../financial/money-calculations.js";
import { QuantiFiError } from "../errors/quanti-fi-error.js";
import { mean, standardDeviation } from "../statistics/statistics.js";
import { createCashFlow } from "../cash-flow/cash-flow.js";
import { CashFlowSeries } from "../cash-flow/cash-flow-series.js";
import { parseDateOnly } from "../dates/financial-date.js";
import { TimeValueOfMoney } from "../time-value/time-value-of-money.js";
import { BasicFinance } from "../basic-finance/basic-finance.js";
import type { IrrResult } from "../time-value/time-value-types.js";

/** Requires a non-empty return series and optionally a minimum observation count. */
function assertReturnSeries(values: readonly DecimalInput[], field: string, minimum = 1): void {
  if (!Array.isArray(values) || values.length < minimum) {
    throw new QuantiFiError("EMPTY_COLLECTION", field + " must contain at least " + minimum + " observation(s).", { field, minimum });
  }
}

/** Divides a signed numerator by a strictly positive same-currency capital base. */
function capitalReturn(numerator: MajikMoney, denominator: MajikMoney, field: string): QuantiFiDecimalInstance {
  assertSameCurrency([numerator, denominator]);
  const base = moneyToDecimal(denominator);
  if (!base.gt(0)) {
    throw new QuantiFiError(base.isZero() ? "DIVISION_BY_ZERO" : "INVALID_ARGUMENT", field + " must be greater than zero.", { field });
  }
  return moneyToDecimal(numerator).div(base);
}

/** Calculates HPR/ROI as ending value plus distributions less initial capital, divided by initial capital. */
function holdingReturn(input: HoldingPeriodReturnInput): QuantiFiDecimalInstance {
  const values = input.distributions === undefined
    ? [input.beginningValue, input.endingValue]
    : [input.beginningValue, input.endingValue, input.distributions];
  assertSameCurrency(values);
  const beginning = moneyToDecimal(input.beginningValue);
  if (!beginning.gt(0)) {
    throw new QuantiFiError(beginning.isZero() ? "DIVISION_BY_ZERO" : "INVALID_ARGUMENT", "beginningValue must be greater than zero.");
  }
  const ending = assertNonNegativeMoney(input.endingValue, "endingValue");
  const distributions = input.distributions === undefined
    ? new QuantiFiDecimal(0)
    : assertNonNegativeMoney(input.distributions, "distributions");
  return ending.add(distributions).minus(beginning).div(beginning);
}

/** Investment returns, performance measures, and risk-adjusted return calculations. */
export class Investment {
  /**
   * Calculates CAGR over an explicit elapsed period using the shared BasicFinance formula.
   * Formula ID: INV.CAGR. Source: S01.
   * @param input Positive beginning/ending values in one currency and positive elapsed periods.
   * @returns Compound growth rate for the caller-supplied period unit.
   * @remarks This delegates to BasicFinance.cagr; the formula is not reimplemented here.
   */
  public static compoundAnnualGrowthRate(input: CompoundAnnualGrowthRateInput): QuantiFiDecimalInstance {
    assertSameCurrency([input.beginningValue, input.endingValue]);
    return BasicFinance.cagr(
      moneyToDecimal(input.beginningValue),
      moneyToDecimal(input.endingValue),
      input.periods,
    );
  }

  /**
   * Calculates holding-period return: (ending value − beginning value + distributions) / beginning value.
   * Formula ID: INV.HPR. Source: S17.
   * @param input Beginning and ending investment values plus optional distributions in one currency.
   * @returns Holding-period return as a decimal fraction.
   * @remarks The measurement period is caller-defined; distributions are treated as positive receipts.
   */
  public static holdingPeriodReturn(input: HoldingPeriodReturnInput): QuantiFiDecimalInstance {
    return holdingReturn(input);
  }

  /**
   * Calculates total return on an investment using ending value and distributions.
   * Formula ID: INV.ROI.TOTAL_RETURN. Sources: S01, S17.
   * @param input Initial investment, ending value, and optional distributions.
   * @returns Net investment gain divided by initial investment cost.
   * @remarks This is algebraically the holding-period return; it does not subtract the initial investment twice.
   */
  public static returnOnInvestment(input: HoldingPeriodReturnInput): QuantiFiDecimalInstance {
    return holdingReturn(input);
  }

  /**
   * Calculates ROIC as NOPAT divided by average invested capital.
   * Formula ID: INV.ROIC. Source: S15.
   * @param input NOPAT and positive average invested capital for the same period.
   * @returns Return on invested capital as a decimal fraction.
   */
  public static returnOnInvestedCapital(input: ReturnOnInvestedCapitalInput): QuantiFiDecimalInstance {
    return capitalReturn(input.nopat, input.averageInvestedCapital, "averageInvestedCapital");
  }

  /**
   * Calculates ROE as net income divided by average equity.
   * Formula ID: INV.ROE. Source: S15.
   * @param input Net income and positive average equity for the same period.
   * @returns Return on equity as a decimal fraction.
   */
  public static returnOnEquity(input: ReturnOnEquityInput): QuantiFiDecimalInstance {
    return capitalReturn(input.netIncome, input.averageEquity, "averageEquity");
  }

  /**
   * Calculates ROA as net income divided by average assets.
   * Formula ID: INV.ROA. Source: S15.
   * @param input Net income and positive average assets for the same period.
   * @returns Return on assets as a decimal fraction.
   */
  public static returnOnAssets(input: ReturnOnAssetsInput): QuantiFiDecimalInstance {
    return capitalReturn(input.netIncome, input.averageAssets, "averageAssets");
  }

  /**
   * Geometrically links sub-period returns: product(1 + rᵢ) − 1.
   * Formula ID: INV.TWR.GEOMETRIC. Sources: S17, S33.
   * @param input Chronologically ordered sub-period returns.
   * @returns Geometrically linked time-weighted return.
   * @remarks Callers must calculate sub-period returns at appropriate external-cash-flow valuation points. This helper does not construct those valuations.
   */
  public static timeWeightedReturn(input: TimeWeightedReturnInput): QuantiFiDecimalInstance {
    assertReturnSeries(input.subperiodReturns, "subperiodReturns");
    return input.subperiodReturns.reduce<QuantiFiDecimalInstance>((growth, value, index) => {
      const rate = toDecimal(value);
      if (rate.lte(-1)) {
        throw new QuantiFiError("INVALID_ARGUMENT", "subperiodReturns[" + index + "] must be greater than -1.", { field: "subperiodReturns", index });
      }
      return growth.mul(new QuantiFiDecimal(1).add(rate));
    }, new QuantiFiDecimal(1)).minus(1);
  }

  /**
   * Discovers dated money-weighted return (XIRR) candidates after adding the ending portfolio value.
   * Formula ID: INV.MWR.XIRR.DATED. Sources: S17, S01.
   * @param input Signed investor cash flows, ending value, valuation date, and day-count convention.
   * @returns All XIRR candidates and scan diagnostics; no root is silently selected.
   * @remarks Investor contributions are negative and distributions/ending value are positive. All dated flows must be on or before valuationDate.
   */
  public static moneyWeightedReturn(input: MoneyWeightedReturnInput): IrrResult {
    if (!Array.isArray(input.cashFlows) || input.cashFlows.length === 0) {
      throw new QuantiFiError("EMPTY_COLLECTION", "cashFlows must contain at least one investor cash flow.");
    }
    const valuationDate = parseDateOnly(input.valuationDate);
    assertNonNegativeMoney(input.endingValue, "endingValue");
    const entries = input.cashFlows.map((flow, index) => {
      const date = parseDateOnly(flow.date);
      if (date > valuationDate) {
        throw new QuantiFiError("INVALID_ARGUMENT", "cashFlows[" + index + "].date must not be after valuationDate.", { field: "cashFlows[" + index + "].date" });
      }
      return createCashFlow({
        amount: flow.amount,
        timing: { type: "date", date },
      });
    });
    entries.push(createCashFlow({
      amount: input.endingValue,
      timing: { type: "date", date: valuationDate },
      label: "ending portfolio value",
    }));
    const series = CashFlowSeries.create(entries);
    return TimeValueOfMoney.xirr(series, valuationDate, input.dayCountConvention, input.searchOptions);
  }

  /**
   * Calculates the Sharpe ratio from mean portfolio return less a periodic risk-free rate, divided by sample volatility.
   * Formula ID: INV.SHARPE.EX_POST. Sources: S33, S36.
   * @param input Portfolio returns and a risk-free rate on the same periodic basis.
   * @returns Sharpe ratio; no annualization is performed.
   * @remarks Sample standard deviation is used. The caller owns return periodicity, risk-free rate basis, and observation window.
   */
  public static sharpeRatio(input: SharpeRatioInput): QuantiFiDecimalInstance {
    assertReturnSeries(input.portfolioReturns, "portfolioReturns", 2);
    const volatility = standardDeviation(input.portfolioReturns, true);
    if (volatility.isZero()) throw new QuantiFiError("DIVISION_BY_ZERO", "Portfolio return volatility must be greater than zero.");
    return mean(input.portfolioReturns).minus(toDecimal(input.riskFreeRatePerPeriod)).div(volatility);
  }

  /**
   * Calculates the Treynor ratio using systematic risk measured by beta.
   * Formula ID: INV.TREYNOR. Sources: S33, S34.
   * @param input Portfolio returns, periodic risk-free rate, and caller-estimated beta.
   * @returns Excess arithmetic mean return divided by beta.
   * @remarks No annualization or beta estimation is performed.
   */
  public static treynorRatio(input: TreynorRatioInput): QuantiFiDecimalInstance {
    assertReturnSeries(input.portfolioReturns, "portfolioReturns");
    const beta = toDecimal(input.beta);
    if (beta.isZero()) throw new QuantiFiError("DIVISION_BY_ZERO", "beta must not be zero for the Treynor ratio.");
    return mean(input.portfolioReturns).minus(toDecimal(input.riskFreeRatePerPeriod)).div(beta);
  }

  /**
   * Calculates information ratio as mean active return divided by sample tracking error.
   * Formula ID: INV.INFORMATION_RATIO. Source: S36.
   * @param input Aligned portfolio and benchmark return observations.
   * @returns Information ratio; no annualization is performed.
   * @remarks Active returns are arithmetic differences and benchmark periods must align exactly.
   */
  public static informationRatio(input: InformationRatioInput): QuantiFiDecimalInstance {
    if (!Array.isArray(input.portfolioReturns) || !Array.isArray(input.benchmarkReturns)
      || input.portfolioReturns.length !== input.benchmarkReturns.length) {
      throw new QuantiFiError("INVALID_ARGUMENT", "portfolioReturns and benchmarkReturns must be equally sized arrays.");
    }
    assertReturnSeries(input.portfolioReturns, "portfolioReturns", 2);
    const active = input.portfolioReturns.map((value, index) => toDecimal(value).minus(toDecimal(input.benchmarkReturns[index])));
    const trackingError = standardDeviation(active, true);
    if (trackingError.isZero()) throw new QuantiFiError("DIVISION_BY_ZERO", "Tracking error must be greater than zero.");
    return mean(active).div(trackingError);
  }

  /**
   * Calculates Jensen alpha from mean portfolio/market returns and a supplied beta.
   * Formula ID: INV.JENSEN_ALPHA. Sources: S16, S33.
   * @param input Aligned portfolio/market returns, periodic risk-free rate, and beta.
   * @returns Jensen alpha per period as a decimal fraction.
   * @remarks The beta estimate, market proxy, measurement window, and periodicity are caller-owned.
   */
  public static jensenAlpha(input: JensenAlphaInput): QuantiFiDecimalInstance {
    if (!Array.isArray(input.portfolioReturns) || !Array.isArray(input.marketReturns)
      || input.portfolioReturns.length !== input.marketReturns.length) {
      throw new QuantiFiError("INVALID_ARGUMENT", "portfolioReturns and marketReturns must be equally sized arrays.");
    }
    assertReturnSeries(input.portfolioReturns, "portfolioReturns");
    const riskFree = toDecimal(input.riskFreeRatePerPeriod);
    const beta = toDecimal(input.beta);
    const marketPremium = mean(input.marketReturns).minus(riskFree);
    return mean(input.portfolioReturns).minus(riskFree.add(beta.mul(marketPremium)));
  }

  /**
   * Calculates a target-based Sortino ratio with downside deviation over all observations.
   * Formula ID: INV.SORTINO.MAR.POPULATION. Sources: S35, S33.
   * @param input Portfolio return series and explicit minimum acceptable return per period.
   * @returns Mean return above MAR divided by root-mean-square downside shortfall.
   * @remarks Downside deviation is sqrt(sum(min(0, rᵢ − MAR)²) / N); non-downside observations remain in N.
   */
  public static sortinoRatio(input: SortinoRatioInput): QuantiFiDecimalInstance {
    assertReturnSeries(input.portfolioReturns, "portfolioReturns");
    const mar = toDecimal(input.minimumAcceptableReturnPerPeriod);
    const downsideSquares = input.portfolioReturns.reduce<QuantiFiDecimalInstance>((sum, value) => {
      const shortfall = toDecimal(value).minus(mar);
      return shortfall.lt(0) ? sum.add(shortfall.pow(2)) : sum;
    }, new QuantiFiDecimal(0));
    const downsideDeviation = downsideSquares.div(input.portfolioReturns.length).sqrt();
    if (downsideDeviation.isZero()) throw new QuantiFiError("DIVISION_BY_ZERO", "Downside deviation must be greater than zero for the Sortino ratio.");
    return mean(input.portfolioReturns).minus(mar).div(downsideDeviation);
  }


  /** Decomposes ROE into net margin x asset turnover x equity multiplier. Formula ID: INV.DUPONT.ROE.THREE_FACTOR. Source: S15. */
  public static duPontAnalysis(input: DuPontAnalysisInput): DuPontAnalysisResult {
    assertSameCurrency([input.netIncome, input.revenue, input.averageAssets, input.averageEquity]);
    const revenue = moneyToDecimal(input.revenue), assets = moneyToDecimal(input.averageAssets), equity = moneyToDecimal(input.averageEquity);
    if (!revenue.gt(0)) throw new QuantiFiError(revenue.isZero() ? "DIVISION_BY_ZERO" : "INVALID_ARGUMENT", "revenue must be greater than zero.");
    if (!assets.gt(0)) throw new QuantiFiError(assets.isZero() ? "DIVISION_BY_ZERO" : "INVALID_ARGUMENT", "averageAssets must be greater than zero.");
    if (!equity.gt(0)) throw new QuantiFiError(equity.isZero() ? "DIVISION_BY_ZERO" : "INVALID_ARGUMENT", "averageEquity must be greater than zero.");
    const netIncome = moneyToDecimal(input.netIncome);
    return Object.freeze({ netProfitMargin: netIncome.div(revenue), totalAssetTurnover: revenue.div(assets), equityMultiplier: assets.div(equity), returnOnEquity: netIncome.div(equity) });
  }

  /** Prevents instances; use the class's static formula methods instead. */
  private constructor() {}
}
