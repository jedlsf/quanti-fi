import type { DecimalInput } from "../numeric/decimal-input.js";
import type { QuantiFiDecimalInstance } from "../numeric/decimal-context.js";

/** Seeded pseudorandom sequence inputs. */
export interface SeededSequenceInput {
  /** Non-zero unsigned 32-bit seed. */
  readonly seed: number;
  /** Number of values to generate. */
  readonly count: number;
}

/** Reproducible pseudorandom sequence and generator metadata. */
export interface SeededSequenceResult {
  readonly seed: number;
  readonly values: readonly QuantiFiDecimalInstance[];
}

/** Inputs for a Monte Carlo estimate from independent observations. */
export interface MonteCarloEstimateInput {
  readonly samples: readonly DecimalInput[];
  /** Two-sided normal-approximation confidence level; defaults to 0.95. */
  readonly confidenceLevel?: DecimalInput;
}

/** Monte Carlo estimate with sample variance, standard error, and normal interval. */
export interface MonteCarloEstimateResult {
  readonly estimate: QuantiFiDecimalInstance;
  readonly sampleVariance: QuantiFiDecimalInstance;
  readonly standardError: QuantiFiDecimalInstance;
  readonly lowerConfidenceBound: QuantiFiDecimalInstance;
  readonly upperConfidenceBound: QuantiFiDecimalInstance;
  readonly confidenceLevel: QuantiFiDecimalInstance;
  readonly sampleSize: number;
}

/** Terminal-value simulation under a geometric Brownian motion process. */
export interface GeometricBrownianMotionInput {
  readonly initialValue: DecimalInput;
  readonly annualDrift: DecimalInput;
  readonly annualVolatility: DecimalInput;
  readonly timeHorizonYears: DecimalInput;
  readonly steps: number;
  readonly paths: number;
  readonly seed: number;
  /** Generate adjacent antithetic paths using Z and -Z. Defaults to false. */
  readonly antitheticVariates?: boolean;
}

/** Reproducible terminal outcomes from a geometric Brownian motion simulation. */
export interface GeometricBrownianMotionResult {
  readonly terminalValues: readonly QuantiFiDecimalInstance[];
  readonly paths: number;
  readonly steps: number;
  readonly seed: number;
  readonly antitheticVariates: boolean;
}

/** Ordinary least-squares regression inputs. Rows are observations and columns are predictors. */
export interface OrdinaryLeastSquaresInput {
  readonly observations: readonly (readonly DecimalInput[])[];
  readonly dependentValues: readonly DecimalInput[];
  /** Adds an intercept as the first design-matrix column; defaults to true. */
  readonly includeIntercept?: boolean;
  /** Relative QR rank tolerance; defaults to 1e-20. */
  readonly rankTolerance?: DecimalInput;
}

/** OLS coefficients and fitted diagnostics in original predictor order. */
export interface OrdinaryLeastSquaresResult {
  /** Intercept first when requested, followed by predictors in input-column order. */
  readonly coefficients: readonly QuantiFiDecimalInstance[];
  readonly fittedValues: readonly QuantiFiDecimalInstance[];
  readonly residuals: readonly QuantiFiDecimalInstance[];
  readonly rSquared: QuantiFiDecimalInstance;
  readonly adjustedRSquared: QuantiFiDecimalInstance;
  readonly residualStandardError: QuantiFiDecimalInstance;
  readonly observations: number;
  readonly predictors: number;
  readonly residualDegreesOfFreedom: number;
}

/** Tabulated samples for trapezoidal numerical integration. */
export interface TrapezoidalIntegrationInput {
  readonly x: readonly DecimalInput[];
  readonly y: readonly DecimalInput[];
}

/** Bounded golden-section minimization inputs. */
export interface GoldenSectionMinimizationInput {
  readonly objective: (value: QuantiFiDecimalInstance) => DecimalInput;
  readonly lowerBound: DecimalInput;
  readonly upperBound: DecimalInput;
  readonly tolerance?: DecimalInput;
  readonly maxIterations?: number;
}

/** Minimum estimate with a final bracket and deterministic convergence metadata. */
export interface GoldenSectionMinimizationResult {
  readonly argmin: QuantiFiDecimalInstance;
  readonly minimumValue: QuantiFiDecimalInstance;
  readonly converged: boolean;
  readonly iterations: number;
  readonly lowerBound: QuantiFiDecimalInstance;
  readonly upperBound: QuantiFiDecimalInstance;
}

/** Rolling descriptive-statistics window over equally spaced ordered observations. */
export interface RollingStatisticsInput { readonly observations: readonly DecimalInput[]; readonly windowSize: number; readonly sample?: boolean; }
/** Statistics for one rolling window, with inclusive start and end observation indices. */
export interface RollingStatisticsWindow {
  readonly startIndex: number;
  readonly endIndex: number;
  readonly mean: QuantiFiDecimalInstance;
  readonly variance: QuantiFiDecimalInstance;
  readonly standardDeviation: QuantiFiDecimalInstance;
}
/** Ordered rolling-statistics windows generated from the observation series. */
export interface RollingStatisticsResult { readonly windowSize: number; readonly sample: boolean; readonly windows: readonly RollingStatisticsWindow[]; }
/** Lagged autocorrelation input for one equally spaced observation series. */
export interface AutocorrelationInput { readonly observations: readonly DecimalInput[]; readonly lag: number; }
