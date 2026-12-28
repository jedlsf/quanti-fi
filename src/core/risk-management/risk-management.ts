import type { MajikMoney } from "@thezelijah/majik-money";
import { QuantiFiDecimal, type QuantiFiDecimalInstance } from "../numeric/decimal-context.js";
import { toDecimal, type DecimalInput } from "../numeric/decimal-input.js";
import { decimalToMoney, moneyToDecimal } from "../numeric/money-adapter.js";
import { QuantiFiError } from "../errors/quanti-fi-error.js";
import { assertSameCurrency } from "../validation/currency.js";
import { QuantitativeAnalysis } from "../quantitative-analysis/quantitative-analysis.js";
import type {
  DownsideDeviationInput,
  EwmaVolatilityInput, EwmaVolatilityResult, ValueAtRiskBacktestInput, ValueAtRiskBacktestResult,
  EmpiricalValueAtRiskInput,
  ExpectedShortfallInput,
  ExpectedShortfallResult,
  LinearStressTestInput,
  LinearStressTestResult,
  MaximumDrawdownInput,
  MaximumDrawdownResult,
  OneFactorSensitivityInput,
  OneFactorSensitivityResult,
  ParametricValueAtRiskInput,
  RiskFactorExposure,
  RiskFactorImpact,
  RiskFactorShock,
  ScenarioAnalysisInput,
  ScenarioAnalysisResult,
  ValueAtRiskResult,
} from "./types.js";

function confidenceLevel(value: DecimalInput): QuantiFiDecimalInstance {
  const confidence = toDecimal(value);
  if (!confidence.gt(0) || !confidence.lt(1)) throw new QuantiFiError("INVALID_ARGUMENT", "confidenceLevel must be strictly between zero and one.");
  return confidence;
}

function empiricalLosses(losses: readonly MajikMoney[]): { readonly currency: string; readonly sorted: QuantiFiDecimalInstance[] } {
  if (!Array.isArray(losses) || losses.length < 2) throw new QuantiFiError("EMPTY_COLLECTION", "At least two monetary loss observations are required.");
  const currency = assertSameCurrency(losses);
  const sorted = losses.map(moneyToDecimal).sort((left, right) => left.lt(right) ? -1 : left.gt(right) ? 1 : 0);
  return { currency, sorted };
}

function empiricalQuantile(sorted: readonly QuantiFiDecimalInstance[], confidence: QuantiFiDecimalInstance): QuantiFiDecimalInstance {
  const index = Math.max(0, Math.min(sorted.length - 1, Math.ceil(confidence.mul(sorted.length).toNumber()) - 1));
  return sorted[index];
}

function varResult(
  value: QuantiFiDecimalInstance,
  currency: string,
  confidence: QuantiFiDecimalInstance,
  estimator: ValueAtRiskResult["estimator"],
  sampleSize?: number,
): ValueAtRiskResult {
  return Object.freeze({
    valueAtRisk: decimalToMoney(value, currency),
    valueAtRiskUnrounded: value,
    confidenceLevel: confidence,
    estimator,
    ...(sampleSize === undefined ? {} : { sampleSize }),
  });
}

function stressCalculation(
  baseValue: MajikMoney,
  exposures: readonly RiskFactorExposure[],
  shocks: readonly RiskFactorShock[],
): LinearStressTestResult {
  if (!Array.isArray(exposures) || exposures.length === 0) throw new QuantiFiError("EMPTY_COLLECTION", "At least one risk factor exposure is required.");
  const currencyValues = [baseValue, ...exposures.map((exposure) => exposure.pnlPerUnit)];
  const currency = assertSameCurrency(currencyValues);
  const exposureNames = new Set<string>();
  for (const exposure of exposures) {
    if (exposure.factor.trim().length === 0 || exposureNames.has(exposure.factor)) throw new QuantiFiError("INVALID_ARGUMENT", "Exposure factor names must be non-empty and unique.", { factor: exposure.factor });
    exposureNames.add(exposure.factor);
  }
  const shockMap = new Map<string, QuantiFiDecimalInstance>();
  for (const shock of shocks) {
    if (!exposureNames.has(shock.factor)) throw new QuantiFiError("INVALID_ARGUMENT", "A shock references an unknown exposure factor.", { factor: shock.factor });
    if (shockMap.has(shock.factor)) throw new QuantiFiError("INVALID_ARGUMENT", "A factor may be shocked only once per scenario.", { factor: shock.factor });
    shockMap.set(shock.factor, toDecimal(shock.change));
  }
  const impactAmounts: QuantiFiDecimalInstance[] = [];
  const impacts: RiskFactorImpact[] = exposures.map((exposure) => {
    const shock = shockMap.get(exposure.factor) ?? new QuantiFiDecimal(0);
    const amount = moneyToDecimal(exposure.pnlPerUnit).mul(shock);
    impactAmounts.push(amount);
    return Object.freeze({
      factor: exposure.factor,
      shock,
      pnlChange: decimalToMoney(amount, currency),
    });
  });
  // Sum unrounded impacts and round once at the aggregate output boundary.
  const totalChange = impactAmounts.reduce((sum, amount) => sum.add(amount), new QuantiFiDecimal(0));
  const stressedValue = moneyToDecimal(baseValue).add(totalChange);
  return Object.freeze({
    baseValue,
    totalChange: decimalToMoney(totalChange, currency),
    stressedValue: decimalToMoney(stressedValue, currency),
    factorImpacts: Object.freeze(impacts),
  });
}

/** Loss quantiles, tail risk, drawdown, sensitivity, stress testing, and scenarios. */
export class RiskManagement {
  /**
   * Calculates historical VaR using the empirical inverse-CDF nearest-rank quantile.
   * Formula ID: RISK.VAR.HISTORICAL. Sources: S23, S24.
   * @param input Same-currency monetary loss observations and explicit confidence level.
   */
  public static historicalValueAtRisk(input: EmpiricalValueAtRiskInput): ValueAtRiskResult {
    const confidence = confidenceLevel(input.confidenceLevel);
    const sample = empiricalLosses(input.losses);
    return varResult(empiricalQuantile(sample.sorted, confidence), sample.currency, confidence, "historical", sample.sorted.length);
  }

  /**
   * Calculates normal-parametric VaR from mean and standard deviation of monetary losses.
   * Formula ID: RISK.VAR.PARAMETRIC.NORMAL. Sources: S23, S24.
   * @remarks The normal-loss assumption is explicit and is not inferred from observed returns.
   */
  public static parametricNormalValueAtRisk(input: ParametricValueAtRiskInput): ValueAtRiskResult {
    const confidence = confidenceLevel(input.confidenceLevel);
    const currency = assertSameCurrency([input.meanLoss, input.standardDeviationLoss]);
    const deviation = moneyToDecimal(input.standardDeviationLoss);
    if (deviation.lt(0)) throw new QuantiFiError("INVALID_ARGUMENT", "standardDeviationLoss must be non-negative.");
    const z = QuantitativeAnalysis.normalQuantile(confidence);
    const value = moneyToDecimal(input.meanLoss).add(z.mul(deviation));
    return varResult(value, currency, confidence, "parametric-normal");
  }

  /**
   * Calculates simulation VaR as an empirical quantile of caller-supplied simulated monetary losses.
   * Formula ID: RISK.VAR.SIMULATION. Sources: S23, S24.
   * @remarks The simulation model and horizon are caller-owned; this method does not generate scenarios.
   */
  public static simulationValueAtRisk(input: EmpiricalValueAtRiskInput): ValueAtRiskResult {
    const confidence = confidenceLevel(input.confidenceLevel);
    const sample = empiricalLosses(input.losses);
    return varResult(empiricalQuantile(sample.sorted, confidence), sample.currency, confidence, "simulation", sample.sorted.length);
  }

  /**
   * Calculates empirical expected shortfall using the quantile-integral tail definition.
   * Formula ID: RISK.ES.EMPIRICAL_QUANTILE_INTEGRAL. Sources: S38, S26.
   * @remarks Fractional empirical observation mass at the VaR boundary is included, so discrete samples with atoms are handled without a naive conditional-tail average.
   */
  public static expectedShortfall(input: ExpectedShortfallInput): ExpectedShortfallResult {
    const confidence = confidenceLevel(input.confidenceLevel);
    const sample = empiricalLosses(input.losses);
    const count = new QuantiFiDecimal(sample.sorted.length);
    const start = confidence.mul(count);
    const firstIndex = start.floor().toNumber();
    const firstMass = new QuantiFiDecimal(firstIndex + 1).minus(start);
    let tailSum = new QuantiFiDecimal(0);
    for (let index = firstIndex; index < sample.sorted.length; index += 1) {
      const mass = index === firstIndex ? firstMass : new QuantiFiDecimal(1);
      tailSum = tailSum.add(sample.sorted[index].mul(mass));
    }
    const tailMass = new QuantiFiDecimal(1).minus(confidence).mul(count);
    const expectedShortfall = tailSum.div(tailMass);
    const valueAtRisk = empiricalQuantile(sample.sorted, confidence);
    return Object.freeze({
      valueAtRisk: decimalToMoney(valueAtRisk, sample.currency),
      valueAtRiskUnrounded: valueAtRisk,
      expectedShortfall: decimalToMoney(expectedShortfall, sample.currency),
      expectedShortfallUnrounded: expectedShortfall,
      confidenceLevel: confidence,
      sampleSize: sample.sorted.length,
      tailObservationMass: tailMass,
    });
  }

  /**
   * Calculates the largest peak-to-trough drawdown in a positive wealth series.
   * Formula ID: RISK.DRAWDOWN.MAXIMUM. Sources: S17, S35.
   */
  public static maximumDrawdown(input: MaximumDrawdownInput): MaximumDrawdownResult {
    if (!Array.isArray(input.wealthValues) || input.wealthValues.length < 2) throw new QuantiFiError("EMPTY_COLLECTION", "At least two wealth observations are required.");
    const currency = assertSameCurrency(input.wealthValues);
    const values = input.wealthValues.map((value, index) => {
      const amount = moneyToDecimal(value);
      if (!amount.gt(0)) throw new QuantiFiError("INVALID_ARGUMENT", "wealthValues must be positive.", { index });
      return amount;
    });
    let peak = values[0];
    let runningPeakIndex = 0;
    let maximumPeakIndex = 0;
    let maximumTroughIndex = 0;
    let maximumAmount = new QuantiFiDecimal(0);
    let maximumFraction = new QuantiFiDecimal(0);
    values.forEach((value, index) => {
      if (value.gt(peak)) {
        peak = value;
        runningPeakIndex = index;
      } else {
        const amount = peak.minus(value);
        const fraction = amount.div(peak);
        if (fraction.gt(maximumFraction)) {
          maximumAmount = amount;
          maximumFraction = fraction;
          maximumPeakIndex = runningPeakIndex;
          maximumTroughIndex = index;
        }
      }
    });
    return Object.freeze({
      drawdownAmount: decimalToMoney(maximumAmount, currency),
      drawdownFraction: maximumFraction,
      peakIndex: maximumPeakIndex,
      troughIndex: maximumTroughIndex,
    });
  }

  /**
   * Calculates target-based downside deviation using all observations in the denominator.
   * Formula ID: RISK.DOWNSIDE.DEVIATION. Sources: S35, S36.
   * @remarks The target/MAR and return periodicity are supplied by the caller; no annualization is applied.
   */
  public static downsideDeviation(input: DownsideDeviationInput): QuantiFiDecimalInstance {
    if (!Array.isArray(input.returns) || input.returns.length < 2) throw new QuantiFiError("EMPTY_COLLECTION", "At least two returns are required.");
    const target = toDecimal(input.targetReturn);
    const squaredShortfalls = input.returns.map((value) => {
      const difference = toDecimal(value).minus(target);
      return difference.lt(0) ? difference.pow(2) : new QuantiFiDecimal(0);
    });
    return squaredShortfalls.reduce((sum, value) => sum.add(value), new QuantiFiDecimal(0)).div(squaredShortfalls.length).sqrt();
  }

  /**
   * Calculates one-factor finite-difference sensitivity in money per full factor-unit change.
   * Formula ID: RISK.SENSITIVITY.ONE_FACTOR. Source: S23.
   */
  public static oneFactorSensitivity(input: OneFactorSensitivityInput): OneFactorSensitivityResult {
    const currency = assertSameCurrency([input.baseValue, input.shockedValue]);
    const shock = toDecimal(input.shockSize);
    if (shock.isZero()) throw new QuantiFiError("DIVISION_BY_ZERO", "shockSize must not be zero.");
    const change = moneyToDecimal(input.shockedValue).minus(moneyToDecimal(input.baseValue));
    return Object.freeze({
      change: decimalToMoney(change, currency),
      sensitivityPerUnit: decimalToMoney(change.div(shock), currency),
      shockSize: shock,
    });
  }

  /**
   * Applies explicit linear factor shocks to caller-supplied monetary P&L exposures.
   * Formula ID: RISK.STRESS.LINEAR. Sources: S23, S26.
   * @remarks This is a first-order linear stress approximation; nonlinear revaluation and scenario design are caller-owned.
   */
  public static stressTest(input: LinearStressTestInput): LinearStressTestResult {
    return stressCalculation(input.baseValue, input.exposures, input.shocks);
  }

  /**
   * Evaluates named caller-defined scenarios against a shared exposure set.
   * Formula ID: RISK.SCENARIO.LINEAR. Sources: S23, S26.
   */
  public static scenarioAnalysis(input: ScenarioAnalysisInput): readonly ScenarioAnalysisResult[] {
    if (!Array.isArray(input.scenarios) || input.scenarios.length === 0) throw new QuantiFiError("EMPTY_COLLECTION", "At least one scenario is required.");
    const names = new Set<string>();
    const results = input.scenarios.map((scenario) => {
      if (scenario.name.trim().length === 0 || names.has(scenario.name)) throw new QuantiFiError("INVALID_ARGUMENT", "Scenario names must be non-empty and unique.", { name: scenario.name });
      names.add(scenario.name);
      const result = stressCalculation(input.baseValue, input.exposures, scenario.shocks);
      return Object.freeze({ ...result, name: scenario.name });
    });
    return Object.freeze(results);
  }

  /** Updates a zero-mean EWMA variance estimate over ordered returns. Formula ID: RISK.VOLATILITY.EWMA. Source: S57. */
  public static ewmaVolatility(input: EwmaVolatilityInput): EwmaVolatilityResult {
    if (!Array.isArray(input.returns) || input.returns.length === 0) throw new QuantiFiError("EMPTY_COLLECTION", "At least one return observation is required for EWMA volatility.");
    const decay = toDecimal(input.decayFactor), initial = toDecimal(input.initialVariance);
    if (!decay.gt(0) || !decay.lt(1)) throw new QuantiFiError("INVALID_ARGUMENT", "decayFactor must be strictly between zero and one.");
    if (initial.lt(0)) throw new QuantiFiError("INVALID_ARGUMENT", "initialVariance must be non-negative.");
    const complement = new QuantiFiDecimal(1).minus(decay);
    let varianceForecast = initial;
    for (const observation of input.returns) {
      const value = toDecimal(observation);
      varianceForecast = decay.mul(varianceForecast).add(complement.mul(value.pow(2)));
    }
    return Object.freeze({ varianceForecast, volatilityForecast: varianceForecast.sqrt(), observationsApplied: input.returns.length, decayFactor: decay });
  }

  /** Backtests aligned one-period VaR forecasts with strict exceedances and Kupiec unconditional-coverage LR. Formula ID: RISK.VAR.KUPIEC.UNCONDITIONAL_COVERAGE. Source: S58. */
  public static valueAtRiskBacktest(input: ValueAtRiskBacktestInput): ValueAtRiskBacktestResult {
    if (!Array.isArray(input.realizedLosses) || input.realizedLosses.length === 0 || !Array.isArray(input.forecastValueAtRisk) || input.realizedLosses.length !== input.forecastValueAtRisk.length) {
      throw new QuantiFiError("INVALID_ARGUMENT", "realizedLosses and forecastValueAtRisk must be non-empty aligned arrays.");
    }
    assertSameCurrency([...input.realizedLosses, ...input.forecastValueAtRisk]);
    const confidence = confidenceLevel(input.confidenceLevel), expectedRate = new QuantiFiDecimal(1).minus(confidence), exceptionIndices: number[] = [];
    for (let index = 0; index < input.realizedLosses.length; index += 1) {
      const forecast = moneyToDecimal(input.forecastValueAtRisk[index]);
      if (forecast.lt(0)) throw new QuantiFiError("INVALID_ARGUMENT", "VaR forecasts must be non-negative.", { index });
      if (moneyToDecimal(input.realizedLosses[index]).gt(forecast)) exceptionIndices.push(index);
    }
    const count = new QuantiFiDecimal(input.realizedLosses.length), exceptions = new QuantiFiDecimal(exceptionIndices.length), observedRate = exceptions.div(count), noExceptions = count.minus(exceptions);
    const nullLogLikelihood = noExceptions.mul(new QuantiFiDecimal(1).minus(expectedRate).ln()).add(exceptions.mul(expectedRate.ln()));
    const alternativeLogLikelihood = (exceptions.isZero() ? new QuantiFiDecimal(0) : exceptions.mul(observedRate.ln()))
      .add(noExceptions.isZero() ? new QuantiFiDecimal(0) : noExceptions.mul(new QuantiFiDecimal(1).minus(observedRate).ln()));
    const rawLikelihoodRatio = alternativeLogLikelihood.minus(nullLogLikelihood).mul(2), likelihoodRatio = rawLikelihoodRatio.lt(0) ? new QuantiFiDecimal(0) : rawLikelihoodRatio;
    const rawPValue = new QuantiFiDecimal(1).minus(QuantitativeAnalysis.normalCumulativeProbability(likelihoodRatio.sqrt())).mul(2);
    const pValue = rawPValue.lt(0) ? new QuantiFiDecimal(0) : rawPValue.gt(1) ? new QuantiFiDecimal(1) : rawPValue;
    return Object.freeze({ observationCount: input.realizedLosses.length, exceptionCount: exceptionIndices.length, exceptionIndices: Object.freeze(exceptionIndices), observedExceptionRate: observedRate, expectedExceptionRate: expectedRate, expectedExceptionCount: count.mul(expectedRate), kupiecLikelihoodRatio: likelihoodRatio, kupiecPValueApproximation: pValue });
  }

}