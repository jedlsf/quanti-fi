import type { MajikMoney } from "@thezelijah/majik-money";
import { QuantiFiDecimal, type QuantiFiDecimalInstance } from "../numeric/decimal-context.js";
import { toDecimal, type DecimalInput } from "../numeric/decimal-input.js";
import { decimalToMoney, moneyToDecimal } from "../numeric/money-adapter.js";
import { CashFlowSeries } from "../cash-flow/cash-flow-series.js";
import { QuantiFiError } from "../errors/quanti-fi-error.js";
import { yearFraction } from "../dates/day-count.js";
import { parseDateOnly } from "../dates/financial-date.js";
import { solveBisection } from "../solvers/root-finding.js";
import type { DayCountConvention } from "../types/financial.js";
import type { IrrOptions, IrrResult, IrrRootCandidate } from "./time-value-types.js";
import { assertWorkWithinLimit, MAX_TIME_VALUE_WORK } from "../validation/resource-limits.js";

const MAX_IRR_SCAN_INTERVALS = 100_000;
const MAX_IRR_ITERATIONS = 100_000;

function assertSeries(series: CashFlowSeries, timeline: "period" | "date"): void {
  if (!(series instanceof CashFlowSeries)) {
    throw new QuantiFiError("INVALID_ARGUMENT", "A CashFlowSeries instance is required.");
  }
  if (series.timeline !== timeline) {
    throw new QuantiFiError("INVALID_ARGUMENT", "Cash-flow timeline does not match this valuation method.", {
      expected: timeline,
      actual: series.timeline,
    });
  }
}

function assertRate(rate: DecimalInput, field = "rate"): QuantiFiDecimalInstance {
  const value = toDecimal(rate);
  if (value.lte(-1)) {
    throw new QuantiFiError("INVALID_ARGUMENT", field + " must be greater than -1.");
  }
  return value;
}

function periodicNpvDecimal(series: CashFlowSeries, rate: DecimalInput): QuantiFiDecimalInstance {
  assertSeries(series, "period");
  const r = assertRate(rate);
  const accumulation = new QuantiFiDecimal(1).add(r);
  return series.entries.reduce((total, entry) => {
    if (entry.timing.type !== "period") {
      throw new QuantiFiError("INVALID_ARGUMENT", "Periodic NPV requires period-timed cash flows.");
    }
    const discount = accumulation.pow(entry.timing.period);
    return total.add(moneyToDecimal(entry.amount).div(discount));
  }, new QuantiFiDecimal(0));
}

function datedNpvDecimal(
  series: CashFlowSeries,
  rate: DecimalInput,
  valuationDate: string,
  convention: DayCountConvention,
): QuantiFiDecimalInstance {
  assertSeries(series, "date");
  const r = assertRate(rate);
  const baseDate = parseDateOnly(valuationDate);
  const accumulation = new QuantiFiDecimal(1).add(r);
  return series.entries.reduce((total, entry) => {
    if (entry.timing.type !== "date") {
      throw new QuantiFiError("INVALID_ARGUMENT", "XNPV requires date-timed cash flows.");
    }
    const elapsed = yearFraction(baseDate, entry.timing.date, convention);
    return total.add(moneyToDecimal(entry.amount).div(accumulation.pow(elapsed)));
  }, new QuantiFiDecimal(0));
}

/** Calculates periodic NPV at full internal precision, including period zero. */
export function calculatePeriodicNpv(series: CashFlowSeries, rate: DecimalInput): MajikMoney {
  return decimalToMoney(periodicNpvDecimal(series, rate), series.currencyCode);
}

/** Calculates dated XNPV at full internal precision and an explicit date basis. */
export function calculateDatedXnpv(
  series: CashFlowSeries,
  rate: DecimalInput,
  valuationDate: string,
  convention: DayCountConvention,
): MajikMoney {
  return decimalToMoney(datedNpvDecimal(series, rate, valuationDate, convention), series.currencyCode);
}

interface NormalizedIrrOptions {
  readonly minRate: QuantiFiDecimalInstance;
  readonly maxRate: QuantiFiDecimalInstance;
  readonly scanIntervals: number;
  readonly tolerance: QuantiFiDecimalInstance;
  readonly maxIterations: number;
}

function normalizeIrrOptions(options: IrrOptions = {}): NormalizedIrrOptions {
  const minRate = toDecimal(options.minRate ?? "-0.999999");
  const maxRate = toDecimal(options.maxRate ?? "10");
  const tolerance = toDecimal(options.tolerance ?? "1e-18");
  const scanIntervals = options.scanIntervals ?? 1024;
  const maxIterations = options.maxIterations ?? 500;
  if (minRate.lte(-1)) {
    throw new QuantiFiError("INVALID_ARGUMENT", "IRR minimum rate must be greater than -1.");
  }
  if (!maxRate.gt(minRate)) {
    throw new QuantiFiError("INVALID_ARGUMENT", "IRR maximum rate must exceed its minimum rate.");
  }
  if (!tolerance.gt(0)) {
    throw new QuantiFiError("INVALID_ARGUMENT", "IRR tolerance must be positive.");
  }
  if (!Number.isSafeInteger(scanIntervals) || scanIntervals < 2 || scanIntervals > MAX_IRR_SCAN_INTERVALS) {
    throw new QuantiFiError("INVALID_ARGUMENT", "scanIntervals must be an integer from 2 through 100000.");
  }
  if (!Number.isSafeInteger(maxIterations) || maxIterations < 1 || maxIterations > MAX_IRR_ITERATIONS) {
    throw new QuantiFiError("INVALID_ARGUMENT", "maxIterations must be an integer from 1 through 100000.");
  }
  return { minRate, maxRate, scanIntervals, tolerance, maxIterations };
}

function addCandidate(
  candidates: IrrRootCandidate[],
  candidate: IrrRootCandidate,
  tolerance: QuantiFiDecimalInstance,
): void {
  const duplicate = candidates.some((current) => current.rate.minus(candidate.rate).abs().lte(tolerance.mul(10)));
  if (!duplicate) candidates.push(Object.freeze(candidate));
}

function findRateRoots(
  fn: (rate: QuantiFiDecimalInstance) => QuantiFiDecimalInstance,
  options: IrrOptions = {},
  workItems = 1,
): IrrResult {
  const normalized = normalizeIrrOptions(options);
  let evaluations = 0;
  const evaluate = (rate: QuantiFiDecimalInstance): QuantiFiDecimalInstance => {
    evaluations += 1;
    assertWorkWithinLimit(workItems * evaluations, MAX_TIME_VALUE_WORK, "IRR/XIRR cash-flow evaluations");
    return fn(rate);
  };
  const candidates: IrrRootCandidate[] = [];
  const step = normalized.maxRate.minus(normalized.minRate).div(normalized.scanIntervals);
  let previousRate = normalized.minRate;
  let previousValue = evaluate(previousRate);

  if (previousValue.isZero()) {
    addCandidate(candidates, {
      rate: previousRate,
      residual: previousValue,
      converged: true,
      iterations: 0,
      lowerBound: previousRate,
      upperBound: previousRate,
    }, normalized.tolerance);
  }

  for (let index = 1; index <= normalized.scanIntervals; index += 1) {
    const currentRate = index === normalized.scanIntervals
      ? normalized.maxRate
      : normalized.minRate.add(step.mul(index));
    const currentValue = evaluate(currentRate);

    if (currentValue.isZero()) {
      addCandidate(candidates, {
        rate: currentRate,
        residual: currentValue,
        converged: true,
        iterations: 0,
        lowerBound: currentRate,
        upperBound: currentRate,
      }, normalized.tolerance);
    } else if (!previousValue.isZero() && previousValue.gt(0) !== currentValue.gt(0)) {
      const solved = solveBisection(evaluate, previousRate, currentRate, {
        tolerance: normalized.tolerance,
        maxIterations: normalized.maxIterations,
      });
      addCandidate(candidates, {
        rate: solved.root,
        residual: solved.residual,
        converged: solved.converged,
        iterations: solved.iterations,
        lowerBound: solved.lower,
        upperBound: solved.upper,
      }, normalized.tolerance);
    }

    previousRate = currentRate;
    previousValue = currentValue;
  }

  candidates.sort((left, right) => left.rate.comparedTo(right.rate) ?? 0);
  const roots = Object.freeze(candidates);
  const hasNonConverged = roots.some((candidate) => !candidate.converged);
  const status = hasNonConverged
    ? "non-converged"
    : roots.length === 0
      ? "no-root"
      : roots.length === 1
        ? "unique-root"
        : "multiple-roots";
  return Object.freeze({
    status,
    roots,
    search: Object.freeze({
      minRate: normalized.minRate,
      maxRate: normalized.maxRate,
      scanIntervals: normalized.scanIntervals,
      tolerance: normalized.tolerance,
      maxIterations: normalized.maxIterations,
    }),
  });
}

function assertBothFlowSigns(series: CashFlowSeries, timeline: "period" | "date"): void {
  assertSeries(series, timeline);
  const netByPosition = new Map<string, QuantiFiDecimalInstance>();
  for (const entry of series.entries) {
    const key = entry.timing.type === "period" ? "p:" + entry.timing.period : "d:" + entry.timing.date;
    const current = netByPosition.get(key) ?? new QuantiFiDecimal(0);
    netByPosition.set(key, current.add(moneyToDecimal(entry.amount)));
  }
  let hasInflow = false;
  let hasOutflow = false;
  for (const amount of netByPosition.values()) {
    hasInflow ||= amount.gt(0);
    hasOutflow ||= amount.lt(0);
  }
  if (!hasInflow || !hasOutflow) {
    throw new QuantiFiError("INVALID_ARGUMENT", "IRR and MIRR require positive net inflows and negative net outflows at distinct timeline positions.");
  }
}

/** Finds all bracket-discovered periodic IRR candidates within the configured interval. */
export function calculateIrr(series: CashFlowSeries, options: IrrOptions = {}): IrrResult {
  assertBothFlowSigns(series, "period");
  return findRateRoots((rate) => periodicNpvDecimal(series, rate), options, series.entries.length);
}

/** Finds all bracket-discovered dated XIRR candidates within the configured interval. */
export function calculateXirr(
  series: CashFlowSeries,
  valuationDate: string,
  convention: DayCountConvention,
  options: IrrOptions = {},
): IrrResult {
  assertBothFlowSigns(series, "date");
  parseDateOnly(valuationDate);
  return findRateRoots(
    (rate) => datedNpvDecimal(series, rate, valuationDate, convention),
    options,
    series.entries.length,
  );
}

/**
 * Calculates Modified IRR using negative flows discounted to period zero and positive
 * flows compounded to the last observed period. Cash flows at the same period are netted
 * in Decimal before sign classification, without an intervening currency rounding step.
 */
export function calculateMirr(
  series: CashFlowSeries,
  financeRate: DecimalInput,
  reinvestmentRate: DecimalInput,
): QuantiFiDecimalInstance {
  assertSeries(series, "period");
  const financeBase = new QuantiFiDecimal(1).add(assertRate(financeRate, "financeRate"));
  const reinvestmentBase = new QuantiFiDecimal(1).add(assertRate(reinvestmentRate, "reinvestmentRate"));
  const byPeriod = new Map<number, QuantiFiDecimalInstance>();
  let terminalPeriod = 0;
  for (const entry of series.entries) {
    if (entry.timing.type !== "period") {
      throw new QuantiFiError("INVALID_ARGUMENT", "MIRR requires period-timed cash flows.");
    }
    terminalPeriod = Math.max(terminalPeriod, entry.timing.period);
    const existing = byPeriod.get(entry.timing.period) ?? new QuantiFiDecimal(0);
    byPeriod.set(entry.timing.period, existing.add(moneyToDecimal(entry.amount)));
  }
  if (terminalPeriod < 1) {
    throw new QuantiFiError("INVALID_ARGUMENT", "MIRR requires a terminal cash-flow period greater than zero.");
  }
  let presentValueOfOutflows = new QuantiFiDecimal(0);
  let futureValueOfInflows = new QuantiFiDecimal(0);
  for (const [period, amount] of byPeriod) {
    if (amount.isNegative()) {
      presentValueOfOutflows = presentValueOfOutflows.add(amount.neg().div(financeBase.pow(period)));
    } else if (amount.gt(0)) {
      futureValueOfInflows = futureValueOfInflows.add(amount.mul(reinvestmentBase.pow(terminalPeriod - period)));
    }
  }
  if (!presentValueOfOutflows.gt(0) || !futureValueOfInflows.gt(0)) {
    throw new QuantiFiError("INVALID_ARGUMENT", "MIRR requires positive net inflows and negative net outflows across the timeline.");
  }
  return futureValueOfInflows.div(presentValueOfOutflows)
    .pow(new QuantiFiDecimal(1).div(terminalPeriod))
    .minus(1);
}
