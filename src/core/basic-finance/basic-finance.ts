import type { MajikMoney } from "@thezelijah/majik-money";
import { QuantiFiError } from "../errors/quanti-fi-error.js";
import {
  QuantiFiDecimal,
  type QuantiFiDecimalInstance,
} from "../numeric/decimal-context.js";
import { decimalToMoney, moneyToDecimal } from "../numeric/money-adapter.js";
import { toDecimal, type DecimalInput } from "../numeric/decimal-input.js";
import { assertMoney, assertSameCurrency } from "../validation/currency.js";
import { assertPositive } from "../validation/numeric.js";
import {
  effectiveAnnualToContinuous,
  effectiveAnnualToPeriodic,
  effectiveToNominalAnnual,
  continuousToEffectiveAnnual,
  nominalToEffectiveAnnual,
  periodicToEffectiveAnnual,
} from "../rates/rate-conversion.js";

function positiveAccumulationBase(
  rate: DecimalInput,
  field: string,
): QuantiFiDecimalInstance {
  const base = new QuantiFiDecimal(1).add(toDecimal(rate));
  if (!base.gt(0)) {
    throw new QuantiFiError(
      "INVALID_ARGUMENT",
      field + " must be greater than -1.",
      { field },
    );
  }
  return base;
}

/**
 * Basic financial mathematics built on QuantiFi's shared Decimal and MajikMoney kernel.
 *
 * Rates are decimal fractions (0.05 = 5%). Currency calculations retain Decimal
 * precision internally and round only when the result is converted back to MajikMoney.
 */
export class BasicFinance {
  /**
   * Calculates a percentage of a currency amount.
   * Formula: amount = base × rate. Formula ID: BF.PERCENTAGE_OF. Source: S01.
   * @param base Currency amount to use as the percentage base.
   * @param rate Percentage as a decimal fraction.
   * @returns Currency-rounded percentage amount.
   */
  public static percentageOf(base: MajikMoney, rate: DecimalInput): MajikMoney {
    assertMoney(base);
    return decimalToMoney(
      moneyToDecimal(base).mul(toDecimal(rate)),
      base.currency.code,
    );
  }

  /**
   * Calculates relative change from a previous value to a current value.
   * Formula: (current − previous) / previous. Formula ID: BF.PERCENTAGE_CHANGE. Source: S01.
   * @param previous Starting value; must not be zero.
   * @param current Ending value.
   * @returns Relative change as a decimal fraction.
   */
  public static percentageChange(
    previous: DecimalInput,
    current: DecimalInput,
  ): QuantiFiDecimalInstance {
    const start = toDecimal(previous);
    if (start.isZero()) {
      throw new QuantiFiError("DIVISION_BY_ZERO", "previous must not be zero.");
    }
    return toDecimal(current).minus(start).div(start);
  }

  /**
   * Divides one scalar value by another.
   * Formula: numerator / denominator. Formula ID: BF.RATIO.
   * @param numerator Value to divide.
   * @param denominator Non-zero divisor.
   * @returns Unitless ratio.
   */
  public static ratio(
    numerator: DecimalInput,
    denominator: DecimalInput,
  ): QuantiFiDecimalInstance {
    const divisor = toDecimal(denominator);
    if (divisor.isZero()) {
      throw new QuantiFiError(
        "DIVISION_BY_ZERO",
        "denominator must not be zero.",
      );
    }
    return toDecimal(numerator).div(divisor);
  }

  /**
   * Calculates a profit margin from profit and revenue amounts.
   * Formula: profit / revenue. Formula ID: BF.MARGIN.PROFIT. Source: S01.
   * @param profit Profit amount.
   * @param revenue Revenue amount; must be non-zero.
   * @returns Profit margin as a decimal fraction.
   */
  public static margin(
    profit: MajikMoney,
    revenue: MajikMoney,
  ): QuantiFiDecimalInstance {
    assertSameCurrency([profit, revenue]);
    const denominator = moneyToDecimal(revenue);
    if (denominator.isZero()) {
      throw new QuantiFiError("DIVISION_BY_ZERO", "revenue must not be zero.");
    }
    return moneyToDecimal(profit).div(denominator);
  }

  /**
   * Calculates the absolute increase or decrease between two currency values.
   * Formula: final − initial. Formula ID: BF.GROWTH.ABSOLUTE.
   * @param initial Starting value.
   * @param final Ending value.
   * @returns Signed currency difference.
   */
  public static absoluteGrowth(
    initial: MajikMoney,
    final: MajikMoney,
  ): MajikMoney {
    const currencyCode = assertSameCurrency([initial, final]);
    return decimalToMoney(
      moneyToDecimal(final).minus(moneyToDecimal(initial)),
      currencyCode,
    );
  }

  /**
   * Calculates relative growth between two currency values.
   * Formula: (final − initial) / initial. Formula ID: BF.GROWTH.RELATIVE.
   * @param initial Non-zero starting value.
   * @param final Ending value.
   * @returns Relative growth as a decimal fraction.
   */
  public static relativeGrowth(
    initial: MajikMoney,
    final: MajikMoney,
  ): QuantiFiDecimalInstance {
    assertSameCurrency([initial, final]);
    const start = moneyToDecimal(initial);
    if (start.isZero()) {
      throw new QuantiFiError("DIVISION_BY_ZERO", "initial must not be zero.");
    }
    return moneyToDecimal(final).minus(start).div(start);
  }

  /**
   * Applies simple growth over a possibly fractional number of equal periods.
   * Formula: FV = PV × (1 + r × n). Formula ID: BF.GROWTH.SIMPLE. Source: S01.
   * @param principal Starting currency amount.
   * @param periodicRate Simple rate per period as a decimal fraction.
   * @param periods Non-negative elapsed periods.
   * @returns Currency-rounded grown amount.
   */
  public static simpleGrowth(
    principal: MajikMoney,
    periodicRate: DecimalInput,
    periods: DecimalInput,
  ): MajikMoney {
    assertMoney(principal);
    const n = toDecimal(periods);
    if (n.isNegative())
      throw new QuantiFiError(
        "INVALID_ARGUMENT",
        "periods must be zero or greater.",
      );
    const factor = new QuantiFiDecimal(1).add(toDecimal(periodicRate).mul(n));
    return decimalToMoney(
      moneyToDecimal(principal).mul(factor),
      principal.currency.code,
    );
  }

  /**
   * Applies compound growth over a possibly fractional number of equal periods.
   * Formula: FV = PV × (1 + r)^n. Formula ID: BF.GROWTH.COMPOUND. Source: S01.
   * @param principal Starting currency amount.
   * @param periodicRate Effective rate per period as a decimal fraction; must exceed -1.
   * @param periods Non-negative elapsed periods.
   * @returns Currency-rounded grown amount.
   */
  public static compoundGrowth(
    principal: MajikMoney,
    periodicRate: DecimalInput,
    periods: DecimalInput,
  ): MajikMoney {
    assertMoney(principal);
    const n = toDecimal(periods);
    if (n.isNegative())
      throw new QuantiFiError(
        "INVALID_ARGUMENT",
        "periods must be zero or greater.",
      );
    const factor = positiveAccumulationBase(periodicRate, "periodicRate").pow(
      n,
    );
    return decimalToMoney(
      moneyToDecimal(principal).mul(factor),
      principal.currency.code,
    );
  }

  /**
   * Calculates compound annual growth rate over an explicit elapsed period.
   * Formula: CAGR = (ending / beginning)^(1 / periods) − 1. Formula ID: BF.CAGR. Source: S01.
   * @param beginningValue Positive starting value.
   * @param endingValue Positive ending value.
   * @param periods Positive elapsed periods, commonly years.
   * @returns Compound growth rate for the supplied period unit.
   */
  public static cagr(
    beginningValue: DecimalInput,
    endingValue: DecimalInput,
    periods: DecimalInput,
  ): QuantiFiDecimalInstance {
    const beginning = assertPositive(beginningValue, "beginningValue");
    const ending = assertPositive(endingValue, "endingValue");
    const elapsed = assertPositive(periods, "periods");
    return ending
      .div(beginning)
      .pow(new QuantiFiDecimal(1).div(elapsed))
      .minus(1);
  }

  /**
   * Calculates a discount factor for an explicit per-period rate and elapsed period count.
   * Formula: DF = (1 + r)^(-n). Formula ID: BF.DISCOUNT_FACTOR. Source: S01.
   * @param ratePerPeriod Effective discount rate per period; must exceed -1.
   * @param periods Non-negative elapsed periods.
   * @returns Unitless discount factor.
   */
  public static discountFactor(
    ratePerPeriod: DecimalInput,
    periods: DecimalInput,
  ): QuantiFiDecimalInstance {
    const n = toDecimal(periods);
    if (n.isNegative())
      throw new QuantiFiError(
        "INVALID_ARGUMENT",
        "periods must be zero or greater.",
      );
    return positiveAccumulationBase(ratePerPeriod, "ratePerPeriod").pow(
      n.neg(),
    );
  }

  /**
   * Deflates a nominal amount by a constant periodic inflation rate.
   * Formula: real value = nominal value / (1 + inflation)^n. Formula ID: BF.INFLATION_ADJUSTMENT.RATE.
   * @param nominalValue Nominal currency amount.
   * @param inflationRatePerPeriod Inflation rate per period; must exceed -1.
   * @param periods Number of inflation periods elapsed.
   * @returns Currency-rounded value in the base-period purchasing-power unit.
   */
  public static inflationAdjustedValue(
    nominalValue: MajikMoney,
    inflationRatePerPeriod: DecimalInput,
    periods: DecimalInput,
  ): MajikMoney {
    assertMoney(nominalValue);
    const factor = this.discountFactor(inflationRatePerPeriod, periods);
    return decimalToMoney(
      moneyToDecimal(nominalValue).mul(factor),
      nominalValue.currency.code,
    );
  }

  /**
   * Deflates a nominal amount using explicit base and current price indexes.
   * Formula: real value = nominal value × base index / current index. Formula ID: BF.INFLATION_ADJUSTMENT.INDEX.
   * @param nominalValue Nominal currency amount.
   * @param basePriceIndex Price index for the target purchasing-power period; must be positive.
   * @param currentPriceIndex Price index corresponding to the nominal value; must be positive.
   * @returns Currency-rounded value in base-period purchasing power.
   */
  public static inflationAdjustedByIndex(
    nominalValue: MajikMoney,
    basePriceIndex: DecimalInput,
    currentPriceIndex: DecimalInput,
  ): MajikMoney {
    assertMoney(nominalValue);
    const base = assertPositive(basePriceIndex, "basePriceIndex");
    const current = assertPositive(currentPriceIndex, "currentPriceIndex");
    return decimalToMoney(
      moneyToDecimal(nominalValue).mul(base).div(current),
      nominalValue.currency.code,
    );
  }

  /**
   * Converts a nominal return to an exact real return using the Fisher relationship.
   * Formula: 1 + real = (1 + nominal) / (1 + inflation). Formula ID: BF.REAL_RATE.FISHER. Source: S01.
   * @param nominalRate Nominal return/rate as a decimal fraction; must exceed -1.
   * @param inflationRate Inflation rate as a decimal fraction; must exceed -1.
   * @returns Exact real return as a decimal fraction.
   */
  public static realRate(
    nominalRate: DecimalInput,
    inflationRate: DecimalInput,
  ): QuantiFiDecimalInstance {
    const nominalBase = positiveAccumulationBase(nominalRate, "nominalRate");
    const inflationBase = positiveAccumulationBase(
      inflationRate,
      "inflationRate",
    );
    return nominalBase.div(inflationBase).minus(1);
  }

  /**
   * Converts an exact real return and inflation rate to the implied nominal return.
   * Formula: 1 + nominal = (1 + real) × (1 + inflation). Formula ID: BF.NOMINAL_RATE.FISHER. Source: S01.
   * @param realRate Real return as a decimal fraction; must exceed -1.
   * @param inflationRate Inflation rate as a decimal fraction; must exceed -1.
   * @returns Implied nominal return as a decimal fraction.
   */
  public static nominalRate(
    realRate: DecimalInput,
    inflationRate: DecimalInput,
  ): QuantiFiDecimalInstance {
    const realBase = positiveAccumulationBase(realRate, "realRate");
    const inflationBase = positiveAccumulationBase(
      inflationRate,
      "inflationRate",
    );
    return realBase.mul(inflationBase).minus(1);
  }

  /**
   * Converts a nominal annual rate to an effective annual rate.
   * Formula ID: BF.EAR.NOMINAL. Source: S01.
   * @param rate Nominal annual rate as a decimal fraction.
   * @param compoundsPerYear Explicit number of compounding periods per year.
   * @returns Effective annual rate as a decimal fraction.
   */
  public static nominalToEffectiveAnnual(
    rate: DecimalInput,
    compoundsPerYear: number,
  ): QuantiFiDecimalInstance {
    return nominalToEffectiveAnnual(rate, compoundsPerYear);
  }

  /**
   * Converts an effective annual rate to an equivalent nominal annual rate.
   * Formula ID: BF.NOMINAL_FROM_EAR. Source: S01.
   * @param rate Effective annual rate as a decimal fraction.
   * @param compoundsPerYear Explicit number of compounding periods per year.
   * @returns Equivalent nominal annual rate as a decimal fraction.
   */
  public static effectiveToNominalAnnual(
    rate: DecimalInput,
    compoundsPerYear: number,
  ): QuantiFiDecimalInstance {
    return effectiveToNominalAnnual(rate, compoundsPerYear);
  }

  /**
   * Converts an effective annual rate to an effective periodic rate.
   * Formula ID: BF.PERIODIC_FROM_EAR. Source: S01.
   * @param rate Effective annual rate as a decimal fraction.
   * @param periodsPerYear Explicit number of equal periods per year.
   * @returns Effective rate for one period as a decimal fraction.
   */
  public static effectiveAnnualToPeriodic(
    rate: DecimalInput,
    periodsPerYear: number,
  ): QuantiFiDecimalInstance {
    return effectiveAnnualToPeriodic(rate, periodsPerYear);
  }

  /**
   * Converts a periodic effective rate to an effective annual rate.
   * Formula ID: BF.EAR.PERIODIC. Source: S01.
   * @param rate Effective rate per period as a decimal fraction.
   * @param periodsPerYear Explicit number of equal periods per year.
   * @returns Effective annual rate as a decimal fraction.
   */
  public static periodicToEffectiveAnnual(
    rate: DecimalInput,
    periodsPerYear: number,
  ): QuantiFiDecimalInstance {
    return periodicToEffectiveAnnual(rate, periodsPerYear);
  }

  /**
   * Converts a continuously compounded annual rate to an effective annual rate.
   * Formula ID: BF.EAR.CONTINUOUS. Source: S01.
   * @param rate Continuous annual rate as a decimal fraction.
   * @returns Effective annual rate as a decimal fraction.
   */
  public static continuousToEffectiveAnnual(
    rate: DecimalInput,
  ): QuantiFiDecimalInstance {
    return continuousToEffectiveAnnual(rate);
  }

  /**
   * Converts an effective annual rate to an equivalent continuously compounded annual rate.
   * Formula ID: BF.CONTINUOUS_FROM_EAR. Source: S01.
   * @param rate Effective annual rate as a decimal fraction; must exceed -1.
   * @returns Equivalent continuous annual rate as a decimal fraction.
   */
  public static effectiveAnnualToContinuous(
    rate: DecimalInput,
  ): QuantiFiDecimalInstance {
    return effectiveAnnualToContinuous(rate);
  }

  /** Prevents instances; use the class's static formula methods instead. */
  private constructor() {}
}
