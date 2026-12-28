import { QuantiFiError } from "../errors/quanti-fi-error.js";
import { assertPeriod } from "../validation/period.js";
import { daysBetween, parseDateOnly } from "../dates/financial-date.js";
import type { DateOnly, FinancialPeriod } from "../types/financial.js";

/** A caller-owned assumption with optional provenance metadata. */
export interface Assumption<T> {
  readonly id: string;
  readonly value: T;
  readonly source?: string;
  readonly notes?: string;
}

/** One indexed observation in a forecast. */
export interface ForecastPoint<T> {
  readonly period: number;
  readonly value: T;
}

/** Immutable sequence of forecast values aligned to increasing period indices. */
export interface Forecast<T> {
  readonly points: readonly ForecastPoint<T>[];
}

/** Named scenario overlay containing explicit assumption replacements. */
export interface Scenario<
  T extends Readonly<Record<string, unknown>> = Readonly<
    Record<string, unknown>
  >,
> {
  readonly name: string;
  readonly assumptions: Readonly<T>;
}

/**
 * Creates a validated date-bounded financial period.
 * @param input Period identity and inclusive-start/exclusive-end dates.
 */
export function createFinancialPeriod(input: {
  readonly index: number;
  readonly startDate: string;
  readonly endDate: string;
}): FinancialPeriod {
  const index = assertPeriod(input.index);
  const startDate = parseDateOnly(input.startDate);
  const endDate = parseDateOnly(input.endDate);
  if (daysBetween(startDate, endDate) <= 0) {
    throw new QuantiFiError(
      "INVALID_PERIOD",
      "Financial period endDate must be after startDate.",
    );
  }
  return Object.freeze({
    index,
    startDate: startDate as DateOnly,
    endDate: endDate as DateOnly,
  });
}

/** Creates a frozen assumption value without taking ownership of nested objects. */
export function createAssumption<T>(input: Assumption<T>): Assumption<T> {
  if (!/^[a-zA-Z][a-zA-Z0-9._-]*$/.test(input.id)) {
    throw new QuantiFiError(
      "INVALID_ARGUMENT",
      "Assumption id must be a non-empty identifier.",
      { id: input.id },
    );
  }
  return Object.freeze({ ...input });
}

/** Creates a forecast with unique, ascending, zero-based period indices. */
export function createForecast<T>(
  points: readonly ForecastPoint<T>[],
): Forecast<T> {
  if (points.length === 0)
    throw new QuantiFiError(
      "EMPTY_COLLECTION",
      "Forecast must contain at least one point.",
    );
  const copied = points.map((point) =>
    Object.freeze({ period: assertPeriod(point.period), value: point.value }),
  );
  for (let index = 1; index < copied.length; index += 1) {
    if (copied[index].period <= copied[index - 1].period) {
      throw new QuantiFiError(
        "INVALID_PERIOD",
        "Forecast period indices must be strictly increasing.",
      );
    }
  }
  return Object.freeze({ points: Object.freeze(copied) });
}

/** Creates an immutable scenario overlay after copying the assumptions map. */
export function createScenario<T extends Readonly<Record<string, unknown>>>(
  name: string,
  assumptions: T,
): Scenario<T> {
  if (name.trim().length === 0)
    throw new QuantiFiError(
      "INVALID_ARGUMENT",
      "Scenario name cannot be empty.",
    );
  return Object.freeze({
    name,
    assumptions: Object.freeze({ ...assumptions }),
  });
}

/** Applies a scenario overlay to a base assumptions record without mutating either input. */
export function applyScenario<T extends Readonly<Record<string, unknown>>>(
  base: T,
  scenario: Scenario<Readonly<Partial<T>>>,
): Readonly<T> {
  return Object.freeze({ ...base, ...scenario.assumptions });
}
