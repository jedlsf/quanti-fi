import type { MajikMoney } from "@thezelijah/majik-money";
import type { DecimalInput } from "../numeric/decimal-input.js";
import type { QuantiFiDecimalInstance } from "../numeric/decimal-context.js";

/** Empirical loss sample for historical or simulation-based VaR. */
export interface EmpiricalValueAtRiskInput {
  /** Signed monetary losses in one currency; positive values represent losses. */
  readonly losses: readonly MajikMoney[];
  readonly confidenceLevel: DecimalInput;
}

/** Parametric normal-loss VaR inputs. */
export interface ParametricValueAtRiskInput {
  readonly meanLoss: MajikMoney;
  readonly standardDeviationLoss: MajikMoney;
  readonly confidenceLevel: DecimalInput;
}

/** Currency-aware value-at-risk estimate with estimator metadata. */
export interface ValueAtRiskResult {
  readonly valueAtRisk: MajikMoney;
  readonly valueAtRiskUnrounded: QuantiFiDecimalInstance;
  readonly confidenceLevel: QuantiFiDecimalInstance;
  readonly estimator: "historical" | "parametric-normal" | "simulation";
  readonly sampleSize?: number;
}

/** Empirical expected shortfall from a discrete loss sample. */
export interface ExpectedShortfallInput extends EmpiricalValueAtRiskInput {}

/** VaR and quantile-integral expected shortfall for the same empirical loss distribution. */
export interface ExpectedShortfallResult {
  readonly valueAtRisk: MajikMoney;
  readonly valueAtRiskUnrounded: QuantiFiDecimalInstance;
  readonly expectedShortfall: MajikMoney;
  readonly expectedShortfallUnrounded: QuantiFiDecimalInstance;
  readonly confidenceLevel: QuantiFiDecimalInstance;
  readonly sampleSize: number;
  /** Fractional number of equally weighted empirical observations in the tail. */
  readonly tailObservationMass: QuantiFiDecimalInstance;
}

/** Positive wealth observations ordered in time for drawdown measurement. */
export interface MaximumDrawdownInput {
  readonly wealthValues: readonly MajikMoney[];
}

/** Maximum peak-to-trough drawdown and its observation indices. */
export interface MaximumDrawdownResult {
  readonly drawdownAmount: MajikMoney;
  readonly drawdownFraction: QuantiFiDecimalInstance;
  readonly peakIndex: number;
  readonly troughIndex: number;
}

/** Downside deviation around a caller-selected minimum acceptable return. */
export interface DownsideDeviationInput {
  readonly returns: readonly DecimalInput[];
  readonly targetReturn: DecimalInput;
}

/** One-factor finite-difference sensitivity inputs. */
export interface OneFactorSensitivityInput {
  readonly baseValue: MajikMoney;
  readonly shockedValue: MajikMoney;
  /** Absolute change in the shocked factor, expressed in caller-selected units. */
  readonly shockSize: DecimalInput;
}

/** One-factor sensitivity in money per full factor-unit change. */
export interface OneFactorSensitivityResult {
  readonly change: MajikMoney;
  readonly sensitivityPerUnit: MajikMoney;
  readonly shockSize: QuantiFiDecimalInstance;
}

/** Monetary P&L sensitivity to one unit change in a named factor. */
export interface RiskFactorExposure {
  readonly factor: string;
  readonly pnlPerUnit: MajikMoney;
}

/** Explicit factor shock. A shock of 0.01 represents a one-percent move when the factor is a decimal rate. */
export interface RiskFactorShock {
  readonly factor: string;
  readonly change: DecimalInput;
}

/** Linear stress test against named factor exposures and explicit shocks. */
export interface LinearStressTestInput {
  readonly baseValue: MajikMoney;
  readonly exposures: readonly RiskFactorExposure[];
  readonly shocks: readonly RiskFactorShock[];
}

/** Monetary impact attributable to one named factor. */
export interface RiskFactorImpact {
  readonly factor: string;
  readonly shock: QuantiFiDecimalInstance;
  readonly pnlChange: MajikMoney;
}

/** Linear stress result with fully itemized factor impacts. */
export interface LinearStressTestResult {
  readonly baseValue: MajikMoney;
  readonly totalChange: MajikMoney;
  readonly stressedValue: MajikMoney;
  readonly factorImpacts: readonly RiskFactorImpact[];
}

/** Named scenario containing explicit factor shocks. */
export interface RiskScenarioInput {
  readonly name: string;
  readonly shocks: readonly RiskFactorShock[];
}

/** Multiple named linear stress scenarios sharing one exposure set. */
export interface ScenarioAnalysisInput {
  readonly baseValue: MajikMoney;
  readonly exposures: readonly RiskFactorExposure[];
  readonly scenarios: readonly RiskScenarioInput[];
}

/** One named scenario and its stress calculation. */
export interface ScenarioAnalysisResult extends LinearStressTestResult {
  readonly name: string;
}

/** Exponentially weighted volatility forecast from ordered per-period returns. */
export interface EwmaVolatilityInput { readonly returns: readonly DecimalInput[]; readonly initialVariance: DecimalInput; readonly decayFactor: DecimalInput; }
/** EWMA result containing the next variance and volatility estimates and observation count. */
export interface EwmaVolatilityResult {
  readonly varianceForecast: QuantiFiDecimalInstance;
  readonly volatilityForecast: QuantiFiDecimalInstance;
  readonly observationsApplied: number;
  readonly decayFactor: QuantiFiDecimalInstance;
}
/** Aligned realized losses and one-period VaR forecasts for unconditional coverage testing. */
export interface ValueAtRiskBacktestInput {
  readonly realizedLosses: readonly MajikMoney[];
  readonly forecastValueAtRisk: readonly MajikMoney[];
  readonly confidenceLevel: DecimalInput;
}
/** Kupiec unconditional-coverage backtest results for aligned VaR forecasts and realized losses. */
export interface ValueAtRiskBacktestResult {
  readonly observationCount: number;
  readonly exceptionCount: number;
  readonly exceptionIndices: readonly number[];
  readonly observedExceptionRate: QuantiFiDecimalInstance;
  readonly expectedExceptionRate: QuantiFiDecimalInstance;
  readonly expectedExceptionCount: QuantiFiDecimalInstance;
  readonly kupiecLikelihoodRatio: QuantiFiDecimalInstance;
  /** Approximate chi-square(1) upper-tail probability using QuantiFi's normal-CDF approximation. */
  readonly kupiecPValueApproximation: QuantiFiDecimalInstance;
}
