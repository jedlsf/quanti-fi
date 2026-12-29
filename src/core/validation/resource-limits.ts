import { QuantiFiError } from "../errors/quanti-fi-error.js";

/** Maximum descriptive label length for one cash-flow record. */
export const MAX_CASH_FLOW_LABEL_LENGTH = 1_024;
/** Maximum number of items accepted by a general linear collection operation. */
export const MAX_COLLECTION_LENGTH = 100_000;
/** Maximum number of rows or columns accepted by a matrix operation. */
export const MAX_MATRIX_DIMENSION = 128;
/** Maximum number of scalar entries accepted in one matrix. */
export const MAX_MATRIX_ELEMENTS = 16_384;
/** Maximum amortization rows materialized by one schedule. */
export const MAX_AMORTIZATION_PERIODS = 10_000;
/** Maximum assets supported by portfolio-specific matrix calculations. */
export const MAX_PORTFOLIO_ASSETS = 128;
/** Maximum source cells materialized by a portfolio return-series operation. */
export const MAX_PORTFOLIO_SERIES_CELLS = 1_000_000;
/** Maximum estimated scalar work for one portfolio cross-domain operation. */
export const MAX_PORTFOLIO_WORK = 25_000_000;
/** Maximum estimated flow × iteration work for one bond-yield calculation. */
export const MAX_FIXED_INCOME_WORK = 25_000_000;
/** Maximum estimated flow × evaluation work for one IRR/XIRR search. */
export const MAX_TIME_VALUE_WORK = 25_000_000;
/** Maximum number of sampled mean-variance frontier points. */
export const MAX_FRONTIER_LEVELS = 100;

/**
 * Validates a standard dense array before a caller copies, maps, sorts, or allocates from it.
 * Accessor entries, holes, custom array properties, and non-standard array prototypes are rejected.
 */
export function assertArrayLength(
  value: unknown,
  field: string,
  maximum = MAX_COLLECTION_LENGTH,
  minimum = 0,
): asserts value is readonly unknown[] {
  if (!Array.isArray(value)) {
    throw new QuantiFiError("INVALID_ARGUMENT", field + " must be an array.", { field });
  }
  try {
    const actual: unknown = value.length;
    if (typeof actual !== "number" || !Number.isSafeInteger(actual) || actual < 0) {
      throw new QuantiFiError("INVALID_ARGUMENT", field + " must expose a valid array length.", { field });
    }
    if (actual < minimum) {
      throw new QuantiFiError("INVALID_ARGUMENT", field + " contains fewer items than permitted.", {
        field, minimum, actual,
      });
    }
    if (actual > maximum) {
      throw new QuantiFiError("RESOURCE_LIMIT_EXCEEDED", field + " exceeds the supported collection size.", {
        field, maximum, actual,
      });
    }
    if (Object.getPrototypeOf(value) !== Array.prototype) {
      throw new QuantiFiError("INVALID_ARGUMENT", field + " must use the standard array prototype.", { field });
    }
    const keys = Reflect.ownKeys(value);
    if (keys.length !== actual + 1 || keys.some((key) =>
      key !== "length" && (typeof key !== "string" || !/^(0|[1-9]\d*)$/.test(key)))) {
      throw new QuantiFiError("INVALID_ARGUMENT", field + " must not contain custom array properties.", { field });
    }
    for (let index = 0; index < actual; index += 1) {
      const descriptor = Object.getOwnPropertyDescriptor(value, String(index));
      if (!descriptor || !descriptor.enumerable || !("value" in descriptor)) {
        throw new QuantiFiError("INVALID_ARGUMENT", field + " must not contain holes or accessor entries.", {
          field, index,
        });
      }
    }
  } catch (cause) {
    if (cause instanceof QuantiFiError) throw cause;
    throw new QuantiFiError("INVALID_ARGUMENT", field + " must be a standard dense array.", { field }, { cause });
  }
}

/** Rejects a computed work estimate before entering an expensive nested loop. */
export function assertWorkWithinLimit(
  estimatedWork: number,
  maximum: number,
  field: string,
): void {
  if (!Number.isSafeInteger(estimatedWork) || estimatedWork < 0 || estimatedWork > maximum) {
    throw new QuantiFiError("RESOURCE_LIMIT_EXCEEDED", field + " exceeds the supported computational work limit.", {
      field, maximum,
    });
  }
}
