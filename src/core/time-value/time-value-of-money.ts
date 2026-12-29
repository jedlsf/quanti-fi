import type { MajikMoney } from "@thezelijah/majik-money";
import { QuantiFiDecimal, type QuantiFiDecimalInstance } from "../numeric/decimal-context.js";
import { toDecimal, type DecimalInput } from "../numeric/decimal-input.js";
import { decimalToMoney, moneyToDecimal } from "../numeric/money-adapter.js";
import { assertMoney } from "../validation/currency.js";
import { assertPeriod } from "../validation/period.js";
import { QuantiFiError } from "../errors/quanti-fi-error.js";
import { parseDateOnly } from "../dates/financial-date.js";
import type { DayCountConvention } from "../types/financial.js";
import { CashFlowSeries } from "../cash-flow/cash-flow-series.js";
import {
  calculateDatedXnpv,
  calculateIrr,
  calculateMirr,
  calculatePeriodicNpv,
  calculateXirr,
} from "./time-value-calculations.js";
import type { AnnuityTiming, IrrOptions, IrrResult } from "./time-value-types.js";

function assertRate(rate: DecimalInput, field = "rate"): QuantiFiDecimalInstance {
  const value = toDecimal(rate);
  if (value.lte(-1)) {
    throw new QuantiFiError("INVALID_ARGUMENT", field + " must be greater than -1.");
  }
  return value;
}

function assertNonNegativePeriods(periods: number): number {
  return assertPeriod(periods);
}

function assertPositivePeriods(periods: number): number {
  return assertPeriod(periods, { allowZero: false });
}

function monetaryResult(amount: QuantiFiDecimalInstance, currencyCode: string): MajikMoney {
  return decimalToMoney(amount, currencyCode);
}

function annuityPresentFactor(rate: QuantiFiDecimalInstance, periods: number): QuantiFiDecimalInstance {
  if (rate.isZero()) return new QuantiFiDecimal(periods);
  return new QuantiFiDecimal(1).minus(new QuantiFiDecimal(1).add(rate).pow(-periods)).div(rate);
}

function annuityFutureFactor(rate: QuantiFiDecimalInstance, periods: number): QuantiFiDecimalInstance {
  if (rate.isZero()) return new QuantiFiDecimal(periods);
  return new QuantiFiDecimal(1).add(rate).pow(periods).minus(1).div(rate);
}

/**
 * Time-value-of-money formulas using explicit timing, isolated Decimal precision,
 * and MajikMoney only at currency-bearing input and output boundaries.
 */
export class TimeValueOfMoney {
  /**
   * Discounts one future currency amount to the present.
   * Formula: PV = FV / (1 + r)^n. Formula ID: TVM.PV.SINGLE. Sources: S01, S02.
   * @param futureValue Future value.
   * @param discountRatePerPeriod Effective discount rate per period; must exceed -1.
   * @param periods Non-negative safe-integer number of periods.
   * @returns Present value in the original currency.
   */
  public static presentValue(futureValue: MajikMoney, discountRatePerPeriod: DecimalInput, periods: number): MajikMoney {
    assertMoney(futureValue);
    const n = assertNonNegativePeriods(periods);
    const factor = new QuantiFiDecimal(1).add(assertRate(discountRatePerPeriod)).pow(n);
    return monetaryResult(moneyToDecimal(futureValue).div(factor), futureValue.currency.code);
  }

  /**
   * Compounds one present currency amount to a future period.
   * Formula: FV = PV × (1 + r)^n. Formula ID: TVM.FV.SINGLE. Sources: S01, S02.
   * @param presentValue Present value.
   * @param periodicRate Effective growth rate per period; must exceed -1.
   * @param periods Non-negative safe-integer number of periods.
   * @returns Future value in the original currency.
   */
  public static futureValue(presentValue: MajikMoney, periodicRate: DecimalInput, periods: number): MajikMoney {
    assertMoney(presentValue);
    const n = assertNonNegativePeriods(periods);
    const factor = new QuantiFiDecimal(1).add(assertRate(periodicRate)).pow(n);
    return monetaryResult(moneyToDecimal(presentValue).mul(factor), presentValue.currency.code);
  }

  /**
   * Calculates present value of an ordinary annuity with payments at each period end.
   * Formula: PMT × [1 − (1 + r)^−n] / r. Formula ID: TVM.PV.ANNUITY.ORDINARY. Sources: S01, S02.
   * At r = 0, the factor is n.
   * @param payment Equal payment at each period end.
   * @param discountRatePerPeriod Effective rate per period; must exceed -1.
   * @param periods Positive number of payments.
   * @returns Present value in the payment currency.
   */
  public static presentValueOrdinaryAnnuity(payment: MajikMoney, discountRatePerPeriod: DecimalInput, periods: number): MajikMoney {
    assertMoney(payment);
    const n = assertPositivePeriods(periods);
    const factor = annuityPresentFactor(assertRate(discountRatePerPeriod), n);
    return monetaryResult(moneyToDecimal(payment).mul(factor), payment.currency.code);
  }

  /**
   * Calculates future value of an ordinary annuity with payments at each period end.
   * Formula: PMT × [(1 + r)^n − 1] / r. Formula ID: TVM.FV.ANNUITY.ORDINARY. Sources: S01, S02.
   * @param payment Equal payment at each period end.
   * @param periodicRate Effective rate per period; must exceed -1.
   * @param periods Positive number of payments.
   * @returns Future value at the end of the final payment period.
   */
  public static futureValueOrdinaryAnnuity(payment: MajikMoney, periodicRate: DecimalInput, periods: number): MajikMoney {
    assertMoney(payment);
    const n = assertPositivePeriods(periods);
    const factor = annuityFutureFactor(assertRate(periodicRate), n);
    return monetaryResult(moneyToDecimal(payment).mul(factor), payment.currency.code);
  }

  /**
   * Calculates present value of an annuity due with payments at each period start.
   * Formula: PV ordinary annuity × (1 + r). Formula ID: TVM.PV.ANNUITY.DUE. Sources: S01, S02.
   * @param payment Equal payment at each period start.
   * @param discountRatePerPeriod Effective rate per period; must exceed -1.
   * @param periods Positive number of payments.
   * @returns Present value in the payment currency.
   */
  public static presentValueAnnuityDue(payment: MajikMoney, discountRatePerPeriod: DecimalInput, periods: number): MajikMoney {
    assertMoney(payment);
    const n = assertPositivePeriods(periods);
    const rate = assertRate(discountRatePerPeriod);
    return monetaryResult(
      moneyToDecimal(payment).mul(annuityPresentFactor(rate, n)).mul(new QuantiFiDecimal(1).add(rate)),
      payment.currency.code,
    );
  }

  /**
   * Calculates future value of an annuity due with payments at each period start.
   * Formula: FV ordinary annuity × (1 + r). Formula ID: TVM.FV.ANNUITY.DUE. Sources: S01, S02.
   * @param payment Equal payment at each period start.
   * @param periodicRate Effective rate per period; must exceed -1.
   * @param periods Positive number of payments.
   * @returns Future value at the end of the final payment period.
   */
  public static futureValueAnnuityDue(payment: MajikMoney, periodicRate: DecimalInput, periods: number): MajikMoney {
    assertMoney(payment);
    const n = assertPositivePeriods(periods);
    const rate = assertRate(periodicRate);
    return monetaryResult(
      moneyToDecimal(payment).mul(annuityFutureFactor(rate, n)).mul(new QuantiFiDecimal(1).add(rate)),
      payment.currency.code,
    );
  }

  /**
   * Discounts an ordinary or due annuity by an explicit deferral interval.
   * Formula: deferred PV = immediate annuity PV / (1 + r)^d. Formula ID: TVM.PV.ANNUITY.DEFERRED.
   * @param payment Equal payment amount.
   * @param discountRatePerPeriod Effective rate per period; must exceed -1.
   * @param paymentPeriods Positive number of payments.
   * @param deferralPeriods Non-negative number of full periods before the annuity valuation point.
   * @param timing Payment timing: ordinary (period end) or due (period start); defaults to ordinary.
   * @returns Present value at period zero.
   */
  public static presentValueDeferredAnnuity(
    payment: MajikMoney,
    discountRatePerPeriod: DecimalInput,
    paymentPeriods: number,
    deferralPeriods: number,
    timing: AnnuityTiming = "ordinary",
  ): MajikMoney {
    assertMoney(payment);
    const n = assertPositivePeriods(paymentPeriods);
    const deferred = assertNonNegativePeriods(deferralPeriods);
    const rate = assertRate(discountRatePerPeriod);
    const immediate = moneyToDecimal(payment).mul(annuityPresentFactor(rate, n));
    const dueAdjusted = timing === "due" ? immediate.mul(new QuantiFiDecimal(1).add(rate)) : immediate;
    if (timing !== "ordinary" && timing !== "due") {
      throw new QuantiFiError("INVALID_ARGUMENT", "Annuity timing must be ordinary or due.");
    }
    return monetaryResult(dueAdjusted.div(new QuantiFiDecimal(1).add(rate).pow(deferred)), payment.currency.code);
  }

  /**
   * Values a level perpetuity whose first payment arrives one period from now.
   * Formula: PV = PMT / r. Formula ID: TVM.PV.PERPETUITY. Sources: S01, S02.
   * @param payment Constant payment per period.
   * @param discountRatePerPeriod Positive effective rate per period.
   * @returns Present value in the payment currency.
   */
  public static presentValuePerpetuity(payment: MajikMoney, discountRatePerPeriod: DecimalInput): MajikMoney {
    assertMoney(payment);
    const rate = toDecimal(discountRatePerPeriod);
    if (!rate.gt(0)) {
      throw new QuantiFiError("INVALID_ARGUMENT", "Perpetuity discount rate must be positive.");
    }
    return monetaryResult(moneyToDecimal(payment).div(rate), payment.currency.code);
  }

  /**
   * Values a growing perpetuity with the first growing payment one period from now.
   * Formula: PV = C1 / (r − g), with r > g. Formula ID: TVM.PV.PERPETUITY.GROWING. Sources: S01, S02.
   * @param firstPayment Expected payment at the end of period one.
   * @param growthRate Constant per-period payment growth rate; must exceed -1.
   * @param discountRatePerPeriod Discount rate per period; must exceed both -1 and growthRate.
   * @returns Present value in the payment currency.
   */
  public static presentValueGrowingPerpetuity(
    firstPayment: MajikMoney,
    growthRate: DecimalInput,
    discountRatePerPeriod: DecimalInput,
  ): MajikMoney {
    assertMoney(firstPayment);
    const growth = assertRate(growthRate, "growthRate");
    const discount = assertRate(discountRatePerPeriod, "discountRatePerPeriod");
    const spread = discount.minus(growth);
    if (!spread.gt(0)) {
      throw new QuantiFiError("INVALID_ARGUMENT", "Growing perpetuity requires discountRatePerPeriod to exceed growthRate.");
    }
    return monetaryResult(moneyToDecimal(firstPayment).div(spread), firstPayment.currency.code);
  }

  /**
   * Values a finite growing annuity with first payment at period one.
   * Formula: C1/(r−g) × [1 − ((1+g)/(1+r))^n], with the r = g limit handled directly.
   * Formula ID: TVM.PV.ANNUITY.GROWING. Sources: S01, S02.
   * @param firstPayment Payment at the end of period one.
   * @param growthRate Constant per-period payment growth rate; must exceed -1.
   * @param discountRatePerPeriod Discount rate per period; must exceed -1.
   * @param periods Positive number of payments.
   * @returns Present value in the payment currency.
   */
  public static presentValueGrowingAnnuity(
    firstPayment: MajikMoney,
    growthRate: DecimalInput,
    discountRatePerPeriod: DecimalInput,
    periods: number,
  ): MajikMoney {
    assertMoney(firstPayment);
    const n = assertPositivePeriods(periods);
    const growth = assertRate(growthRate, "growthRate");
    const discount = assertRate(discountRatePerPeriod, "discountRatePerPeriod");
    const first = moneyToDecimal(firstPayment);
    const factor = discount.eq(growth)
      ? new QuantiFiDecimal(n).div(new QuantiFiDecimal(1).add(discount))
      : new QuantiFiDecimal(1)
        .minus(new QuantiFiDecimal(1).add(growth).div(new QuantiFiDecimal(1).add(discount)).pow(n))
        .div(discount.minus(growth));
    return monetaryResult(first.mul(factor), firstPayment.currency.code);
  }

  /**
   * Calculates future value at period n of a finite growing annuity.
   * Formula: C1 × [((1+r)^n − (1+g)^n)/(r−g)], with the r = g limit handled directly.
   * Formula ID: TVM.FV.ANNUITY.GROWING. Sources: S01, S02.
   * @param firstPayment Payment at the end of period one.
   * @param growthRate Constant per-period payment growth rate; must exceed -1.
   * @param periodicRate Investment rate per period; must exceed -1.
   * @param periods Positive number of payments.
   * @returns Future value at the end of the final payment period.
   */
  public static futureValueGrowingAnnuity(
    firstPayment: MajikMoney,
    growthRate: DecimalInput,
    periodicRate: DecimalInput,
    periods: number,
  ): MajikMoney {
    assertMoney(firstPayment);
    const n = assertPositivePeriods(periods);
    const growth = assertRate(growthRate, "growthRate");
    const rate = assertRate(periodicRate, "periodicRate");
    const factor = rate.eq(growth)
      ? new QuantiFiDecimal(n).mul(new QuantiFiDecimal(1).add(rate).pow(n - 1))
      : new QuantiFiDecimal(1).add(rate).pow(n)
        .minus(new QuantiFiDecimal(1).add(growth).pow(n))
        .div(rate.minus(growth));
    return monetaryResult(moneyToDecimal(firstPayment).mul(factor), firstPayment.currency.code);
  }

  /**
   * Compounds a present value using a continuously compounded rate.
   * Formula: FV = PV × e^(rt). Formula ID: TVM.FV.CONTINUOUS. Sources: S01, S02.
   * @param presentValue Present currency amount.
   * @param continuousRate Continuously compounded rate per time unit.
   * @param time Elapsed time in the same unit as the rate.
   * @returns Future value in the original currency.
   */
  public static futureValueContinuous(presentValue: MajikMoney, continuousRate: DecimalInput, time: DecimalInput): MajikMoney {
    assertMoney(presentValue);
    const elapsed = toDecimal(time);
    if (elapsed.isNegative()) throw new QuantiFiError("INVALID_ARGUMENT", "time must be zero or greater.");
    const factor = toDecimal(continuousRate).mul(elapsed).exp();
    return monetaryResult(moneyToDecimal(presentValue).mul(factor), presentValue.currency.code);
  }

  /**
   * Discounts a future value using a continuously compounded rate.
   * Formula: PV = FV × e^(−rt). Formula ID: TVM.PV.CONTINUOUS. Sources: S01, S02.
   * @param futureValue Future currency amount.
   * @param continuousRate Continuously compounded rate per time unit.
   * @param time Elapsed time in the same unit as the rate.
   * @returns Present value in the original currency.
   */
  public static presentValueContinuous(futureValue: MajikMoney, continuousRate: DecimalInput, time: DecimalInput): MajikMoney {
    assertMoney(futureValue);
    const elapsed = toDecimal(time);
    if (elapsed.isNegative()) throw new QuantiFiError("INVALID_ARGUMENT", "time must be zero or greater.");
    const factor = toDecimal(continuousRate).mul(elapsed).neg().exp();
    return monetaryResult(moneyToDecimal(futureValue).mul(factor), futureValue.currency.code);
  }

  /**
   * Calculates periodic net present value. The supplied series must use period indexes
   * and period zero is always included. Formula ID: TVM.NPV.PERIODIC. Sources: S01, S02.
   * @param cashFlows Signed period-based cash-flow series.
   * @param discountRatePerPeriod Effective rate per period; must exceed -1.
   * @returns NPV in the series currency.
   */
  public static netPresentValue(cashFlows: CashFlowSeries, discountRatePerPeriod: DecimalInput): MajikMoney {
    return calculatePeriodicNpv(cashFlows, discountRatePerPeriod);
  }

  /**
   * Calculates dated net present value using an explicit valuation date and year-fraction basis.
   * Formula: XNPV = Σ CFᵢ / (1 + r)^τᵢ. Formula ID: TVM.XNPV.DATED. Sources: S01, S02.
   * @param cashFlows Date-based signed cash-flow series.
   * @param annualDiscountRate Effective annual discount rate; must exceed -1.
   * @param valuationDate Explicit base/valuation date in YYYY-MM-DD form.
   * @param dayCountConvention Explicit year-fraction convention; no default is inferred.
   * @returns XNPV in the series currency.
   */
  public static xnpv(
    cashFlows: CashFlowSeries,
    annualDiscountRate: DecimalInput,
    valuationDate: string,
    dayCountConvention: DayCountConvention,
  ): MajikMoney {
    parseDateOnly(valuationDate);
    return calculateDatedXnpv(cashFlows, annualDiscountRate, valuationDate, dayCountConvention);
  }

  /**
   * Discovers periodic IRR roots in a bounded rate interval and returns all candidates.
   * Formula ID: TVM.IRR.PERIODIC. Sources: S01, S02.
   * @param cashFlows Period-based signed cash-flow series.
   * @param options Optional search bounds, scan density, tolerance, and iteration cap.
   * @returns Immutable candidate roots and search diagnostics; no arbitrary root is selected.
   */
  public static irr(cashFlows: CashFlowSeries, options: IrrOptions = {}): IrrResult {
    return calculateIrr(cashFlows, options);
  }

  /**
   * Discovers dated XIRR roots in a bounded annual-rate interval.
   * Formula ID: TVM.XIRR.DATED. Sources: S01, S02.
   * @param cashFlows Date-based signed cash-flow series.
   * @param valuationDate Explicit date anchoring the year fractions.
   * @param dayCountConvention Explicit day-count convention for annualized elapsed time.
   * @param options Optional search bounds, scan density, tolerance, and iteration cap.
   * @returns Immutable candidate roots and search diagnostics; even-multiplicity roots may be missed by the scan.
   */
  public static xirr(
    cashFlows: CashFlowSeries,
    valuationDate: string,
    dayCountConvention: DayCountConvention,
    options: IrrOptions = {},
  ): IrrResult {
    return calculateXirr(cashFlows, valuationDate, dayCountConvention, options);
  }

  /**
   * Calculates modified internal rate of return using separate finance and reinvestment rates.
   * Formula ID: TVM.MIRR.PERIODIC. Sources: S01, S02.
   * @param cashFlows Period-based signed cash-flow series.
   * @param financeRate Rate used to discount negative cash flows to period zero.
   * @param reinvestmentRate Rate used to compound positive cash flows to the terminal period.
   * @returns Modified internal rate of return as a decimal fraction.
   */
  public static mirr(
    cashFlows: CashFlowSeries,
    financeRate: DecimalInput,
    reinvestmentRate: DecimalInput,
  ): QuantiFiDecimalInstance {
    return calculateMirr(cashFlows, financeRate, reinvestmentRate);
  }

  /** Prevents instances; use the class's static formula methods instead. */
  private constructor() {}
}
