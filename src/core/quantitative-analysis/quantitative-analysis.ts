import { QuantiFiDecimal, type QuantiFiDecimalInstance } from "../numeric/decimal-context.js";
import { toDecimal, type DecimalInput } from "../numeric/decimal-input.js";
import { QuantiFiError } from "../errors/quanti-fi-error.js";
import { mean, variance } from "../statistics/statistics.js";
import { normalCumulativeProbability as sharedNormalCumulativeProbability, normalProbabilityDensity } from "../probability/distributions.js";
import { solveBisection } from "../solvers/root-finding.js";
import type {
  GeometricBrownianMotionInput,
  GeometricBrownianMotionResult,
  GoldenSectionMinimizationInput,
  GoldenSectionMinimizationResult,
  MonteCarloEstimateInput,
  MonteCarloEstimateResult,
  OrdinaryLeastSquaresInput,
  OrdinaryLeastSquaresResult,
  SeededSequenceInput,
  SeededSequenceResult,
  TrapezoidalIntegrationInput,
} from "./types.js";

function assertCount(value: number, field: string, minimum = 1, maximum = 1_000_000): number {
  if (!Number.isSafeInteger(value) || value < minimum || value > maximum) {
    throw new QuantiFiError("INVALID_ARGUMENT", field + " must be an integer between " + minimum + " and " + maximum + ".", { field, value, minimum, maximum });
  }
  return value;
}

function assertSeed(seed: number): number {
  if (!Number.isSafeInteger(seed) || seed <= 0 || seed > 0xffff_ffff) {
    throw new QuantiFiError("INVALID_ARGUMENT", "seed must be a non-zero unsigned 32-bit integer.", { seed });
  }
  return seed >>> 0;
}

function uniformGenerator(seed: number): () => number {
  let state = assertSeed(seed);
  return () => {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    state >>>= 0;
    return (state + 0.5) / 4_294_967_296;
  };
}

function normalGenerator(seed: number): () => number {
  const uniform = uniformGenerator(seed);
  let spare: number | undefined;
  return () => {
    if (spare !== undefined) {
      const value = spare;
      spare = undefined;
      return value;
    }
    const radius = Math.sqrt(-2 * Math.log(uniform()));
    const angle = 2 * Math.PI * uniform();
    spare = radius * Math.sin(angle);
    return radius * Math.cos(angle);
  };
}

function assertFiniteNumber(value: number, field: string): number {
  if (!Number.isFinite(value)) {
    throw new QuantiFiError("NON_FINITE_NUMBER", field + " produced a non-finite binary64 result.", { field });
  }
  return value;
}

function dot(left: readonly QuantiFiDecimalInstance[], right: readonly QuantiFiDecimalInstance[]): QuantiFiDecimalInstance {
  return left.reduce((sum, value, index) => sum.add(value.mul(right[index])), new QuantiFiDecimal(0));
}

/** Statistical distributions, deterministic simulation, regression, and numerical methods. */
export class QuantitativeAnalysis {
  /**
   * Evaluates the Bernoulli probability mass function.
   * Formula ID: QUANT.DIST.BERNOULLI. Source: S24.
   * @param outcome Observed outcome, exactly zero or one.
   * @param probability Success probability in [0, 1].
   */
  public static bernoulliProbability(outcome: 0 | 1, probability: DecimalInput): QuantiFiDecimalInstance {
    const p = toDecimal(probability);
    if (p.lt(0) || p.gt(1)) throw new QuantiFiError("INVALID_ARGUMENT", "probability must be in [0, 1].");
    if (outcome !== 0 && outcome !== 1) throw new QuantiFiError("INVALID_ARGUMENT", "outcome must be zero or one.");
    return outcome === 1 ? p : new QuantiFiDecimal(1).minus(p);
  }

  /**
   * Evaluates a lognormal probability density for a positive observation.
   * Formula ID: QUANT.DIST.LOGNORMAL.DENSITY. Source: S24.
   * @param value Positive observation.
   * @param logMean Mean of the underlying normally distributed logarithm.
   * @param logStandardDeviation Positive standard deviation of the log value.
   */
  public static lognormalProbabilityDensity(
    value: DecimalInput,
    logMean: DecimalInput,
    logStandardDeviation: DecimalInput,
  ): QuantiFiDecimalInstance {
    const x = toDecimal(value);
    const sigma = toDecimal(logStandardDeviation);
    if (!x.gt(0) || !sigma.gt(0)) throw new QuantiFiError("INVALID_ARGUMENT", "value and logStandardDeviation must be positive.");
    const z = x.ln().minus(toDecimal(logMean)).div(sigma);
    const denominator = sigma.mul(x).mul("2.5066282746310005024157652848110452530069867406099");
    return z.pow(2).div(-2).exp().div(denominator);
  }

  /**
   * Returns the standard-normal quantile by bounded bisection over the shared approximate CDF.
   * Formula ID: QUANT.NORMAL.QUANTILE. Source: S24.
   * @param probability Probability strictly between 0 and 1; values below 1e-8 or above 1-1e-8 are rejected.
   * @remarks The result inherits the shared normal CDF's approximately 8e-8 absolute probability error.
   */
  public static normalQuantile(probability: DecimalInput): QuantiFiDecimalInstance {
    const p = toDecimal(probability);
    if (!p.gt("1e-8") || !p.lt("0.99999999")) {
      throw new QuantiFiError("INVALID_ARGUMENT", "probability must be greater than 1e-8 and less than 1 - 1e-8.");
    }
    const result = solveBisection(
      (z) => sharedNormalCumulativeProbability(z).minus(p),
      -8,
      8,
      { tolerance: "1e-16", maxIterations: 200 },
    );
    return result.root;
  }

  /** Delegates to the shared normal density primitive without changing its documented approximation policy. */
  public static normalDensity(value: DecimalInput, meanValue: DecimalInput = 0, standardDeviationValue: DecimalInput = 1): QuantiFiDecimalInstance {
    return normalProbabilityDensity(value, meanValue, standardDeviationValue);
  }

  /** Delegates to the shared approximate normal CDF primitive. */
  public static normalCumulativeProbability(value: DecimalInput, meanValue: DecimalInput = 0, standardDeviationValue: DecimalInput = 1): QuantiFiDecimalInstance {
    return sharedNormalCumulativeProbability(value, meanValue, standardDeviationValue);
  }

  /**
   * Generates deterministic xorshift32 uniform values in the open interval (0, 1).
   * Formula ID: QUANT.RNG.XORSHIFT32. Sources: S23, S24.
   * @param input Non-zero 32-bit seed and count from 1 through 1,000,000.
   * @remarks This is a reproducible simulation PRNG, not a cryptographic random-number generator.
   */
  public static randomUniformSequence(input: SeededSequenceInput): SeededSequenceResult {
    assertCount(input.count, "count");
    const random = uniformGenerator(input.seed);
    const values = Array.from({ length: input.count }, () => toDecimal(random()));
    return Object.freeze({ seed: input.seed, values: Object.freeze(values) });
  }

  /**
   * Generates deterministic standard-normal draws using xorshift32 and Box-Muller.
   * Formula ID: QUANT.RNG.NORMAL.BOX_MULLER. Sources: S23, S24.
   * @param input Non-zero 32-bit seed and count from 1 through 1,000,000.
   * @remarks This is a reproducible simulation PRNG, not a cryptographic random-number generator.
   */
  public static randomNormalSequence(input: SeededSequenceInput): SeededSequenceResult {
    assertCount(input.count, "count");
    const random = normalGenerator(input.seed);
    const values = Array.from({ length: input.count }, () => toDecimal(assertFiniteNumber(random(), "normal random generator")));
    return Object.freeze({ seed: input.seed, values: Object.freeze(values) });
  }

  /**
   * Summarizes independent Monte Carlo observations with a normal-approximation confidence interval.
   * Formula ID: QUANT.MONTE_CARLO.ESTIMATE. Source: S23.
   * @param input At least two finite observations and optional two-sided confidence level.
   * @remarks Independence and the normal approximation for the estimator are caller-owned assumptions.
   */
  public static monteCarloEstimate(input: MonteCarloEstimateInput): MonteCarloEstimateResult {
    if (!Array.isArray(input.samples) || input.samples.length < 2) throw new QuantiFiError("EMPTY_COLLECTION", "At least two Monte Carlo samples are required.");
    const confidence = toDecimal(input.confidenceLevel ?? "0.95");
    if (!confidence.gt(0) || !confidence.lt(1)) throw new QuantiFiError("INVALID_ARGUMENT", "confidenceLevel must be between zero and one.");
    const estimate = mean(input.samples);
    const sampleVariance = variance(input.samples, true);
    const standardError = sampleVariance.sqrt().div(Math.sqrt(input.samples.length));
    const z = this.normalQuantile(new QuantiFiDecimal(1).minus(new QuantiFiDecimal(1).minus(confidence).div(2)));
    const margin = z.mul(standardError);
    return Object.freeze({
      estimate,
      sampleVariance,
      standardError,
      lowerConfidenceBound: estimate.minus(margin),
      upperConfidenceBound: estimate.add(margin),
      confidenceLevel: confidence,
      sampleSize: input.samples.length,
    });
  }

  /**
   * Simulates terminal values under geometric Brownian motion using seeded normal increments.
   * Formula ID: QUANT.PROCESS.GBM. Sources: S32, S41.
   * @param input Positive initial value/horizon, non-negative volatility, bounded path/step counts, and a seed.
   * @remarks Path evolution uses binary64 for throughput; returned outcomes are normalized to QuantiFi Decimal. The process is a model assumption, not a universal return model.
   */
  public static geometricBrownianMotion(input: GeometricBrownianMotionInput): GeometricBrownianMotionResult {
    const initial = toDecimal(input.initialValue);
    const drift = toDecimal(input.annualDrift);
    const volatility = toDecimal(input.annualVolatility);
    const horizon = toDecimal(input.timeHorizonYears);
    if (!initial.gt(0) || volatility.lt(0) || !horizon.gt(0)) throw new QuantiFiError("INVALID_ARGUMENT", "initialValue and timeHorizonYears must be positive and annualVolatility must be non-negative.");
    const paths = assertCount(input.paths, "paths", 100, 100_000);
    const steps = assertCount(input.steps, "steps", 1, 10_000);
    if (paths * steps > 2_000_000) throw new QuantiFiError("INVALID_ARGUMENT", "paths multiplied by steps must not exceed 2,000,000.");
    const seed = assertSeed(input.seed);
    const antithetic = input.antitheticVariates ?? false;
    if (antithetic && paths % 2 !== 0) throw new QuantiFiError("INVALID_ARGUMENT", "antitheticVariates requires an even path count.");
    const dt = assertFiniteNumber(horizon.toNumber() / steps, "time step");
    const sigma = assertFiniteNumber(volatility.toNumber(), "annualVolatility");
    const driftNumber = assertFiniteNumber(drift.toNumber(), "annualDrift");
    const carry = (driftNumber - 0.5 * sigma * sigma) * dt;
    const scale = sigma * Math.sqrt(dt);
    const start = assertFiniteNumber(initial.toNumber(), "initialValue");
    assertFiniteNumber(carry, "GBM drift");
    assertFiniteNumber(scale, "GBM volatility scale");
    const normal = normalGenerator(seed);
    const terminal: number[] = [];
    const simulatePath = (sign: number): number => {
      let value = start;
      for (let step = 0; step < steps; step += 1) {
        const z = normal();
        value *= Math.exp(carry + scale * z * sign);
        assertFiniteNumber(value, "GBM path");
      }
      return value;
    };
    if (antithetic) {
      for (let pair = 0; pair < paths / 2; pair += 1) {
        let direct = start;
        let opposite = start;
        for (let step = 0; step < steps; step += 1) {
          const z = normal();
          direct *= Math.exp(carry + scale * z);
          opposite *= Math.exp(carry - scale * z);
          assertFiniteNumber(direct, "GBM path");
          assertFiniteNumber(opposite, "GBM antithetic path");
        }
        terminal.push(direct, opposite);
      }
    } else {
      for (let path = 0; path < paths; path += 1) terminal.push(simulatePath(1));
    }
    return Object.freeze({
      terminalValues: Object.freeze(terminal.map((value) => toDecimal(value.toString()))),
      paths,
      steps,
      seed,
      antitheticVariates: antithetic,
    });
  }

  /**
   * Fits ordinary least squares by column-pivoted modified Gram-Schmidt QR.
   * Formula ID: QUANT.REGRESSION.OLS. Source: S23.
   * @param input Rectangular observation matrix and aligned dependent values.
   * @remarks Uses QR rather than explicitly forming (X'X)^-1 X'y. Rank-deficient designs are rejected.
   */
  public static ordinaryLeastSquares(input: OrdinaryLeastSquaresInput): OrdinaryLeastSquaresResult {
    const rows = input.observations;
    if (!Array.isArray(rows) || rows.length < 3 || !Array.isArray(input.dependentValues) || input.dependentValues.length !== rows.length) {
      throw new QuantiFiError("INVALID_ARGUMENT", "OLS requires at least three aligned observations and dependent values.");
    }
    const predictorCount = rows[0]?.length ?? 0;
    if (predictorCount === 0 || rows.some((row) => row.length !== predictorCount)) throw new QuantiFiError("INVALID_MATRIX", "OLS observations must form a non-empty rectangular matrix.");
    const includeIntercept = input.includeIntercept ?? true;
    const design = rows.map((row) => {
      const values = row.map(toDecimal);
      return includeIntercept ? [new QuantiFiDecimal(1), ...values] : values;
    });
    const y = input.dependentValues.map(toDecimal);
    const columnCount = predictorCount + (includeIntercept ? 1 : 0);
    if (rows.length <= columnCount) throw new QuantiFiError("INVALID_ARGUMENT", "OLS requires more observations than fitted coefficients.");
    const tolerance = toDecimal(input.rankTolerance ?? "1e-20");
    if (!tolerance.gt(0) || !tolerance.lt(1)) throw new QuantiFiError("INVALID_ARGUMENT", "rankTolerance must be between zero and one.");
    const columns = Array.from({ length: columnCount }, (_, column) => design.map((row) => row[column]));
    const originalNorms = columns.map((column) => dot(column, column).sqrt());
    const maximumOriginalNorm = originalNorms.reduce((maximum, value) => value.gt(maximum) ? value : maximum, new QuantiFiDecimal(0));
    if (maximumOriginalNorm.isZero()) throw new QuantiFiError("SINGULAR_MATRIX", "OLS design matrix has no non-zero columns.");
    const permutation = Array.from({ length: columnCount }, (_, index) => index);
    const r = Array.from({ length: columnCount }, () => Array.from({ length: columnCount }, () => new QuantiFiDecimal(0)));
    const qTy: QuantiFiDecimalInstance[] = [];

    for (let step = 0; step < columnCount; step += 1) {
      let pivot = step;
      let pivotNorm = dot(columns[step], columns[step]);
      for (let candidate = step + 1; candidate < columnCount; candidate += 1) {
        const candidateNorm = dot(columns[candidate], columns[candidate]);
        if (candidateNorm.gt(pivotNorm)) {
          pivot = candidate;
          pivotNorm = candidateNorm;
        }
      }
      if (pivot !== step) {
        [columns[pivot], columns[step]] = [columns[step], columns[pivot]];
        [permutation[pivot], permutation[step]] = [permutation[step], permutation[pivot]];
        for (let previous = 0; previous < step; previous += 1) [r[previous][pivot], r[previous][step]] = [r[previous][step], r[previous][pivot]];
      }
      const norm = dot(columns[step], columns[step]).sqrt();
      if (norm.lte(maximumOriginalNorm.mul(tolerance))) throw new QuantiFiError("SINGULAR_MATRIX", "OLS design matrix is rank deficient under the configured tolerance.", { column: permutation[step] });
      r[step][step] = norm;
      const qColumn = columns[step].map((value) => value.div(norm));
      qTy.push(dot(qColumn, y));
      for (let next = step + 1; next < columnCount; next += 1) {
        const coefficient = dot(qColumn, columns[next]);
        r[step][next] = coefficient;
        columns[next] = columns[next].map((value, row) => value.minus(qColumn[row].mul(coefficient)));
      }
    }

    const pivotedCoefficients = Array.from({ length: columnCount }, () => new QuantiFiDecimal(0));
    for (let row = columnCount - 1; row >= 0; row -= 1) {
      let residual = qTy[row];
      for (let column = row + 1; column < columnCount; column += 1) residual = residual.minus(r[row][column].mul(pivotedCoefficients[column]));
      pivotedCoefficients[row] = residual.div(r[row][row]);
    }
    const coefficients = Array.from({ length: columnCount }, () => new QuantiFiDecimal(0));
    permutation.forEach((originalIndex, pivotedIndex) => { coefficients[originalIndex] = pivotedCoefficients[pivotedIndex]; });
    const fitted = design.map((row) => dot(row, coefficients));
    const residuals = y.map((value, index) => value.minus(fitted[index]));
    const sse = dot(residuals, residuals);
    const yMean = mean(y);
    const centered = y.map((value) => value.minus(yMean));
    const sst = dot(centered, centered);
    const rSquared = sst.isZero() ? (sse.isZero() ? new QuantiFiDecimal(1) : new QuantiFiDecimal(0)) : new QuantiFiDecimal(1).minus(sse.div(sst));
    const residualDegreesOfFreedom = rows.length - columnCount;
    const adjustedRSquared = new QuantiFiDecimal(1).minus(new QuantiFiDecimal(1).minus(rSquared).mul(rows.length - 1).div(residualDegreesOfFreedom));
    return Object.freeze({
      coefficients: Object.freeze(coefficients),
      fittedValues: Object.freeze(fitted),
      residuals: Object.freeze(residuals),
      rSquared,
      adjustedRSquared,
      residualStandardError: sse.div(residualDegreesOfFreedom).sqrt(),
      observations: rows.length,
      predictors: predictorCount,
      residualDegreesOfFreedom,
    });
  }

  /**
   * Integrates ordered tabulated points using the composite trapezoidal rule.
   * Formula ID: QUANT.INTEGRATION.TRAPEZOIDAL. Source: S23.
   * @param input Equal-length x/y arrays with strictly increasing x coordinates.
   */
  public static integrateTrapezoidal(input: TrapezoidalIntegrationInput): QuantiFiDecimalInstance {
    if (!Array.isArray(input.x) || !Array.isArray(input.y) || input.x.length < 2 || input.x.length !== input.y.length) {
      throw new QuantiFiError("INVALID_ARGUMENT", "Trapezoidal integration requires equal x/y arrays with at least two points.");
    }
    const x = input.x.map(toDecimal);
    const y = input.y.map(toDecimal);
    let area = new QuantiFiDecimal(0);
    for (let index = 1; index < x.length; index += 1) {
      const width = x[index].minus(x[index - 1]);
      if (!width.gt(0)) throw new QuantiFiError("INVALID_ARGUMENT", "x coordinates must be strictly increasing.", { index });
      area = area.add(y[index - 1].add(y[index]).mul(width).div(2));
    }
    return area;
  }

  /**
   * Minimizes a caller-supplied scalar objective with bounded golden-section search.
   * Formula ID: QUANT.OPTIMIZATION.GOLDEN_SECTION. Source: S23.
   * @param input Objective callback, increasing bounds, positive tolerance, and iteration cap.
   * @remarks The method assumes a unimodal objective over the supplied interval; that condition is not inferred.
   */
  public static minimizeScalar(input: GoldenSectionMinimizationInput): GoldenSectionMinimizationResult {
    let lower = toDecimal(input.lowerBound);
    let upper = toDecimal(input.upperBound);
    if (!lower.lt(upper)) throw new QuantiFiError("INVALID_ARGUMENT", "lowerBound must be less than upperBound.");
    const tolerance = toDecimal(input.tolerance ?? "1e-12");
    if (!tolerance.gt(0)) throw new QuantiFiError("INVALID_ARGUMENT", "tolerance must be positive.");
    const maxIterations = input.maxIterations ?? 500;
    assertCount(maxIterations, "maxIterations", 1, 10_000);
    const ratio = new QuantiFiDecimal("0.61803398874989484820458683436563811772030917980576");
    let left = upper.minus(ratio.mul(upper.minus(lower)));
    let right = lower.add(ratio.mul(upper.minus(lower)));
    let leftValue = toDecimal(input.objective(left));
    let rightValue = toDecimal(input.objective(right));
    let iterations = 0;
    while (iterations < maxIterations && upper.minus(lower).gt(tolerance)) {
      if (leftValue.lte(rightValue)) {
        upper = right;
        right = left;
        rightValue = leftValue;
        left = upper.minus(ratio.mul(upper.minus(lower)));
        leftValue = toDecimal(input.objective(left));
      } else {
        lower = left;
        left = right;
        leftValue = rightValue;
        right = lower.add(ratio.mul(upper.minus(lower)));
        rightValue = toDecimal(input.objective(right));
      }
      iterations += 1;
    }
    const argmin = leftValue.lte(rightValue) ? left : right;
    const minimumValue = leftValue.lte(rightValue) ? leftValue : rightValue;
    return Object.freeze({
      argmin,
      minimumValue,
      converged: upper.minus(lower).lte(tolerance),
      iterations,
      lowerBound: lower,
      upperBound: upper,
    });
  }
}