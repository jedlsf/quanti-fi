import type { DecimalInput } from "../numeric/decimal-input.js";
import type { QuantiFiDecimalInstance } from "../numeric/decimal-context.js";

/** Per-asset return observations; each inner array is one asset's aligned time series. */
export interface AssetReturnSeriesInput {
  readonly assetReturnSeries: readonly (readonly DecimalInput[])[];
  /** Sample covariance/correlation by default; population estimator when false. */
  readonly sample?: boolean;
}

/** Weighted portfolio return series from aligned per-asset observations. */
export interface PortfolioReturnSeriesInput extends AssetReturnSeriesInput {
  readonly weights: readonly DecimalInput[];
}

/** Expected portfolio return from asset-level expected returns and weights. */
export interface ExpectedPortfolioReturnInput {
  readonly weights: readonly DecimalInput[];
  readonly expectedAssetReturns: readonly DecimalInput[];
}

/** Portfolio variance/volatility inputs. */
export interface PortfolioRiskInput {
  readonly weights: readonly DecimalInput[];
  readonly covarianceMatrix: readonly (readonly DecimalInput[])[];
}

/** Tracking error from aligned portfolio and benchmark returns. */
export interface TrackingErrorInput {
  readonly portfolioReturns: readonly DecimalInput[];
  readonly benchmarkReturns: readonly DecimalInput[];
}

/** Portfolio beta against an aligned benchmark return series. */
export interface PortfolioBetaInput extends TrackingErrorInput {}

/** Portfolio marginal/component risk contribution for one asset. */
export interface PortfolioRiskContribution {
  readonly assetIndex: number;
  readonly marginalContributionToVolatility: QuantiFiDecimalInstance;
  readonly componentContributionToVolatility: QuantiFiDecimalInstance;
  readonly percentageContribution: QuantiFiDecimalInstance;
}

/** Individual long/short weight bounds for an optimization variable. */
export interface PortfolioWeightBound {
  readonly minimum: DecimalInput;
  readonly maximum: DecimalInput;
}

/** Mean-variance optimization inputs with full-investment and box-bound constraints. */
export interface MeanVarianceOptimizationInput {
  readonly expectedAssetReturns: readonly DecimalInput[];
  readonly covarianceMatrix: readonly (readonly DecimalInput[])[];
  /** Defaults to long-only bounds [0, 1] for every asset. */
  readonly weightBounds?: readonly PortfolioWeightBound[];
  readonly tolerance?: DecimalInput;
  readonly maxIterations?: number;
}

/** Constrained mean-variance optimization result and convergence diagnostics. */
export interface MeanVarianceOptimizationResult {
  readonly weights: readonly QuantiFiDecimalInstance[];
  readonly expectedReturn: QuantiFiDecimalInstance;
  readonly variance: QuantiFiDecimalInstance;
  readonly volatility: QuantiFiDecimalInstance;
  readonly objectiveValue: QuantiFiDecimalInstance;
  readonly riskAversion: QuantiFiDecimalInstance;
  readonly converged: boolean;
  readonly iterations: number;
}

/** Sampled efficient-frontier points at explicit mean-variance risk-aversion levels. */
export interface MeanVarianceFrontierInput extends Omit<MeanVarianceOptimizationInput, "riskAversion"> {
  readonly riskAversionLevels: readonly DecimalInput[];
}

/** Risk-aversion level and its associated constrained allocation. */
export interface MeanVarianceFrontierPoint {
  readonly riskAversion: QuantiFiDecimalInstance;
  readonly allocation: MeanVarianceOptimizationResult;
}

/** One aligned sector row for single-period Brinson-Fachler attribution. */
export interface BrinsonFachlerSectorInput {
  readonly sector: string;
  readonly portfolioWeight: DecimalInput;
  readonly benchmarkWeight: DecimalInput;
  readonly portfolioReturn: DecimalInput;
  readonly benchmarkReturn: DecimalInput;
}
/** Attribution effects calculated for one sector. */
export interface BrinsonFachlerSectorResult {
  readonly sector: string;
  readonly allocationEffect: QuantiFiDecimalInstance;
  readonly selectionEffect: QuantiFiDecimalInstance;
  readonly interactionEffect: QuantiFiDecimalInstance;
  readonly totalEffect: QuantiFiDecimalInstance;
}
/** Collection of sector inputs used for one-period Brinson-Fachler attribution. */
export interface BrinsonFachlerAttributionInput { readonly sectors: readonly BrinsonFachlerSectorInput[]; }
/** Portfolio-level Brinson-Fachler effects and the attribution reconciliation. */
export interface BrinsonFachlerAttributionResult {
  readonly portfolioReturn: QuantiFiDecimalInstance;
  readonly benchmarkReturn: QuantiFiDecimalInstance;
  readonly activeReturn: QuantiFiDecimalInstance;
  readonly allocationEffect: QuantiFiDecimalInstance;
  readonly selectionEffect: QuantiFiDecimalInstance;
  readonly interactionEffect: QuantiFiDecimalInstance;
  readonly totalAttributionEffect: QuantiFiDecimalInstance;
  readonly reconciliationDifference: QuantiFiDecimalInstance;
  readonly sectors: readonly BrinsonFachlerSectorResult[];
}
