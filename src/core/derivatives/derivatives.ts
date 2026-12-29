import type { MajikMoney } from "@thezelijah/majik-money";
import { QuantiFiDecimal, type QuantiFiDecimalInstance } from "../numeric/decimal-context.js";
import { toDecimal, type DecimalInput } from "../numeric/decimal-input.js";
import { decimalToMoney, moneyToDecimal } from "../numeric/money-adapter.js";
import { QuantiFiError } from "../errors/quanti-fi-error.js";
import { normalCumulativeProbability, normalProbabilityDensity } from "../probability/distributions.js";
import { solveBisection } from "../solvers/root-finding.js";
import { assertMoney, assertSameCurrency } from "../validation/currency.js";
import { assertNonNegativeMoney } from "../financial/money-calculations.js";
import type {
  BlackScholesMertonInput, BlackScholesMertonResult, OptionGreeksResult,
  ImpliedVolatilityInput, ImpliedVolatilityResult, BinomialOptionInput,
  BinomialOptionResult, MonteCarloOptionInput, MonteCarloOptionResult, ForwardPriceInput, LinearContractPayoffInput,
  OptionValueComponentsInput, OptionValueComponentsResult, PutCallParityInput, FixedSwapLegInput,
  FloatingSwapLegInput, SwapLegValuationResult, ParSwapRateInput,
} from "./types.js";

function assertOptionType(value: string): void {
  if (value !== "call" && value !== "put") throw new QuantiFiError("INVALID_ARGUMENT", "optionType must be call or put.");
}

function positiveTime(value: DecimalInput): QuantiFiDecimalInstance {
  const time = toDecimal(value);
  if (!time.gt(0)) throw new QuantiFiError("INVALID_ARGUMENT", "timeToMaturityYears must be positive.");
  return time;
}

function positiveVolatility(value: DecimalInput): QuantiFiDecimalInstance {
  const volatility = toDecimal(value);
  if (!volatility.gt(0)) throw new QuantiFiError("INVALID_ARGUMENT", "volatility must be positive.");
  return volatility;
}

function normalPdf(value: DecimalInput): QuantiFiDecimalInstance {
  return normalProbabilityDensity(value);
}

function bsmDecimal(
  input: Omit<BlackScholesMertonInput, "volatility">,
  volatilityInput: DecimalInput,
): { readonly value: QuantiFiDecimalInstance; readonly d1: QuantiFiDecimalInstance; readonly d2: QuantiFiDecimalInstance } {
  assertOptionType(input.optionType);
  const currency = assertSameCurrency([input.spotPrice, input.strikePrice]);
  void currency;
  const spot = assertNonNegativeMoney(input.spotPrice, "spotPrice");
  const strike = assertNonNegativeMoney(input.strikePrice, "strikePrice");
  if (!spot.gt(0) || !strike.gt(0)) throw new QuantiFiError("INVALID_ARGUMENT", "spotPrice and strikePrice must be positive.");
  const time = positiveTime(input.timeToMaturityYears);
  const volatility = positiveVolatility(volatilityInput);
  const rate = toDecimal(input.riskFreeRate);
  const dividend = toDecimal(input.dividendYield);
  const sigmaRootTime = volatility.mul(time.sqrt());
  const d1 = spot.div(strike).ln()
    .add(rate.minus(dividend).add(volatility.pow(2).div(2)).mul(time))
    .div(sigmaRootTime);
  const d2 = d1.minus(sigmaRootTime);
  const discountedSpot = spot.mul(dividend.mul(time).neg().exp());
  const discountedStrike = strike.mul(rate.mul(time).neg().exp());
  const call = discountedSpot.mul(normalCumulativeProbability(d1))
    .minus(discountedStrike.mul(normalCumulativeProbability(d2)));
  const put = discountedStrike.mul(normalCumulativeProbability(d2.neg()))
    .minus(discountedSpot.mul(normalCumulativeProbability(d1.neg())));
  return Object.freeze({ value: input.optionType === "call" ? call : put, d1, d2 });
}

function positivePart(value: QuantiFiDecimalInstance): QuantiFiDecimalInstance {
  return value.gt(0) ? value : new QuantiFiDecimal(0);
}

function intrinsic(optionType: "call" | "put", spot: QuantiFiDecimalInstance, strike: QuantiFiDecimalInstance): QuantiFiDecimalInstance {
  return optionType === "call" ? positivePart(spot.minus(strike)) : positivePart(strike.minus(spot));
}

function createSeededNormalGenerator(seed: number): () => number {
  let state = seed >>> 0;
  return (): number => {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    const first = (state >>> 0) / 4294967296;
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    const second = (state >>> 0) / 4294967296;
    return Math.sqrt(-2 * Math.log(first)) * Math.cos(2 * Math.PI * second);
  };
}

function assertSwapPeriods(periods: readonly { readonly notional: MajikMoney; readonly accrualFraction: DecimalInput; readonly discountFactor: DecimalInput }[]): string {
  if (!Array.isArray(periods) || periods.length === 0) throw new QuantiFiError("EMPTY_COLLECTION", "Swap periods must be non-empty.");
  const currency = assertSameCurrency(periods.map((period) => period.notional));
  periods.forEach((period, index) => {
    assertNonNegativeMoney(period.notional, "periods[" + index + "].notional");
    if (!toDecimal(period.accrualFraction).gt(0)) throw new QuantiFiError("INVALID_ARGUMENT", "Swap accrual fractions must be positive.", { index });
    if (!toDecimal(period.discountFactor).gt(0)) throw new QuantiFiError("INVALID_ARGUMENT", "Swap discount factors must be positive.", { index });
  });
  return currency;
}

/**
 * Derivative valuation and payoff arithmetic using explicit model assumptions,
 * caller-supplied market inputs, and shared QuantiFi Decimal/probability primitives.
 *
 * Model prices are theoretical values, not executable quotes or recommendations.
 * The initial scope does not provide market data, volatility surfaces, exercise calendars,
 * collateral/CSA selection, clearing, margin, or trade execution.
 */
export class Derivatives {
  /**
   * Calculates the discounted forward/futures fair price from continuous carry.
   * Formula: F = S exp((r − q)T). Formula ID: DER.FORWARD.CONTINUOUS_CARRY. Sources: S19, S37.
   * @remarks Futures equals forward only under the deterministic-rate assumption used here.
   */
  public static forwardPrice(input: ForwardPriceInput): MajikMoney {
    assertMoney(input.spotPrice);
    const spot = assertNonNegativeMoney(input.spotPrice, "spotPrice");
    if (!spot.gt(0)) throw new QuantiFiError("INVALID_ARGUMENT", "spotPrice must be positive.");
    const time = toDecimal(input.timeToMaturityYears);
    if (!time.gt(0)) throw new QuantiFiError("INVALID_ARGUMENT", "timeToMaturityYears must be positive.");
    const rate = toDecimal(input.riskFreeRate);
    if (input.continuousYield !== undefined && input.discreteCashDistributions !== undefined) {
      throw new QuantiFiError("INVALID_ARGUMENT", "Specify continuousYield or discreteCashDistributions, not both.");
    }
    let prepaidForward = spot;
    if (input.discreteCashDistributions !== undefined) {
      const currency = assertSameCurrency([input.spotPrice, ...input.discreteCashDistributions.map((item) => item.amount)]);
      void currency;
      const presentValue = input.discreteCashDistributions.reduce<QuantiFiDecimalInstance>((sum, item, index) => {
        const paymentTime = toDecimal(item.timeYears);
        if (paymentTime.isNegative() || paymentTime.gt(time)) throw new QuantiFiError("INVALID_ARGUMENT", "Discrete distributions must occur between valuation and maturity.", { index });
        const amount = assertNonNegativeMoney(item.amount, "discreteCashDistributions.amount");
        return sum.add(amount.mul(rate.mul(paymentTime).neg().exp()));
      }, new QuantiFiDecimal(0));
      prepaidForward = spot.minus(presentValue);
    } else {
      const dividend = toDecimal(input.continuousYield ?? 0);
      prepaidForward = spot.mul(dividend.mul(time).neg().exp());
    }
    if (prepaidForward.lt(0)) throw new QuantiFiError("INVALID_ARGUMENT", "Present value of distributions cannot exceed spot price.");
    return decimalToMoney(prepaidForward.mul(rate.mul(time).exp()), input.spotPrice.currency.code);
  }

  /**
   * Calculates a futures fair price under deterministic continuous rates and carry.
   * Formula ID: DER.FUTURES.CONTINUOUS_CARRY. Sources: S19, S37.
   * @remarks Under the deterministic-rate assumption used by this formula, futures and forward prices coincide.
   */
  public static futuresPrice(input: ForwardPriceInput): MajikMoney {
    return this.forwardPrice(input);
  }

  /**
   * Calculates long or short forward/futures settlement payoff.
   * Formula: long = (spot at maturity − delivery price) × quantity. Formula ID: DER.FORWARD.PAYOFF. Sources: S19, S37.
   */
  public static linearContractPayoff(input: LinearContractPayoffInput): MajikMoney {
    const currency = assertSameCurrency([input.spotAtMaturity, input.deliveryPrice]);
    const spot = moneyToDecimal(input.spotAtMaturity);
    const delivery = moneyToDecimal(input.deliveryPrice);
    const quantity = toDecimal(input.quantity ?? 1);
    if (quantity.lt(0)) throw new QuantiFiError("INVALID_ARGUMENT", "quantity must be zero or greater.");
    const direction = input.position === "long" ? 1 : input.position === "short" ? -1 : undefined;
    if (direction === undefined) throw new QuantiFiError("INVALID_ARGUMENT", "position must be long or short.");
    return decimalToMoney(spot.minus(delivery).mul(quantity).mul(direction), currency);
  }

  /**
   * Calculates call/put intrinsic value and time value from a market option premium.
   * Formula IDs: DER.OPTION.INTRINSIC, DER.OPTION.TIME_VALUE. Sources: S19, S37.
   */
  public static optionValueComponents(input: OptionValueComponentsInput): OptionValueComponentsResult {
    assertOptionType(input.optionType);
    const currency = assertSameCurrency([input.spotPrice, input.strikePrice, input.marketOptionPrice]);
    const spot = moneyToDecimal(input.spotPrice);
    const strike = moneyToDecimal(input.strikePrice);
    const premium = assertNonNegativeMoney(input.marketOptionPrice, "marketOptionPrice");
    const intrinsicValue = intrinsic(input.optionType, spot, strike);
    if (premium.lt(intrinsicValue)) throw new QuantiFiError("INVALID_ARGUMENT", "Market option premium cannot be below intrinsic value.");
    return Object.freeze({
      intrinsicValue: decimalToMoney(intrinsicValue, currency),
      timeValue: decimalToMoney(premium.minus(intrinsicValue), currency),
    });
  }

  /**
   * Prices a European option with the Black-Scholes-Merton model.
   * Formula ID: DER.BSM.EUROPEAN. Sources: S19, S37.
   * @remarks Assumes European exercise, lognormal underlying dynamics, constant volatility and continuous rates/yield.
   */
  public static blackScholesMerton(input: BlackScholesMertonInput): BlackScholesMertonResult {
    const result = bsmDecimal(input, input.volatility);
    return Object.freeze({
      optionPrice: decimalToMoney(result.value, input.spotPrice.currency.code),
      d1: result.d1,
      d2: result.d2,
    });
  }

  /**
   * Calculates analytic Black-Scholes-Merton delta, gamma, theta, vega, and rho.
   * Formula ID: DER.BSM.GREEKS. Sources: S19, S37.
   * @remarks Vega/rho are per 1.0 rate/volatility change. Theta is calendar-time-passage per year.
   */
  public static blackScholesMertonGreeks(input: BlackScholesMertonInput): OptionGreeksResult {
    const result = bsmDecimal(input, input.volatility);
    const spot = moneyToDecimal(input.spotPrice);
    const strike = moneyToDecimal(input.strikePrice);
    const time = positiveTime(input.timeToMaturityYears);
    const volatility = positiveVolatility(input.volatility);
    const rate = toDecimal(input.riskFreeRate);
    const dividend = toDecimal(input.dividendYield);
    const rootTime = time.sqrt();
    const discountDividend = dividend.mul(time).neg().exp();
    const discountRate = rate.mul(time).neg().exp();
    const pdf = normalPdf(result.d1);
    const nd1 = normalCumulativeProbability(result.d1);
    const nMinusD1 = normalCumulativeProbability(result.d1.neg());
    const nd2 = normalCumulativeProbability(result.d2);
    const nMinusD2 = normalCumulativeProbability(result.d2.neg());
    const gamma = discountDividend.mul(pdf).div(spot.mul(volatility).mul(rootTime));
    const vega = spot.mul(discountDividend).mul(pdf).mul(rootTime);
    let delta: QuantiFiDecimalInstance;
    let rho: QuantiFiDecimalInstance;
    let theta: QuantiFiDecimalInstance;
    const diffusion = spot.mul(discountDividend).mul(pdf).mul(volatility).div(rootTime).div(2);
    if (input.optionType === "call") {
      delta = discountDividend.mul(nd1);
      rho = strike.mul(time).mul(discountRate).mul(nd2);
      theta = diffusion.neg()
        .add(dividend.mul(spot).mul(discountDividend).mul(nd1))
        .minus(rate.mul(strike).mul(discountRate).mul(nd2));
    } else if (input.optionType === "put") {
      delta = discountDividend.mul(nd1.minus(1));
      rho = strike.mul(time).mul(discountRate).mul(nMinusD2).neg();
      theta = diffusion.neg()
        .minus(dividend.mul(spot).mul(discountDividend).mul(nMinusD1))
        .add(rate.mul(strike).mul(discountRate).mul(nMinusD2));
    } else {
      throw new QuantiFiError("INVALID_ARGUMENT", "optionType must be call or put.");
    }
    return Object.freeze({
      delta,
      gamma,
      thetaPerYear: decimalToMoney(theta, input.spotPrice.currency.code),
      vegaPerVolatilityUnit: decimalToMoney(vega, input.spotPrice.currency.code),
      rhoPerRateUnit: decimalToMoney(rho, input.spotPrice.currency.code),
    });
  }

  /**
   * Solves Black-Scholes-Merton implied volatility by bounded bisection and reprices the solution.
   * Formula ID: DER.OPTION.IMPLIED_VOLATILITY.BSM. Sources: S19, S37.
   * @remarks Bounds, residual, and convergence are returned. No volatility surface or quote convention is inferred.
   */
  public static impliedVolatility(input: ImpliedVolatilityInput): ImpliedVolatilityResult {
    const currency = assertSameCurrency([input.spotPrice, input.strikePrice, input.marketOptionPrice]);
    const market = assertNonNegativeMoney(input.marketOptionPrice, "marketOptionPrice");
    const spot = moneyToDecimal(input.spotPrice);
    const strike = moneyToDecimal(input.strikePrice);
    const time = positiveTime(input.timeToMaturityYears);
    const rate = toDecimal(input.riskFreeRate);
    const dividend = toDecimal(input.dividendYield);
    const lowerIntrinsic = input.optionType === "call"
      ? positivePart(spot.mul(dividend.mul(time).neg().exp()).minus(strike.mul(rate.mul(time).neg().exp())))
      : positivePart(strike.mul(rate.mul(time).neg().exp()).minus(spot.mul(dividend.mul(time).neg().exp())));
    const upperBound = input.optionType === "call"
      ? spot.mul(dividend.mul(time).neg().exp())
      : strike.mul(rate.mul(time).neg().exp());
    if (market.lt(lowerIntrinsic) || market.gt(upperBound)) {
      throw new QuantiFiError("INVALID_ARGUMENT", "Market option price violates Black-Scholes-Merton no-arbitrage bounds.");
    }
    const lower = toDecimal(input.solver?.lowerVolatility ?? "0.000001");
    const upper = toDecimal(input.solver?.upperVolatility ?? 5);
    const tolerance = toDecimal(input.solver?.tolerance ?? "1e-10");
    const maxIterations = input.solver?.maxIterations ?? 300;
    if (!lower.gt(0) || !upper.gt(lower) || !tolerance.gt(0) || !Number.isSafeInteger(maxIterations) || maxIterations < 1) {
      throw new QuantiFiError("INVALID_ARGUMENT", "Implied-volatility bounds, tolerance, and maxIterations must be positive and ordered.");
    }
    const modelInput = {
      optionType: input.optionType,
      spotPrice: input.spotPrice,
      strikePrice: input.strikePrice,
      riskFreeRate: input.riskFreeRate,
      dividendYield: input.dividendYield,
      timeToMaturityYears: input.timeToMaturityYears,
    };
    const priceAt = (volatility: QuantiFiDecimalInstance): QuantiFiDecimalInstance => bsmDecimal(modelInput, volatility).value;
    const lowerResidual = priceAt(lower).minus(market);
    const upperResidual = priceAt(upper).minus(market);
    if (lowerResidual.gt(0) || upperResidual.lt(0)) throw new QuantiFiError("INVALID_BRACKET", "Implied volatility root is not bracketed by the configured volatility bounds.");
    const solved = solveBisection((volatility) => priceAt(volatility).minus(market), lower, upper, { tolerance, maxIterations });
    const modelPrice = priceAt(solved.root);
    return Object.freeze({
      impliedVolatility: solved.root,
      modelOptionPrice: decimalToMoney(modelPrice, currency),
      residual: decimalToMoney(modelPrice.minus(market), currency),
      residualUnrounded: modelPrice.minus(market),
      converged: solved.converged,
      iterations: solved.iterations,
      lowerBound: solved.lower,
      upperBound: solved.upper,
    });
  }

  /**
   * Estimates a European option price under risk-neutral geometric Brownian motion.
   * Formula ID: DER.OPTION.MONTE_CARLO.GBM. Sources: S19, S37, S40.
   * @remarks Uses deterministic seeded Box-Muller normals and binary64 path arithmetic; optional antithetic paths reduce sampling variance. Returns standard error, not an exact price or market quote.
   */
  public static monteCarloOptionPrice(input: MonteCarloOptionInput): MonteCarloOptionResult {
    assertOptionType(input.optionType);
    const currency = assertSameCurrency([input.spotPrice, input.strikePrice]);
    const spot = assertNonNegativeMoney(input.spotPrice, "spotPrice").toNumber();
    const strike = assertNonNegativeMoney(input.strikePrice, "strikePrice").toNumber();
    if (spot <= 0 || strike <= 0) throw new QuantiFiError("INVALID_ARGUMENT", "spotPrice and strikePrice must be positive.");
    const time = positiveTime(input.timeToMaturityYears).toNumber();
    const volatility = positiveVolatility(input.volatility).toNumber();
    if (!Number.isSafeInteger(input.paths) || input.paths < 100 || input.paths > 1_000_000) {
      throw new QuantiFiError("INVALID_ARGUMENT", "paths must be a safe integer from 100 through 1,000,000.");
    }
    if (!Number.isSafeInteger(input.seed) || input.seed < 1 || input.seed > 0xffffffff) {
      throw new QuantiFiError("INVALID_ARGUMENT", "seed must be a non-zero unsigned 32-bit safe integer.");
    }
    const antitheticVariates = input.antitheticVariates ?? true;
    if (antitheticVariates && input.paths % 2 !== 0) {
      throw new QuantiFiError("INVALID_ARGUMENT", "paths must be even when antitheticVariates is enabled.");
    }
    const rate = toDecimal(input.riskFreeRate).toNumber();
    const dividend = toDecimal(input.dividendYield).toNumber();
    if (![spot, strike, time, volatility, rate, dividend].every(Number.isFinite)) {
      throw new QuantiFiError("INVALID_ARGUMENT", "Monte Carlo inputs must be finite in binary64 range.");
    }
    const drift = (rate - dividend - (volatility * volatility) / 2) * time;
    const diffusion = volatility * Math.sqrt(time);
    const discount = Math.exp(-rate * time);
    if (![drift, diffusion, discount].every(Number.isFinite) || discount <= 0) {
      throw new QuantiFiError("INVALID_ARGUMENT", "Monte Carlo parameters exceed the finite pricing range.");
    }
    const nextNormal = createSeededNormalGenerator(input.seed);
    let independentSamples = 0;
    let mean = 0;
    let sumSquaredDeviations = 0;
    const discountedPayoff = (standardNormal: number): number => {
      const terminalSpot = spot * Math.exp(drift + diffusion * standardNormal);
      if (!Number.isFinite(terminalSpot)) {
        throw new QuantiFiError("INVALID_ARGUMENT", "A simulated terminal price exceeded the finite binary64 range.");
      }
      const payoff = input.optionType === "call"
        ? Math.max(terminalSpot - strike, 0)
        : Math.max(strike - terminalSpot, 0);
      return payoff * discount;
    };
    const addIndependentSample = (sample: number): void => {
      if (!Number.isFinite(sample)) throw new QuantiFiError("INVALID_ARGUMENT", "A simulated discounted payoff was not finite.");
      independentSamples += 1;
      const difference = sample - mean;
      mean += difference / independentSamples;
      sumSquaredDeviations += difference * (sample - mean);
    };
    if (antitheticVariates) {
      for (let path = 0; path < input.paths; path += 2) {
        const normal = nextNormal();
        // An antithetic pair is one independent Monte Carlo observation.
        addIndependentSample((discountedPayoff(normal) + discountedPayoff(-normal)) / 2);
      }
    } else {
      for (let path = 0; path < input.paths; path += 1) {
        addIndependentSample(discountedPayoff(nextNormal()));
      }
    }
    const sampleVariance = independentSamples > 1
      ? Math.max(sumSquaredDeviations / (independentSamples - 1), 0)
      : 0;
    const standardError = Math.sqrt(sampleVariance / independentSamples);
    if (!Number.isFinite(mean) || !Number.isFinite(standardError)) {
      throw new QuantiFiError("INVALID_ARGUMENT", "Monte Carlo estimate or standard error exceeded the finite binary64 range.");
    }
    return Object.freeze({
      optionPrice: decimalToMoney(mean.toString(), currency),
      standardError: decimalToMoney(standardError.toString(), currency),
      standardErrorUnrounded: toDecimal(standardError.toString()),
      paths: input.paths,
      seed: input.seed,
      antitheticVariates,
    });
  }

  /**
   * Calculates a European or American option using a Cox-Ross-Rubinstein binomial tree.
   * Formula ID: DER.OPTION.CRR_TREE. Sources: S40.
   * @remarks Steps are capped at 1,000 to keep deterministic tree work bounded.
   */
  public static binomialOptionPrice(input: BinomialOptionInput): BinomialOptionResult {
    assertOptionType(input.optionType);
    assertSameCurrency([input.spotPrice, input.strikePrice]);
    const spot = assertNonNegativeMoney(input.spotPrice, "spotPrice");
    const strike = assertNonNegativeMoney(input.strikePrice, "strikePrice");
    if (!spot.gt(0) || !strike.gt(0)) throw new QuantiFiError("INVALID_ARGUMENT", "spotPrice and strikePrice must be positive.");
    const time = positiveTime(input.timeToMaturityYears);
    const volatility = positiveVolatility(input.volatility);
    if (!Number.isSafeInteger(input.steps) || input.steps < 1 || input.steps > 1000) throw new QuantiFiError("INVALID_ARGUMENT", "steps must be a safe integer from 1 through 1000.");
    if (input.exerciseStyle !== "european" && input.exerciseStyle !== "american") throw new QuantiFiError("INVALID_ARGUMENT", "exerciseStyle must be european or american.");
    const rate = toDecimal(input.riskFreeRate);
    const dividend = toDecimal(input.dividendYield);
    const dt = time.div(input.steps);
    const up = volatility.mul(dt.sqrt()).exp();
    const down = new QuantiFiDecimal(1).div(up);
    const growth = rate.minus(dividend).mul(dt).exp();
    const probability = growth.minus(down).div(up.minus(down));
    if (probability.lt(0) || probability.gt(1)) throw new QuantiFiError("INVALID_ARGUMENT", "CRR risk-neutral probability is outside [0, 1] for the supplied inputs and step count.");
    const discount = rate.mul(dt).neg().exp();
    let values: QuantiFiDecimalInstance[] = [];
    for (let downMoves = 0; downMoves <= input.steps; downMoves += 1) {
      const terminalSpot = spot.mul(up.pow(input.steps - downMoves)).mul(down.pow(downMoves));
      values.push(intrinsic(input.optionType, terminalSpot, strike));
    }
    for (let step = input.steps - 1; step >= 0; step -= 1) {
      const next: QuantiFiDecimalInstance[] = [];
      for (let downMoves = 0; downMoves <= step; downMoves += 1) {
        const continuation = discount.mul(probability.mul(values[downMoves]).add(new QuantiFiDecimal(1).minus(probability).mul(values[downMoves + 1])));
        if (input.exerciseStyle === "american") {
          const nodeSpot = spot.mul(up.pow(step - downMoves)).mul(down.pow(downMoves));
          const exerciseValue = intrinsic(input.optionType, nodeSpot, strike);
          next.push(continuation.gt(exerciseValue) ? continuation : exerciseValue);
        } else {
          next.push(continuation);
        }
      }
      values = next;
    }
    return Object.freeze({
      optionPrice: decimalToMoney(values[0], input.spotPrice.currency.code),
      steps: input.steps,
      exerciseStyle: input.exerciseStyle,
    });
  }

  /**
   * Calculates the European put-call-parity residual.
   * Formula: C − P − S exp(−qT) + K exp(−rT). Formula ID: DER.OPTION.PUT_CALL_PARITY. Sources: S19, S37.
   */
  public static putCallParityResidual(input: PutCallParityInput): MajikMoney {
    const currency = assertSameCurrency([input.callPrice, input.putPrice, input.spotPrice, input.strikePrice]);
    const time = positiveTime(input.timeToMaturityYears);
    const spot = moneyToDecimal(input.spotPrice);
    const strike = moneyToDecimal(input.strikePrice);
    const expected = spot.mul(toDecimal(input.dividendYield).mul(time).neg().exp())
      .minus(strike.mul(toDecimal(input.riskFreeRate).mul(time).neg().exp()));
    const residual = moneyToDecimal(input.callPrice).minus(moneyToDecimal(input.putPrice)).minus(expected);
    return decimalToMoney(residual, currency);
  }

  /**
   * Values a fixed swap coupon leg and discounts each caller-supplied period cash flow.
   * Formula ID: DER.SWAP.FIXED_LEG. Sources: S20, S21.
   * @remarks Principal exchanges, payment lags, calendars, and collateral discounting remain caller-owned.
   */
  public static fixedSwapLeg(input: FixedSwapLegInput): SwapLegValuationResult {
    const currency = assertSwapPeriods(input.periods);
    const rate = toDecimal(input.fixedRate);
    let pv = new QuantiFiDecimal(0);
    const cashFlows = input.periods.map((period) => {
      const amount = moneyToDecimal(period.notional).mul(rate).mul(toDecimal(period.accrualFraction));
      pv = pv.add(amount.mul(toDecimal(period.discountFactor)));
      return decimalToMoney(amount, currency);
    });
    return Object.freeze({ cashFlows: Object.freeze(cashFlows), presentValue: decimalToMoney(pv, currency) });
  }

  /**
   * Values a floating swap coupon leg using explicit forward/fixing rates and spread.
   * Formula ID: DER.SWAP.FLOATING_LEG. Sources: S20, S21.
   */
  public static floatingSwapLeg(input: FloatingSwapLegInput): SwapLegValuationResult {
    const currency = assertSwapPeriods(input.periods);
    let pv = new QuantiFiDecimal(0);
    const spread = toDecimal(input.spread ?? 0);
    const cashFlows = input.periods.map((period, index) => {
      if (period.forwardRate === undefined) throw new QuantiFiError("INVALID_ARGUMENT", "Every floating swap period requires forwardRate.", { index });
      const amount = moneyToDecimal(period.notional)
        .mul(toDecimal(period.forwardRate).add(spread))
        .mul(toDecimal(period.accrualFraction));
      pv = pv.add(amount.mul(toDecimal(period.discountFactor)));
      return decimalToMoney(amount, currency);
    });
    return Object.freeze({ cashFlows: Object.freeze(cashFlows), presentValue: decimalToMoney(pv, currency) });
  }

  /**
   * Solves the par fixed swap rate from floating-leg PV and fixed-leg discounted annuity.
   * Formula ID: DER.SWAP.PAR_RATE. Sources: S20, S21.
   */
  public static parSwapRate(input: ParSwapRateInput): QuantiFiDecimalInstance {
    const currency = assertSwapPeriods(input.periods);
    assertSameCurrency([input.floatingLegPresentValue, ...input.periods.map((period) => period.notional)]);
    if (input.floatingLegPresentValue.currency.code !== currency) throw new QuantiFiError("CURRENCY_MISMATCH", "Floating-leg PV must use the notional currency.");
    const annuity = input.periods.reduce<QuantiFiDecimalInstance>((sum, period) => (
      sum.add(moneyToDecimal(period.notional).mul(toDecimal(period.accrualFraction)).mul(toDecimal(period.discountFactor)))
    ), new QuantiFiDecimal(0));
    if (!annuity.gt(0)) throw new QuantiFiError("DIVISION_BY_ZERO", "Fixed-leg annuity must be positive.");
    return moneyToDecimal(input.floatingLegPresentValue).div(annuity);
  }

  /** Prevents instances; use the class's static formula methods instead. */
  private constructor() {}
}
