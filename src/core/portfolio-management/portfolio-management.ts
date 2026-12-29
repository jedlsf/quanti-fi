import { QuantiFiDecimal, type QuantiFiDecimalInstance } from "../numeric/decimal-context.js";
import { toDecimal, type DecimalInput } from "../numeric/decimal-input.js";
import { QuantiFiError } from "../errors/quanti-fi-error.js";
import { covariance, correlation, standardDeviation } from "../statistics/statistics.js";
import {
  assertArrayLength, assertWorkWithinLimit, MAX_COLLECTION_LENGTH, MAX_FRONTIER_LEVELS,
  MAX_PORTFOLIO_ASSETS, MAX_PORTFOLIO_SERIES_CELLS, MAX_PORTFOLIO_WORK,
} from "../validation/resource-limits.js";
import type {
  AssetReturnSeriesInput,
  ExpectedPortfolioReturnInput,
  MeanVarianceFrontierInput,
  MeanVarianceFrontierPoint,
  MeanVarianceOptimizationInput,
  MeanVarianceOptimizationResult,
  PortfolioBetaInput,
  PortfolioRiskContribution,
  PortfolioRiskInput,
  PortfolioReturnSeriesInput,
  TrackingErrorInput,
} from "./types.js";

const WEIGHT_TOLERANCE = new QuantiFiDecimal("1e-18");

function assertAssetReturnSeries(input: readonly (readonly DecimalInput[])[]): number {
  assertArrayLength(input, "assetReturnSeries", MAX_PORTFOLIO_ASSETS);
  if (input.length === 0) throw new QuantiFiError("EMPTY_COLLECTION", "At least one asset return series is required.");
  assertArrayLength(input[0], "asset return observations", MAX_COLLECTION_LENGTH);
  const periods = input[0].length;
  if (periods === 0) throw new QuantiFiError("INVALID_ARGUMENT", "Asset return series must have equal non-zero lengths.");
  for (const series of input) {
    assertArrayLength(series, "asset return observations", MAX_COLLECTION_LENGTH);
    if (series.length !== periods) throw new QuantiFiError("INVALID_ARGUMENT", "Asset return series must have equal non-zero lengths.");
  }
  assertWorkWithinLimit(input.length * periods, MAX_PORTFOLIO_SERIES_CELLS, "portfolio return-series input");
  return periods;
}

function assertPortfolioCovarianceWork(assetCount: number, periods: number): void {
  assertWorkWithinLimit(assetCount * assetCount * periods, MAX_PORTFOLIO_WORK, "portfolio covariance estimation");
}

function assertWeights(weights: readonly DecimalInput[], expectedLength?: number): QuantiFiDecimalInstance[] {
  assertArrayLength(weights, "portfolio weights", MAX_PORTFOLIO_ASSETS, 1);
  if (expectedLength !== undefined && weights.length !== expectedLength) throw new QuantiFiError("INVALID_ARGUMENT", "weights must match the asset count.");
  const values = weights.map(toDecimal);
  const total = values.reduce((sum, value) => sum.add(value), new QuantiFiDecimal(0));
  if (total.minus(1).abs().gt(WEIGHT_TOLERANCE)) throw new QuantiFiError("INVALID_ARGUMENT", "Portfolio weights must sum to one.", { total: total.toString() });
  return values;
}

function dot(left: readonly QuantiFiDecimalInstance[], right: readonly QuantiFiDecimalInstance[]): QuantiFiDecimalInstance {
  return left.reduce((sum, value, index) => sum.add(value.mul(right[index])), new QuantiFiDecimal(0));
}

function assertCovarianceMatrix(input: readonly (readonly DecimalInput[])[], size?: number): QuantiFiDecimalInstance[][] {
  assertArrayLength(input, "covariance matrix rows", MAX_PORTFOLIO_ASSETS);
  if (input.length === 0) throw new QuantiFiError("INVALID_MATRIX", "Covariance matrix must be non-empty and square and must match the asset count.");
  for (const row of input) assertArrayLength(row, "covariance matrix row", MAX_PORTFOLIO_ASSETS);
  if ((size !== undefined && input.length !== size) || input.some((row) => row.length !== input.length)) {
    throw new QuantiFiError("INVALID_MATRIX", "Covariance matrix must be non-empty and square and must match the asset count.");
  }
  const matrix = input.map((row) => row.map(toDecimal));
  const maximumDiagonal = matrix.reduce((maximum, row, index) => row[index].abs().gt(maximum) ? row[index].abs() : maximum, new QuantiFiDecimal(0));
  const tolerance = maximumDiagonal.mul("1e-24").add("1e-30");
  for (let row = 0; row < matrix.length; row += 1) {
    if (matrix[row][row].lt(0)) throw new QuantiFiError("INVALID_MATRIX", "Covariance variances must be non-negative.", { row });
    for (let column = row + 1; column < matrix.length; column += 1) {
      if (matrix[row][column].minus(matrix[column][row]).abs().gt(tolerance)) throw new QuantiFiError("INVALID_MATRIX", "Covariance matrix must be symmetric.", { row, column });
    }
  }

  // Semidefinite Cholesky check. Zero pivots are allowed only when the residual
  // entries in that column are also zero within the scale-aware tolerance.
  const lower = Array.from({ length: matrix.length }, () => Array.from({ length: matrix.length }, () => new QuantiFiDecimal(0)));
  for (let row = 0; row < matrix.length; row += 1) {
    for (let column = 0; column <= row; column += 1) {
      let residual = matrix[row][column];
      for (let k = 0; k < column; k += 1) residual = residual.minus(lower[row][k].mul(lower[column][k]));
      if (row === column) {
        if (residual.lt(tolerance.neg())) throw new QuantiFiError("INVALID_MATRIX", "Covariance matrix must be positive semidefinite.", { pivot: row, residual: residual.toString() });
        lower[row][column] = residual.lte(tolerance) ? new QuantiFiDecimal(0) : residual.sqrt();
      } else if (lower[column][column].lte(tolerance.sqrt())) {
        if (residual.abs().gt(tolerance)) throw new QuantiFiError("INVALID_MATRIX", "Covariance matrix is not positive semidefinite.", { row, column });
        lower[row][column] = new QuantiFiDecimal(0);
      } else {
        lower[row][column] = residual.div(lower[column][column]);
      }
    }
  }
  return matrix;
}

function portfolioVariance(weights: readonly QuantiFiDecimalInstance[], covarianceMatrix: readonly (readonly QuantiFiDecimalInstance[])[]): QuantiFiDecimalInstance {
  const covarianceTimesWeights = covarianceMatrix.map((row) => dot(row, weights));
  const result = dot(weights, covarianceTimesWeights);
  if (result.lt(0)) throw new QuantiFiError("INVALID_MATRIX", "Portfolio variance cannot be negative.");
  return result;
}

function projectBoundedSimplex(
  candidate: readonly QuantiFiDecimalInstance[],
  lower: readonly QuantiFiDecimalInstance[],
  upper: readonly QuantiFiDecimalInstance[],
): QuantiFiDecimalInstance[] {
  let lambdaLower = candidate.reduce((minimum, value, index) => {
    const bound = value.minus(upper[index]);
    return bound.lt(minimum) ? bound : minimum;
  }, candidate[0].minus(upper[0]));
  let lambdaUpper = candidate.reduce((maximum, value, index) => {
    const bound = value.minus(lower[index]);
    return bound.gt(maximum) ? bound : maximum;
  }, candidate[0].minus(lower[0]));
  for (let iteration = 0; iteration < 220; iteration += 1) {
    const midpoint = lambdaLower.add(lambdaUpper).div(2);
    const total = candidate.reduce((sum, value, index) => {
      const projected = value.minus(midpoint);
      return sum.add(projected.lt(lower[index]) ? lower[index] : projected.gt(upper[index]) ? upper[index] : projected);
    }, new QuantiFiDecimal(0));
    if (total.gt(1)) lambdaLower = midpoint;
    else lambdaUpper = midpoint;
  }
  const lambda = lambdaLower.add(lambdaUpper).div(2);
  const result = candidate.map((value, index) => {
    const projected = value.minus(lambda);
    return projected.lt(lower[index]) ? lower[index] : projected.gt(upper[index]) ? upper[index] : projected;
  });
  let residual = new QuantiFiDecimal(1).minus(result.reduce((sum, value) => sum.add(value), new QuantiFiDecimal(0)));
  for (let index = 0; index < result.length && !residual.isZero(); index += 1) {
    const capacity = residual.gt(0) ? upper[index].minus(result[index]) : result[index].minus(lower[index]);
    if (capacity.gt(0)) {
      const adjustment = residual.abs().lt(capacity) ? residual : residual.isNegative() ? capacity.neg() : capacity;
      result[index] = result[index].add(adjustment);
      residual = residual.minus(adjustment);
    }
  }
  if (residual.abs().gt("1e-16")) throw new QuantiFiError("INVALID_ARGUMENT", "Portfolio weight bounds do not admit a fully invested allocation.");
  return result;
}

function solveMeanVariance(input: MeanVarianceOptimizationInput, riskAversionInput?: DecimalInput): MeanVarianceOptimizationResult {
  assertArrayLength(input.expectedAssetReturns, "expectedAssetReturns", MAX_PORTFOLIO_ASSETS);
  if (input.expectedAssetReturns.length === 0) throw new QuantiFiError("EMPTY_COLLECTION", "At least one asset is required.");
  const expectedReturns = input.expectedAssetReturns.map(toDecimal);
  const covarianceMatrix = assertCovarianceMatrix(input.covarianceMatrix, expectedReturns.length);
  const riskAversion = toDecimal(riskAversionInput ?? 0);
  if (riskAversion.lt(0)) throw new QuantiFiError("INVALID_ARGUMENT", "riskAversion must be non-negative.");
  const bounds = input.weightBounds;
  if (bounds !== undefined) assertArrayLength(bounds, "weightBounds", MAX_PORTFOLIO_ASSETS);
  if (bounds !== undefined && bounds.length !== expectedReturns.length) throw new QuantiFiError("INVALID_ARGUMENT", "weightBounds must contain one bound per asset.");
  const lower = expectedReturns.map((_, index) => toDecimal(bounds?.[index]?.minimum ?? 0));
  const upper = expectedReturns.map((_, index) => toDecimal(bounds?.[index]?.maximum ?? 1));
  for (let index = 0; index < lower.length; index += 1) {
    if (lower[index].gt(upper[index])) throw new QuantiFiError("INVALID_ARGUMENT", "Each minimum weight must be less than or equal to its maximum.", { index });
  }
  const totalLower = lower.reduce((sum, value) => sum.add(value), new QuantiFiDecimal(0));
  const totalUpper = upper.reduce((sum, value) => sum.add(value), new QuantiFiDecimal(0));
  if (totalLower.gt(1) || totalUpper.lt(1)) throw new QuantiFiError("INVALID_ARGUMENT", "Weight bounds must permit weights summing to one.");
  const tolerance = toDecimal(input.tolerance ?? "1e-12");
  if (!tolerance.gt(0)) throw new QuantiFiError("INVALID_ARGUMENT", "tolerance must be positive.");
  const maxIterations = input.maxIterations ?? 20_000;
  if (!Number.isSafeInteger(maxIterations) || maxIterations < 1 || maxIterations > 100_000) throw new QuantiFiError("INVALID_ARGUMENT", "maxIterations must be an integer between 1 and 100000.");
  assertWorkWithinLimit(expectedReturns.length * expectedReturns.length * maxIterations, MAX_PORTFOLIO_WORK, "mean-variance optimization");

  const lipschitzBound = covarianceMatrix.reduce((maximum, row) => {
    const rowSum = row.reduce((sum, value) => sum.add(value.abs()), new QuantiFiDecimal(0));
    return rowSum.gt(maximum) ? rowSum : maximum;
  }, new QuantiFiDecimal(0)).mul(2);
  const stepSize = lipschitzBound.isZero() ? new QuantiFiDecimal(1) : new QuantiFiDecimal(1).div(lipschitzBound);
  let weights = projectBoundedSimplex(expectedReturns.map(() => new QuantiFiDecimal(1).div(expectedReturns.length)), lower, upper);
  let converged = stepSize.isZero();
  let iterations = 0;

  while (!converged && iterations < maxIterations) {
    const covarianceGradient = covarianceMatrix.map((row) => dot(row, weights).mul(2));
    const candidate = weights.map((weight, index) => weight.minus(covarianceGradient[index].minus(riskAversion.mul(expectedReturns[index])).mul(stepSize)));
    const next = projectBoundedSimplex(candidate, lower, upper);
    const difference = next.reduce((maximum, value, index) => {
      const delta = value.minus(weights[index]).abs();
      return delta.gt(maximum) ? delta : maximum;
    }, new QuantiFiDecimal(0));
    weights = next;
    iterations += 1;
    converged = difference.lte(tolerance);
  }
  const variance = portfolioVariance(weights, covarianceMatrix);
  const expectedReturn = dot(weights, expectedReturns);
  const volatility = variance.sqrt();
  return Object.freeze({
    weights: Object.freeze(weights),
    expectedReturn,
    variance,
    volatility,
    objectiveValue: variance.minus(riskAversion.mul(expectedReturn)),
    riskAversion,
    converged,
    iterations,
  });
}

/** Portfolio return, covariance, risk decomposition, and constrained mean-variance allocation. */
export class PortfolioManagement {
  /**
   * Calculates each period's weighted portfolio return from aligned asset returns.
   * Formula ID: PORT.RETURN.WEIGHTED. Sources: S18, S32.
   */
  public static portfolioReturnSeries(input: PortfolioReturnSeriesInput): readonly QuantiFiDecimalInstance[] {
    assertArrayLength(input.assetReturnSeries, "assetReturnSeries", MAX_PORTFOLIO_ASSETS);
    const assetCount = input.assetReturnSeries.length;
    const weights = assertWeights(input.weights, assetCount);
    const periods = assertAssetReturnSeries(input.assetReturnSeries);
    const returns = input.assetReturnSeries.map((series) => series.map(toDecimal));
    return Object.freeze(Array.from({ length: periods }, (_, period) =>
      returns.reduce((sum, series, asset) => sum.add(weights[asset].mul(series[period])), new QuantiFiDecimal(0)),
    ));
  }

  /**
   * Calculates expected portfolio return as the weighted sum of asset expected returns.
   * Formula ID: PORT.RETURN.EXPECTED. Sources: S18, S32.
   */
  public static expectedPortfolioReturn(input: ExpectedPortfolioReturnInput): QuantiFiDecimalInstance {
    assertArrayLength(input.expectedAssetReturns, "expectedAssetReturns", MAX_PORTFOLIO_ASSETS);
    const expectedReturns = input.expectedAssetReturns.map(toDecimal);
    return dot(assertWeights(input.weights, expectedReturns.length), expectedReturns);
  }

  /**
   * Calculates portfolio variance w'Σw after validating a symmetric positive-semidefinite covariance matrix.
   * Formula ID: PORT.RISK.VARIANCE. Source: S18.
   */
  public static portfolioVariance(input: PortfolioRiskInput): QuantiFiDecimalInstance {
    const covarianceMatrix = assertCovarianceMatrix(input.covarianceMatrix);
    const weights = assertWeights(input.weights, covarianceMatrix.length);
    return portfolioVariance(weights, covarianceMatrix);
  }

  /** Calculates portfolio volatility as the square root of portfolio variance. Formula ID: PORT.RISK.VOLATILITY. */
  public static portfolioVolatility(input: PortfolioRiskInput): QuantiFiDecimalInstance {
    return this.portfolioVariance(input).sqrt();
  }

  /**
   * Estimates the symmetric covariance matrix from aligned asset return observations.
   * Formula ID: PORT.COVARIANCE.MATRIX. Sources: S18, S32.
   * @param input One return series per asset; sample estimation is the default.
   */
  public static covarianceMatrix(input: AssetReturnSeriesInput): readonly (readonly QuantiFiDecimalInstance[])[] {
    const count = assertAssetReturnSeries(input.assetReturnSeries);
    if (count < (input.sample === false ? 1 : 2)) throw new QuantiFiError("INVALID_ARGUMENT", "Asset return series must have enough observations for the selected estimator.");
    assertPortfolioCovarianceWork(input.assetReturnSeries.length, count);
    const observations = input.assetReturnSeries.map((series) => series.map(toDecimal));
    const matrix = observations.map((left) => observations.map((right) => covariance(left, right, input.sample !== false)));
    return Object.freeze(matrix.map((row) => Object.freeze(row)));
  }

  /** Estimates the Pearson correlation matrix from aligned asset return observations. Formula ID: PORT.CORRELATION.MATRIX. */
  public static correlationMatrix(input: AssetReturnSeriesInput): readonly (readonly QuantiFiDecimalInstance[])[] {
    const count = assertAssetReturnSeries(input.assetReturnSeries);
    if (count < 2) throw new QuantiFiError("INVALID_ARGUMENT", "Asset return series must have at least two observations.");
    assertPortfolioCovarianceWork(input.assetReturnSeries.length, count);
    const observations = input.assetReturnSeries.map((series) => series.map(toDecimal));
    const matrix = observations.map((left) => observations.map((right) => correlation(left, right)));
    return Object.freeze(matrix.map((row) => Object.freeze(row)));
  }

  /**
   * Calculates sample tracking error as the standard deviation of aligned active returns.
   * Formula ID: PORT.TRACKING_ERROR. Sources: S33, S36.
   */
  public static trackingError(input: TrackingErrorInput): QuantiFiDecimalInstance {
    assertArrayLength(input.portfolioReturns, "portfolioReturns", MAX_COLLECTION_LENGTH, 2);
    assertArrayLength(input.benchmarkReturns, "benchmarkReturns", MAX_COLLECTION_LENGTH, 2);
    if (input.portfolioReturns.length !== input.benchmarkReturns.length) throw new QuantiFiError("INVALID_ARGUMENT", "Tracking error requires at least two aligned portfolio and benchmark returns.");
    const active = input.portfolioReturns.map((value, index) => toDecimal(value).minus(toDecimal(input.benchmarkReturns[index])));
    return standardDeviation(active, true);
  }

  /** Calculates portfolio beta from sample covariance divided by sample benchmark variance. Formula ID: PORT.BETA. Source: S34. */
  public static portfolioBeta(input: PortfolioBetaInput): QuantiFiDecimalInstance {
    assertArrayLength(input.portfolioReturns, "portfolioReturns", MAX_COLLECTION_LENGTH, 2);
    assertArrayLength(input.benchmarkReturns, "benchmarkReturns", MAX_COLLECTION_LENGTH, 2);
    if (input.portfolioReturns.length !== input.benchmarkReturns.length) throw new QuantiFiError("INVALID_ARGUMENT", "Portfolio beta requires at least two aligned returns.");
    const portfolio = input.portfolioReturns.map(toDecimal);
    const benchmark = input.benchmarkReturns.map(toDecimal);
    const benchmarkVariance = covariance(benchmark, benchmark, true);
    if (benchmarkVariance.isZero()) throw new QuantiFiError("DIVISION_BY_ZERO", "Benchmark return variance must be positive.");
    return covariance(portfolio, benchmark, true).div(benchmarkVariance);
  }

  /**
   * Decomposes portfolio volatility into marginal, component, and percentage risk contributions.
   * Formula ID: PORT.RISK.CONTRIBUTION. Source: S18.
   * @remarks Component contributions sum to portfolio volatility; percentage contributions sum to one, subject to Decimal precision.
   */
  public static riskContributions(input: PortfolioRiskInput): readonly PortfolioRiskContribution[] {
    const covarianceMatrix = assertCovarianceMatrix(input.covarianceMatrix);
    const weights = assertWeights(input.weights, covarianceMatrix.length);
    const variance = portfolioVariance(weights, covarianceMatrix);
    if (variance.isZero()) throw new QuantiFiError("DIVISION_BY_ZERO", "Risk contributions are undefined for a zero-volatility portfolio.");
    const volatility = variance.sqrt();
    const marginal = covarianceMatrix.map((row) => dot(row, weights).div(volatility));
    return Object.freeze(weights.map((weight, index) => {
      const component = weight.mul(marginal[index]);
      return Object.freeze({
        assetIndex: index,
        marginalContributionToVolatility: marginal[index],
        componentContributionToVolatility: component,
        percentageContribution: component.div(volatility),
      });
    }));
  }

  /**
   * Calculates the long-only diversification ratio from weighted asset volatilities and portfolio volatility.
   * Formula ID: PORT.DIVERSIFICATION.RATIO. Source: S18.
   */
  public static diversificationRatio(input: {
    readonly weights: readonly DecimalInput[];
    readonly assetVolatilities: readonly DecimalInput[];
    readonly portfolioVolatility: DecimalInput;
  }): QuantiFiDecimalInstance {
    assertArrayLength(input.assetVolatilities, "assetVolatilities", MAX_PORTFOLIO_ASSETS);
    const weights = assertWeights(input.weights, input.assetVolatilities.length);
    const volatilities = input.assetVolatilities.map(toDecimal);
    if (weights.some((weight) => weight.lt(0)) || volatilities.some((value) => value.lt(0))) throw new QuantiFiError("INVALID_ARGUMENT", "Diversification ratio requires non-negative long-only weights and asset volatilities.");
    const denominator = toDecimal(input.portfolioVolatility);
    if (!denominator.gt(0)) throw new QuantiFiError("DIVISION_BY_ZERO", "portfolioVolatility must be positive.");
    return dot(weights, volatilities).div(denominator);
  }

  /**
   * Solves a fully invested box-constrained mean-variance allocation by projected gradient descent.
   * Formula ID: PORT.OPTIMIZATION.MIN_VARIANCE. Sources: S18, S32.
   * @remarks Default constraints are long-only weights in [0, 1]. Convergence status is always returned.
   */
  public static minimumVariancePortfolio(input: MeanVarianceOptimizationInput): MeanVarianceOptimizationResult {
    return solveMeanVariance(input, 0);
  }

  /**
   * Samples a mean-variance utility frontier across caller-supplied non-negative risk-aversion levels.
   * Formula ID: PORT.EFFICIENT_FRONTIER. Sources: S18, S32.
   * @remarks This is a deterministic, bounded sample of constrained utility optima, not an exhaustive continuous frontier.
   */
  public static meanVarianceFrontier(input: MeanVarianceFrontierInput): readonly MeanVarianceFrontierPoint[] {
    assertArrayLength(input.riskAversionLevels, "riskAversionLevels", MAX_FRONTIER_LEVELS);
    if (input.riskAversionLevels.length === 0) throw new QuantiFiError("EMPTY_COLLECTION", "At least one risk-aversion level is required.");
    assertArrayLength(input.expectedAssetReturns, "expectedAssetReturns", MAX_PORTFOLIO_ASSETS);
    const iterations = input.maxIterations ?? 20_000;
    assertWorkWithinLimit(input.riskAversionLevels.length * input.expectedAssetReturns.length * input.expectedAssetReturns.length * iterations, MAX_PORTFOLIO_WORK, "mean-variance frontier");
    return Object.freeze(input.riskAversionLevels.map((level) => {
      const riskAversion = toDecimal(level);
      if (riskAversion.lt(0)) throw new QuantiFiError("INVALID_ARGUMENT", "risk-aversion levels must be non-negative.");
      const allocation = solveMeanVariance(input, riskAversion);
      return Object.freeze({ riskAversion, allocation });
    }));
  }

  /** Calculates single-period Brinson-Fachler allocation, selection and interaction effects. Formula ID: PORT.ATTRIBUTION.BRINSON_FACHLER. Source: S55. */
  public static brinsonFachlerAttribution(input: import("./types.js").BrinsonFachlerAttributionInput): import("./types.js").BrinsonFachlerAttributionResult {
    assertArrayLength(input.sectors, "attribution sectors", 10_000);
    if (input.sectors.length === 0) throw new QuantiFiError("EMPTY_COLLECTION", "At least one attribution sector is required.");
    const names = new Set<string>();
    let portfolioWeightTotal = new QuantiFiDecimal(0), benchmarkWeightTotal = new QuantiFiDecimal(0), portfolioReturn = new QuantiFiDecimal(0), benchmarkReturn = new QuantiFiDecimal(0);
    const rows = input.sectors.map((sector) => {
      if (sector.sector.trim().length === 0 || names.has(sector.sector)) throw new QuantiFiError("INVALID_ARGUMENT", "Attribution sector names must be non-empty and unique.", { sector: sector.sector });
      names.add(sector.sector);
      const pw = toDecimal(sector.portfolioWeight), bw = toDecimal(sector.benchmarkWeight), pr = toDecimal(sector.portfolioReturn), br = toDecimal(sector.benchmarkReturn);
      if (pw.lt(0) || bw.lt(0)) throw new QuantiFiError("INVALID_ARGUMENT", "Brinson-Fachler weights must be non-negative.");
      portfolioWeightTotal = portfolioWeightTotal.add(pw);
      benchmarkWeightTotal = benchmarkWeightTotal.add(bw);
      portfolioReturn = portfolioReturn.add(pw.mul(pr));
      benchmarkReturn = benchmarkReturn.add(bw.mul(br));
      return { sector: sector.sector, pw, bw, pr, br };
    });
    if (portfolioWeightTotal.minus(1).abs().gt(WEIGHT_TOLERANCE) || benchmarkWeightTotal.minus(1).abs().gt(WEIGHT_TOLERANCE)) {
      throw new QuantiFiError("INVALID_ARGUMENT", "Portfolio and benchmark sector weights must each sum to one.");
    }
    let allocationEffect = new QuantiFiDecimal(0), selectionEffect = new QuantiFiDecimal(0), interactionEffect = new QuantiFiDecimal(0);
    const sectorResults = rows.map((row) => {
      const allocation = row.pw.minus(row.bw).mul(row.br.minus(benchmarkReturn));
      const selection = row.bw.mul(row.pr.minus(row.br));
      const interaction = row.pw.minus(row.bw).mul(row.pr.minus(row.br));
      allocationEffect = allocationEffect.add(allocation);
      selectionEffect = selectionEffect.add(selection);
      interactionEffect = interactionEffect.add(interaction);
      return Object.freeze({ sector: row.sector, allocationEffect: allocation, selectionEffect: selection, interactionEffect: interaction, totalEffect: allocation.add(selection).add(interaction) });
    });
    const activeReturn = portfolioReturn.minus(benchmarkReturn), totalAttributionEffect = allocationEffect.add(selectionEffect).add(interactionEffect);
    return Object.freeze({ portfolioReturn, benchmarkReturn, activeReturn, allocationEffect, selectionEffect, interactionEffect, totalAttributionEffect, reconciliationDifference: activeReturn.minus(totalAttributionEffect), sectors: Object.freeze(sectorResults) });
  }

}