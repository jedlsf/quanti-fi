import type { MajikMoney } from "@thezelijah/majik-money";
import { QuantiFiDecimal, type QuantiFiDecimalInstance } from "../numeric/decimal-context.js";
import { toDecimal } from "../numeric/decimal-input.js";
import type { DecimalInput } from "../numeric/decimal-input.js";
import { decimalToMoney, moneyToDecimal } from "../numeric/money-adapter.js";
import { QuantiFiError } from "../errors/quanti-fi-error.js";
import { parseDateOnly } from "../dates/financial-date.js";
import { yearFraction } from "../dates/day-count.js";
import { solveBisection } from "../solvers/root-finding.js";
import { assertMoney, assertSameCurrency } from "../validation/currency.js";
import { assertNonNegativeMoney } from "../financial/money-calculations.js";
import { assertArrayLength, assertWorkWithinLimit, MAX_COLLECTION_LENGTH, MAX_FIXED_INCOME_WORK } from "../validation/resource-limits.js";
import type {
  BondCashFlow, BondPriceInput, BondYieldInput, BondYieldResult, BondYieldSolveOptions,
  CouponAccrualInput, CreateDiscountCurveInput, DiscountCurve, DiscountCurveQuery,
  ForwardRateInput, GenerateBondCashFlowsInput, BondRiskInput, BondRiskResult,
  CurrentYieldInput, YieldToWorstInput, YieldToWorstResult, BondYieldScenarioResult,
  ZeroRateInput, BondDiscountPremiumInput, BondDiscountPremiumResult,
} from "./types.js";

function positiveFrequency(value: number): number {
  if (!Number.isSafeInteger(value) || value < 1 || value > 366) {
    throw new QuantiFiError("INVALID_ARGUMENT", "compoundingFrequency must be a positive safe integer no greater than 366.");
  }
  return value;
}

function positiveDiscountBase(yieldRate: DecimalInput, frequency: number): QuantiFiDecimalInstance {
  const base = new QuantiFiDecimal(1).add(toDecimal(yieldRate).div(frequency));
  if (!base.gt(0)) {
    throw new QuantiFiError("INVALID_ARGUMENT", "Yield must produce a positive periodic accumulation factor.");
  }
  return base;
}

function futureFlowsWithConvention(
  settlementDate: BondPriceInput["settlementDate"],
  cashFlows: readonly BondCashFlow[],
  convention: BondPriceInput["dayCountConvention"],
): readonly { readonly time: QuantiFiDecimalInstance; readonly amount: QuantiFiDecimalInstance }[] {
  parseDateOnly(settlementDate);
  assertArrayLength(cashFlows, "bond cashFlows", MAX_COLLECTION_LENGTH);
  if (cashFlows.length === 0) {
    throw new QuantiFiError("EMPTY_COLLECTION", "cashFlows must contain at least one bond cash flow.");
  }
  const currency = assertSameCurrency(cashFlows.map((flow) => flow.amount));
  const selected = cashFlows.filter((flow) => {
    parseDateOnly(flow.paymentDate);
    return flow.paymentDate > settlementDate;
  }).map((flow) => {
    const amount = assertNonNegativeMoney(flow.amount, "cashFlows.amount");
    if (flow.amount.currency.code !== currency) throw new QuantiFiError("CURRENCY_MISMATCH", "All bond cash flows must use one currency.");
    return { date: flow.paymentDate, amount };
  }).sort((a, b) => a.date.localeCompare(b.date));
  if (selected.length === 0) throw new QuantiFiError("INVALID_ARGUMENT", "At least one bond cash flow must occur after settlementDate.");
  return Object.freeze(selected.map((flow) => Object.freeze({
    time: yearFraction(settlementDate, flow.date, convention),
    amount: flow.amount,
  })));
}

function dirtyPriceDecimal(input: BondPriceInput): { readonly currency: string; readonly amount: QuantiFiDecimalInstance } {
  assertArrayLength(input.cashFlows, "bond cashFlows", MAX_COLLECTION_LENGTH);
  const frequency = positiveFrequency(input.compoundingFrequency);
  const currency = assertSameCurrency(input.cashFlows.map((flow) => flow.amount));
  const flows = futureFlowsWithConvention(input.settlementDate, input.cashFlows, input.dayCountConvention);
  const base = positiveDiscountBase(input.yieldRate, frequency);
  const amount = flows.reduce<QuantiFiDecimalInstance>((total, flow) => (
    total.add(flow.amount.div(base.pow(flow.time.mul(frequency))))
  ), new QuantiFiDecimal(0));
  return Object.freeze({ currency, amount });
}

function solveBondYield(input: BondYieldInput): BondYieldResult {
  assertArrayLength(input.cashFlows, "bond cashFlows", MAX_COLLECTION_LENGTH);
  const options: BondYieldSolveOptions = input.solver ?? {};
  const maxIterations = options.maxIterations ?? 500;
  if (!Number.isSafeInteger(maxIterations) || maxIterations < 1 || maxIterations > 100_000) {
    throw new QuantiFiError("INVALID_ARGUMENT", "Yield solver maxIterations must be between 1 and 100000.");
  }
  assertWorkWithinLimit(input.cashFlows.length * maxIterations, MAX_FIXED_INCOME_WORK, "bond yield pricing");
  const frequency = positiveFrequency(input.compoundingFrequency);
  const market = assertMoney(input.marketPrice);
  const targetCurrency = market.currency.code;
  const marketAmount = assertNonNegativeMoney(market, "marketPrice");
  if (!marketAmount.gt(0)) throw new QuantiFiError("INVALID_ARGUMENT", "marketPrice must be positive.");
  let targetDirty: QuantiFiDecimalInstance;
  if (input.priceBasis === "dirty") {
    if (input.accruedInterest !== undefined) {
      throw new QuantiFiError("INVALID_ARGUMENT", "accruedInterest must be omitted when priceBasis is dirty.");
    }
    targetDirty = marketAmount;
  } else if (input.priceBasis === "clean") {
    if (input.accruedInterest === undefined) {
      throw new QuantiFiError("INVALID_ARGUMENT", "accruedInterest is required for a clean market price.");
    }
    assertSameCurrency([market, input.accruedInterest]);
    targetDirty = marketAmount.add(assertNonNegativeMoney(input.accruedInterest, "accruedInterest"));
  } else {
    throw new QuantiFiError("INVALID_ARGUMENT", "priceBasis must be clean or dirty.");
  }
  const flows = futureFlowsWithConvention(input.settlementDate, input.cashFlows, input.dayCountConvention);
  const flowCurrency = assertSameCurrency(input.cashFlows.map((flow) => flow.amount));
  if (flowCurrency !== targetCurrency) throw new QuantiFiError("CURRENCY_MISMATCH", "Market price and bond cash flows must use the same currency.");
  const lower = toDecimal(options.lowerYield ?? new QuantiFiDecimal(-frequency).add("0.00000001"));
  const upper = toDecimal(options.upperYield ?? 5);
  const tolerance = toDecimal(options.tolerance ?? "1e-12");
  if (!lower.gt(-frequency) || !upper.gt(lower)) {
    throw new QuantiFiError("INVALID_ARGUMENT", "Yield solver bounds must satisfy -compoundingFrequency < lowerYield < upperYield.");
  }
  if (!tolerance.gt(0)) {
    throw new QuantiFiError("INVALID_ARGUMENT", "Yield solver tolerance must be positive.");
  }
  const priceAt = (rate: QuantiFiDecimalInstance): QuantiFiDecimalInstance => {
    const base = new QuantiFiDecimal(1).add(rate.div(frequency));
    if (!base.gt(0)) throw new QuantiFiError("INVALID_ARGUMENT", "Yield trial must produce a positive periodic accumulation factor.");
    return flows.reduce<QuantiFiDecimalInstance>((total, flow) => total.add(flow.amount.div(base.pow(flow.time.mul(frequency)))), new QuantiFiDecimal(0));
  };
  const root = solveBisection((rate) => priceAt(rate).minus(targetDirty), lower, upper, { tolerance, maxIterations });
  const model = priceAt(root.root);
  return Object.freeze({
    yield: root.root,
    modelDirtyPrice: decimalToMoney(model, targetCurrency),
    targetDirtyPrice: decimalToMoney(targetDirty, targetCurrency),
    residual: decimalToMoney(root.residual, targetCurrency),
    residualUnrounded: root.residual,
    converged: root.converged,
    iterations: root.iterations,
    lowerBound: root.lower,
    upperBound: root.upper,
  });
}

function curveDiscountFactor(curve: DiscountCurve, timeYears: QuantiFiDecimalInstance): QuantiFiDecimalInstance {
  if (timeYears.isNegative()) throw new QuantiFiError("INVALID_ARGUMENT", "Curve time must be zero or greater.");
  if (timeYears.isZero()) return new QuantiFiDecimal(1);
  const nodes = curve.nodes;
  const last = nodes[nodes.length - 1];
  if (timeYears.gt(last.timeYears)) throw new QuantiFiError("INVALID_ARGUMENT", "Curve query exceeds the last node; extrapolation is not implicit.");
  const upperIndex = nodes.findIndex((node) => node.timeYears.gte(timeYears));
  const upper = upperIndex < 0 ? last : nodes[upperIndex];
  const lower = upperIndex === 0
    ? { timeYears: new QuantiFiDecimal(0), discountFactor: new QuantiFiDecimal(1) }
    : nodes[upperIndex - 1];
  if (timeYears.eq(upper.timeYears)) return upper.discountFactor;
  if (curve.interpolation === "linear-discount-factor") {
    const weight = timeYears.minus(lower.timeYears).div(upper.timeYears.minus(lower.timeYears));
    return lower.discountFactor.add(upper.discountFactor.minus(lower.discountFactor).mul(weight));
  }
  if (curve.interpolation === "log-linear-discount-factor") {
    const lowerLog = lower.discountFactor.ln();
    const upperLog = upper.discountFactor.ln();
    const weight = timeYears.minus(lower.timeYears).div(upper.timeYears.minus(lower.timeYears));
    return lowerLog.add(upperLog.minus(lowerLog).mul(weight)).exp();
  }
  const lowerZero = lower.timeYears.isZero()
    ? upper.discountFactor.ln().neg().div(upper.timeYears)
    : lower.discountFactor.ln().neg().div(lower.timeYears);
  const upperZero = upper.discountFactor.ln().neg().div(upper.timeYears);
  const weight = timeYears.minus(lower.timeYears).div(upper.timeYears.minus(lower.timeYears));
  const interpolatedZero = lowerZero.add(upperZero.minus(lowerZero).mul(weight));
  return interpolatedZero.mul(timeYears).neg().exp();
}

/**
 * Fixed-income calculations over explicit dated cash flows, caller-selected conventions,
 * supplied discount curves, and QuantiFi's shared day-count and Decimal kernels.
 *
 * This domain does not generate business calendars, infer coupon stubs, bootstrap curves
 * from market quotes, or determine market-specific settlement/holiday rules.
 */
export class FixedIncome {
  /**
   * Calculates coupon interest over an explicit accrual interval.
   * Formula: notional × annual coupon rate × year fraction. Formula ID: FI.COUPON.ACCRUAL. Sources: S20, S21.
   */
  public static couponInterest(input: CouponAccrualInput): MajikMoney {
    assertMoney(input.notional);
    const notional = assertNonNegativeMoney(input.notional, "notional");
    const rate = toDecimal(input.annualCouponRate);
    if (rate.lt(0)) throw new QuantiFiError("INVALID_ARGUMENT", "annualCouponRate must be zero or greater.");
    if (input.settlementDate < input.accrualStartDate) throw new QuantiFiError("INVALID_ARGUMENT", "settlementDate must not precede accrualStartDate.");
    const fraction = yearFraction(input.accrualStartDate, input.settlementDate, input.dayCountConvention);
    return decimalToMoney(notional.mul(rate).mul(fraction), input.notional.currency.code);
  }

  /**
   * Generates coupon plus optional principal cash flows from explicit accrual/payment periods.
   * Formula ID: FI.BOND.CASH_FLOWS. Sources: S20, S21.
   */
  public static generateBondCashFlows(input: GenerateBondCashFlowsInput): readonly BondCashFlow[] {
    assertMoney(input.notional);
    const notional = assertNonNegativeMoney(input.notional, "notional");
    const rate = toDecimal(input.annualCouponRate);
    if (rate.lt(0)) throw new QuantiFiError("INVALID_ARGUMENT", "annualCouponRate must be zero or greater.");
    assertArrayLength(input.periods, "coupon periods", 10_000);
    if (input.periods.length === 0) throw new QuantiFiError("EMPTY_COLLECTION", "periods must be non-empty.");
    let previousEnd: string | undefined;
    let previousPaymentDate: string | undefined;
    const flows = input.periods.map((period, index) => {
      parseDateOnly(period.accrualStartDate);
      parseDateOnly(period.accrualEndDate);
      parseDateOnly(period.paymentDate);
      if (!(period.accrualStartDate < period.accrualEndDate) || period.paymentDate < period.accrualEndDate) {
        throw new QuantiFiError("INVALID_ARGUMENT", "Each coupon period requires increasing accrual dates and paymentDate on/after accrualEndDate.", { index });
      }
      if (previousEnd !== undefined && period.accrualStartDate !== previousEnd) {
        throw new QuantiFiError("INVALID_ARGUMENT", "Coupon periods must be contiguous and ordered.", { index });
      }
      if (previousPaymentDate !== undefined && period.paymentDate < previousPaymentDate) {
        throw new QuantiFiError("INVALID_ARGUMENT", "Coupon payment dates must be non-decreasing.", { index });
      }
      previousEnd = period.accrualEndDate;
      previousPaymentDate = period.paymentDate;
      const fraction = yearFraction(period.accrualStartDate, period.accrualEndDate, input.dayCountConvention);
      const coupon = notional.mul(rate).mul(fraction);
      const principal = period.principalRepayment === undefined
        ? new QuantiFiDecimal(0)
        : assertNonNegativeMoney(period.principalRepayment, "periods.principalRepayment");
      if (period.principalRepayment !== undefined && period.principalRepayment.currency.code !== input.notional.currency.code) {
        throw new QuantiFiError("CURRENCY_MISMATCH", "Principal repayments must use the notional currency.");
      }
      return Object.freeze({
        paymentDate: period.paymentDate,
        amount: decimalToMoney(coupon.add(principal), input.notional.currency.code),
      });
    });
    return Object.freeze(flows);
  }

  /**
   * Calculates accrued coupon interest from the last coupon date to settlement.
   * Formula ID: FI.BOND.ACCRUED_INTEREST. Sources: S20, S21, S22.
   */
  public static accruedInterest(input: CouponAccrualInput): MajikMoney {
    return this.couponInterest(input);
  }

  /**
   * Calculates a bond's dirty (full) price by discounting all post-settlement cash flows.
   * Formula ID: FI.BOND.PRICE.DIRTY. Sources: S20, S21, S22.
   */
  public static dirtyPrice(input: BondPriceInput): MajikMoney {
    const result = dirtyPriceDecimal(input);
    return decimalToMoney(result.amount, result.currency);
  }

  /**
   * Calculates clean price as dirty price less accrued interest.
   * Formula ID: FI.BOND.PRICE.CLEAN. Sources: S20, S21, S22.
   */
  public static cleanPrice(input: BondPriceInput & { readonly accruedInterest: MajikMoney }): MajikMoney {
    const dirty = dirtyPriceDecimal(input);
    assertMoney(input.accruedInterest);
    if (input.accruedInterest.currency.code !== dirty.currency) {
      throw new QuantiFiError("CURRENCY_MISMATCH", "Accrued interest and bond cash flows must use the same currency.");
    }
    const accrued = assertNonNegativeMoney(input.accruedInterest, "accruedInterest");
    return decimalToMoney(dirty.amount.minus(accrued), dirty.currency);
  }

  /**
   * Calculates current yield from annual coupon cash and market price.
   * Formula: annual coupon payment / market price. Formula ID: FI.BOND.YIELD.CURRENT. Sources: S22.
   */
  public static currentYield(input: CurrentYieldInput): QuantiFiDecimalInstance {
    assertSameCurrency([input.annualCouponPayment, input.marketPrice]);
    const price = assertNonNegativeMoney(input.marketPrice, "marketPrice");
    const coupon = assertNonNegativeMoney(input.annualCouponPayment, "annualCouponPayment");
    if (price.isZero()) throw new QuantiFiError("DIVISION_BY_ZERO", "marketPrice must be positive.");
    return coupon.div(price);
  }

  /**
   * Solves a bond's yield to maturity from a clean or dirty market quote.
   * The result exposes all root-bracketing diagnostics; it does not silently report an unconverged estimate.
   * Formula ID: FI.BOND.YTM. Sources: S20, S21, S22.
   */
  public static yieldToMaturity(input: BondYieldInput): BondYieldResult {
    return solveBondYield(input);
  }

  /**
   * Solves yield to a caller-supplied call/redemption cash-flow schedule.
   * Formula ID: FI.BOND.YTC. Sources: S20, S21, S22.
   * @remarks The supplied cash flows must end at the call date and include the call redemption amount.
   */
  public static yieldToCall(input: BondYieldInput): BondYieldResult {
    return solveBondYield(input);
  }

  /**
   * Evaluates every supplied call/maturity schedule and selects the lowest converged yield.
   * Formula ID: FI.BOND.YTW. Sources: S20, S21, S22.
   */
  public static yieldToWorst(input: YieldToWorstInput): YieldToWorstResult {
    assertArrayLength(input.scenarios, "redemption scenarios", 1_000);
    if (input.scenarios.length === 0) throw new QuantiFiError("EMPTY_COLLECTION", "scenarios must be non-empty.");
    const maxIterations = input.solver?.maxIterations ?? 500;
    if (!Number.isSafeInteger(maxIterations) || maxIterations < 1 || maxIterations > 100_000) {
      throw new QuantiFiError("INVALID_ARGUMENT", "Yield solver maxIterations must be between 1 and 100000.");
    }
    let totalCashFlows = 0;
    for (const scenario of input.scenarios) {
      assertArrayLength(scenario.cashFlows, "redemption scenario cashFlows", MAX_COLLECTION_LENGTH);
      totalCashFlows += scenario.cashFlows.length;
    }
    assertWorkWithinLimit(totalCashFlows * maxIterations, MAX_FIXED_INCOME_WORK, "yield-to-worst pricing");
    const labels = new Set<string>();
    const results: BondYieldScenarioResult[] = input.scenarios.map((scenario) => {
      if (typeof scenario.label !== "string" || scenario.label.length > 256 || !scenario.label.trim() || labels.has(scenario.label)) throw new QuantiFiError("INVALID_ARGUMENT", "Each redemption scenario needs a unique non-empty label.");
      labels.add(scenario.label);
      const result = solveBondYield({ ...input, cashFlows: scenario.cashFlows });
      return Object.freeze({ label: scenario.label, result });
    });
    const converged = results.filter((item) => item.result.converged);
    if (converged.length === 0) throw new QuantiFiError("INVALID_ARGUMENT", "No yield-to-worst scenario converged.");
    converged.sort((a, b) => a.result.yield.comparedTo(b.result.yield) ?? 0);
    return Object.freeze({
      selectedLabel: converged[0].label,
      yieldToWorst: converged[0].result.yield,
      scenarios: Object.freeze(results),
    });
  }

  /**
   * Calculates Macaulay duration, modified duration, convexity, and first-order DV01.
   * Formula IDs: FI.DURATION.MACAULAY, FI.DURATION.MODIFIED, FI.CONVEXITY.BOND. Sources: S20, S21.
   */
  public static riskMeasures(input: BondRiskInput): BondRiskResult {
    assertArrayLength(input.cashFlows, "bond cashFlows", MAX_COLLECTION_LENGTH);
    const frequency = positiveFrequency(input.compoundingFrequency);
    const currency = assertSameCurrency(input.cashFlows.map((flow) => flow.amount));
    const flows = futureFlowsWithConvention(input.settlementDate, input.cashFlows, input.dayCountConvention);
    const yieldRate = toDecimal(input.yieldRate);
    const base = positiveDiscountBase(yieldRate, frequency);
    const periods = flows.map((flow) => {
      const discount = base.pow(flow.time.mul(frequency));
      return { time: flow.time, pv: flow.amount.div(discount) };
    });
    const price = periods.reduce<QuantiFiDecimalInstance>((sum, item) => sum.add(item.pv), new QuantiFiDecimal(0));
    if (!price.gt(0)) throw new QuantiFiError("DIVISION_BY_ZERO", "Bond price must be positive for duration and convexity.");
    const weightedTime = periods.reduce<QuantiFiDecimalInstance>((sum, item) => sum.add(item.time.mul(item.pv)), new QuantiFiDecimal(0));
    const macaulay = weightedTime.div(price);
    const modified = macaulay.div(base);
    const convexityNumerator = flows.reduce<QuantiFiDecimalInstance>((sum, flow) => {
      const t = flow.time;
      const exponent = t.mul(frequency);
      const derivativeWeight = t.mul(t.add(new QuantiFiDecimal(1).div(frequency)));
      const term = flow.amount.mul(derivativeWeight).div(base.pow(exponent.add(2)));
      return sum.add(term);
    }, new QuantiFiDecimal(0));
    const convexity = convexityNumerator.div(price);
    const dv01 = price.mul(modified).mul("0.0001");
    return Object.freeze({
      dirtyPrice: decimalToMoney(price, currency),
      macaulayDurationYears: macaulay,
      modifiedDurationYears: modified,
      convexityYearsSquared: convexity,
      dv01: decimalToMoney(dv01, currency),
    });
  }

  /**
   * Creates an immutable discount curve from caller-supplied positive discount factors.
   * Formula ID: FI.CURVE.DISCOUNT. Sources: S20, S21, S41.
   * @remarks Curve bootstrapping, market quote selection, collateral framework, and extrapolation are not inferred.
   */
  public static createDiscountCurve(input: CreateDiscountCurveInput): DiscountCurve {
    parseDateOnly(input.referenceDate);
    if (!["linear-zero-rate", "linear-discount-factor", "log-linear-discount-factor"].includes(input.interpolation)) {
      throw new QuantiFiError("INVALID_ARGUMENT", "Unsupported discount-curve interpolation.");
    }
    assertArrayLength(input.nodes, "discount curve nodes", 10_000);
    if (input.nodes.length === 0) throw new QuantiFiError("EMPTY_COLLECTION", "Discount curve requires at least one node.");
    const nodes = input.nodes.map((node, index) => {
      const timeYears = toDecimal(node.timeYears);
      const discountFactor = toDecimal(node.discountFactor);
      if (!timeYears.gt(0) || !discountFactor.gt(0)) throw new QuantiFiError("INVALID_ARGUMENT", "Curve node time and discount factor must be positive.", { index });
      return Object.freeze({ timeYears, discountFactor });
    });
    for (let index = 1; index < nodes.length; index += 1) {
      if (!nodes[index].timeYears.gt(nodes[index - 1].timeYears)) throw new QuantiFiError("INVALID_ARGUMENT", "Curve nodes must have strictly increasing maturities.");
    }
    return Object.freeze({ referenceDate: input.referenceDate, interpolation: input.interpolation, nodes: Object.freeze(nodes) });
  }

  /**
   * Queries a discount factor at a year fraction, without implicit extrapolation.
   * Formula ID: FI.CURVE.DISCOUNT_FACTOR. Sources: S20, S21.
   */
  public static discountFactor(curve: DiscountCurve, timeYears: DecimalInput): QuantiFiDecimalInstance {
    return curveDiscountFactor(curve, toDecimal(timeYears));
  }

  /**
   * Queries a discount factor at a date using an explicit day-count convention.
   * Formula ID: FI.CURVE.DISCOUNT_FACTOR.DATED. Sources: S20, S21.
   */
  public static discountFactorAtDate(input: DiscountCurveQuery): QuantiFiDecimalInstance {
    const time = yearFraction(input.curve.referenceDate, input.date, input.dayCountConvention);
    return curveDiscountFactor(input.curve, time);
  }

  /**
   * Converts a positive discount factor to a continuously compounded zero rate.
   * Formula: z(T) = -ln(DF)/T. Formula ID: FI.CURVE.ZERO_RATE. Sources: S20, S21.
   */
  public static zeroRate(input: ZeroRateInput): QuantiFiDecimalInstance {
    const discount = toDecimal(input.discountFactor);
    const time = toDecimal(input.timeYears);
    if (!discount.gt(0) || !time.gt(0)) throw new QuantiFiError("INVALID_ARGUMENT", "discountFactor and timeYears must be positive.");
    return discount.ln().neg().div(time);
  }

  /**
   * Calculates the continuously compounded forward rate implied by two discount factors.
   * Formula: f(t1,t2) = ln(DF(t1)/DF(t2))/(t2−t1). Formula ID: FI.CURVE.FORWARD_RATE. Sources: S20, S21.
   */
  public static forwardRate(input: ForwardRateInput): QuantiFiDecimalInstance {
    const start = toDecimal(input.startTimeYears);
    const end = toDecimal(input.endTimeYears);
    if (start.isNegative() || !end.gt(start)) throw new QuantiFiError("INVALID_ARGUMENT", "Forward-rate times must satisfy 0 <= startTimeYears < endTimeYears.");
    const startDf = curveDiscountFactor(input.curve, start);
    const endDf = curveDiscountFactor(input.curve, end);
    return startDf.div(endDf).ln().div(end.minus(start));
  }

  /**
   * Calculates signed discount or premium relative to par.
   * Formula ID: FI.BOND.DISCOUNT_PREMIUM. Sources: S20, S22.
   * @returns Positive amount/percentage for a premium; negative for a discount.
   */
  public static discountOrPremium(input: BondDiscountPremiumInput): BondDiscountPremiumResult {
    const currency = assertSameCurrency([input.marketPrice, input.parValue]);
    const marketPrice = assertNonNegativeMoney(input.marketPrice, "marketPrice");
    const par = assertNonNegativeMoney(input.parValue, "parValue");
    if (!marketPrice.gt(0) || !par.gt(0)) throw new QuantiFiError("INVALID_ARGUMENT", "marketPrice and parValue must be positive.");
    const difference = marketPrice.minus(par);
    return Object.freeze({
      amount: decimalToMoney(difference, currency),
      percentageOfPar: difference.div(par),
    });
  }

  /** Prevents instances; use the class's static formula methods instead. */
  private constructor() {}
}
