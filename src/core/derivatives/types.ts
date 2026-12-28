import type { MajikMoney } from "@thezelijah/majik-money";
import type { DecimalInput } from "../numeric/decimal-input.js";
import type { QuantiFiDecimalInstance } from "../numeric/decimal-context.js";

/** European option right. */
export type OptionType = "call" | "put";
/** Long/short direction for linear forward and futures contracts. */
export type ContractPosition = "long" | "short";
/** Exercise convention for a recombining CRR tree. */
export type OptionExerciseStyle = "european" | "american";

/** Shared Black-Scholes-Merton European option inputs. */
export interface BlackScholesMertonInput {
  readonly optionType: OptionType;
  readonly spotPrice: MajikMoney;
  readonly strikePrice: MajikMoney;
  /** Continuously compounded annual risk-free rate. */
  readonly riskFreeRate: DecimalInput;
  /** Continuously compounded annual continuous dividend yield. */
  readonly dividendYield: DecimalInput;
  /** Annualized volatility as a decimal fraction. */
  readonly volatility: DecimalInput;
  /** Time to expiry in years. */
  readonly timeToMaturityYears: DecimalInput;
}

/** Black-Scholes-Merton price and model parameters. */
export interface BlackScholesMertonResult {
  readonly optionPrice: MajikMoney;
  readonly d1: QuantiFiDecimalInstance;
  readonly d2: QuantiFiDecimalInstance;
}

/** Analytic Black-Scholes-Merton Greeks with explicit sensitivity units. */
export interface OptionGreeksResult {
  /** Option-value change per one-unit spot-price change. */
  readonly delta: QuantiFiDecimalInstance;
  /** Second derivative of option value with respect to spot price. */
  readonly gamma: QuantiFiDecimalInstance;
  /** Option-currency change for a 1.0 (100 percentage-point) volatility change. */
  readonly vegaPerVolatilityUnit: MajikMoney;
  /** Option-currency change for a 1.0 (100 percentage-point) risk-free-rate change. */
  readonly rhoPerRateUnit: MajikMoney;
  /** Calendar-time-passage theta per year, in the option's currency. */
  readonly thetaPerYear: MajikMoney;
}

/** Implied volatility solver controls. */
export interface ImpliedVolatilityOptions {
  readonly lowerVolatility?: DecimalInput;
  readonly upperVolatility?: DecimalInput;
  readonly tolerance?: DecimalInput;
  readonly maxIterations?: number;
}

/** Market option premium and model inputs for implied volatility. */
export interface ImpliedVolatilityInput extends Omit<BlackScholesMertonInput, "volatility"> {
  readonly marketOptionPrice: MajikMoney;
  readonly solver?: ImpliedVolatilityOptions;
}

/** Implied-volatility value plus model repricing diagnostics. */
export interface ImpliedVolatilityResult {
  readonly impliedVolatility: QuantiFiDecimalInstance;
  readonly modelOptionPrice: MajikMoney;
  /** Currency-rounded model option value less supplied market premium. */
  readonly residual: MajikMoney;
  /** Exact, unrounded model option value less supplied market premium. */
  readonly residualUnrounded: QuantiFiDecimalInstance;
  readonly converged: boolean;
  readonly iterations: number;
  readonly lowerBound: QuantiFiDecimalInstance;
  readonly upperBound: QuantiFiDecimalInstance;
}

/** Option value from a recombining Cox-Ross-Rubinstein binomial tree. */
export interface BinomialOptionInput extends BlackScholesMertonInput {
  readonly steps: number;
  readonly exerciseStyle: OptionExerciseStyle;
}

/** Binomial result with tree convention metadata. */
export interface BinomialOptionResult {
  readonly optionPrice: MajikMoney;
  readonly steps: number;
  readonly exerciseStyle: OptionExerciseStyle;
}

/** Seeded Monte Carlo European option simulation inputs. */
export interface MonteCarloOptionInput extends BlackScholesMertonInput {
  /** Number of terminal-price paths, bounded to keep computation finite. */
  readonly paths: number;
  /** Non-zero unsigned 32-bit seed for deterministic pseudorandom paths. */
  readonly seed: number;
  /** Uses paired Z/-Z paths; requires an even path count. Defaults to true. */
  readonly antitheticVariates?: boolean;
}

/** Monte Carlo estimate, currency-aware sampling error, and deterministic metadata. */
export interface MonteCarloOptionResult {
  readonly optionPrice: MajikMoney;
  /** Currency-rounded standard error of the estimated option price. */
  readonly standardError: MajikMoney;
  /** Unrounded standard error retained for meaningful convergence analysis. */
  readonly standardErrorUnrounded: QuantiFiDecimalInstance;
  readonly paths: number;
  readonly seed: number;
  readonly antitheticVariates: boolean;
}

/** Linear forward/futures payoff at expiry. */
export interface LinearContractPayoffInput {
  readonly position: ContractPosition;
  readonly spotAtMaturity: MajikMoney;
  readonly deliveryPrice: MajikMoney;
  readonly quantity?: DecimalInput;
}

/** Forward/futures fair price using continuous rates/yield or explicit discrete cash distributions. */
export interface ForwardPriceInput {
  readonly spotPrice: MajikMoney;
  readonly riskFreeRate: DecimalInput;
  readonly timeToMaturityYears: DecimalInput;
  /** Exclusive with discreteCashDistributions. */
  readonly continuousYield?: DecimalInput;
  /** Known positive cash distributions paid at their explicit times before maturity. */
  readonly discreteCashDistributions?: readonly {
    readonly timeYears: DecimalInput;
    readonly amount: MajikMoney;
  }[];
}

/** Option intrinsic and time value with an explicit market premium. */
export interface OptionValueComponentsInput {
  readonly optionType: OptionType;
  readonly spotPrice: MajikMoney;
  readonly strikePrice: MajikMoney;
  readonly marketOptionPrice: MajikMoney;
}

/** Intrinsic and time value calculated from the supplied option premium. */
export interface OptionValueComponentsResult {
  readonly intrinsicValue: MajikMoney;
  readonly timeValue: MajikMoney;
}

/** Put-call parity diagnostic for European options with continuous yield. */
export interface PutCallParityInput {
  readonly callPrice: MajikMoney;
  readonly putPrice: MajikMoney;
  readonly spotPrice: MajikMoney;
  readonly strikePrice: MajikMoney;
  readonly riskFreeRate: DecimalInput;
  readonly dividendYield: DecimalInput;
  readonly timeToMaturityYears: DecimalInput;
}

/** One explicit fixed/floating swap accrual period. */
export interface SwapPeriod {
  readonly notional: MajikMoney;
  /** Contractual accrual fraction for this period, e.g. ACT/360 result. */
  readonly accrualFraction: DecimalInput;
  /** Discount factor from the selected discount curve to this payment date. */
  readonly discountFactor: DecimalInput;
  /** Required for floating-leg calculations; caller supplies the observed/forward fixing. */
  readonly forwardRate?: DecimalInput;
}

/** Fixed-leg cash-flow valuation from caller-supplied schedule and discount factors. */
export interface FixedSwapLegInput {
  readonly periods: readonly SwapPeriod[];
  readonly fixedRate: DecimalInput;
}

/** Floating-leg cash-flow valuation from caller-supplied schedule and fixings. */
export interface FloatingSwapLegInput {
  readonly periods: readonly SwapPeriod[];
  readonly spread?: DecimalInput;
}

/** Swap-leg present value and undiscounted cash flows. */
export interface SwapLegValuationResult {
  readonly cashFlows: readonly MajikMoney[];
  readonly presentValue: MajikMoney;
}

/** Par fixed rate solving the fixed leg to the caller-supplied floating-leg value. */
export interface ParSwapRateInput {
  readonly periods: readonly SwapPeriod[];
  readonly floatingLegPresentValue: MajikMoney;
}
