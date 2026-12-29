import { MajikMoney } from "@thezelijah/majik-money";
import { QuantiFiError } from "../errors/quanti-fi-error.js";
import { assertPeriod } from "../validation/period.js";
import { parseDateOnly } from "../dates/financial-date.js";
import { decimalToMoney, moneyToDecimal } from "../numeric/money-adapter.js";
import { MAX_CASH_FLOW_LABEL_LENGTH } from "../validation/resource-limits.js";
import type { CashFlow, CashFlowTiming, DateOnly } from "../types/financial.js";

/** Input contract for constructing one explicitly timed cash flow. */
export interface CashFlowInput {
  /** Signed amount; inflow positive, outflow negative. */
  readonly amount: MajikMoney;
  /** Period-zero-based or date-based timing. */
  readonly timing:
    | CashFlowTiming
    | { readonly type: "date"; readonly date: string };
  /** Optional descriptive label. */
  readonly label?: string;
}

function readPlainDataRecord(
  value: unknown,
  field: string,
  allowedKeys: readonly string[],
): Record<string, unknown> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw new QuantiFiError("INVALID_ARGUMENT", field + " must be a plain object.", { field });
  }
  try {
    const prototype = Object.getPrototypeOf(value);
    if (prototype !== Object.prototype && prototype !== null) {
      throw new QuantiFiError("INVALID_ARGUMENT", field + " must be a plain object.", { field });
    }
    const keys = Reflect.ownKeys(value);
    if (keys.length > allowedKeys.length) {
      throw new QuantiFiError("INVALID_ARGUMENT", field + " contains unsupported properties.", { field });
    }
    const result: Record<string, unknown> = Object.create(null) as Record<string, unknown>;
    for (const key of keys) {
      if (typeof key !== "string" || !allowedKeys.includes(key)) {
        throw new QuantiFiError("INVALID_ARGUMENT", field + " contains unsupported properties.", { field });
      }
      const descriptor = Object.getOwnPropertyDescriptor(value, key);
      if (!descriptor || !descriptor.enumerable || !("value" in descriptor)) {
        throw new QuantiFiError("INVALID_ARGUMENT", field + " must not contain accessors or non-enumerable properties.", {
          field, property: key,
        });
      }
      result[key] = descriptor.value;
    }
    return result;
  } catch (cause) {
    if (cause instanceof QuantiFiError) throw cause;
    throw new QuantiFiError("INVALID_ARGUMENT", field + " could not be safely inspected.", { field }, { cause });
  }
}

/**
 * Creates a validated, immutable cash-flow value from own enumerable data properties.
 * Accessor-backed inputs and custom prototype objects are rejected before properties are read.
 * @param input Amount and explicit timing information.
 * @returns Immutable cash-flow value with a defensive money snapshot.
 */
export function createCashFlow(input: CashFlowInput): CashFlow {
  const record = readPlainDataRecord(input, "cash flow", ["amount", "timing", "label"]);
  if (!Object.prototype.hasOwnProperty.call(record, "amount") ||
      !Object.prototype.hasOwnProperty.call(record, "timing")) {
    throw new QuantiFiError("INVALID_ARGUMENT", "Cash flow requires amount and timing properties.");
  }
  const suppliedAmount = record.amount;
  if (!(suppliedAmount instanceof MajikMoney)) {
    throw new QuantiFiError("INVALID_ARGUMENT", "Cash flow amount must be a MajikMoney instance.");
  }
  const amount = decimalToMoney(moneyToDecimal(suppliedAmount), suppliedAmount.currency.code);

  const timingRecord = readPlainDataRecord(record.timing, "cash-flow timing", ["type", "period", "date"]);
  const timingType = timingRecord.type;
  let timing: CashFlowTiming;
  if (timingType === "period") {
    if (Object.prototype.hasOwnProperty.call(timingRecord, "date") ||
        !Object.prototype.hasOwnProperty.call(timingRecord, "period")) {
      throw new QuantiFiError("INVALID_ARGUMENT", "Period timing requires only a period value.");
    }
    timing = Object.freeze({
      type: "period",
      period: assertPeriod(timingRecord.period as number),
    });
  } else if (timingType === "date") {
    if (Object.prototype.hasOwnProperty.call(timingRecord, "period") ||
        !Object.prototype.hasOwnProperty.call(timingRecord, "date") ||
        typeof timingRecord.date !== "string") {
      throw new QuantiFiError("INVALID_ARGUMENT", "Date timing requires only a YYYY-MM-DD date string.");
    }
    timing = Object.freeze({
      type: "date",
      date: parseDateOnly(timingRecord.date) as DateOnly,
    });
  } else {
    throw new QuantiFiError("INVALID_ARGUMENT", "Cash-flow timing type must be period or date.");
  }

  const label = record.label;
  if (label !== undefined && typeof label !== "string") {
    throw new QuantiFiError("INVALID_ARGUMENT", "Cash-flow label must be a string.");
  }
  if (typeof label === "string" && label.length > MAX_CASH_FLOW_LABEL_LENGTH) {
    throw new QuantiFiError("RESOURCE_LIMIT_EXCEEDED", "Cash-flow label exceeds the supported text length.", {
      maximum: MAX_CASH_FLOW_LABEL_LENGTH,
      actual: label.length,
    });
  }

  const result: CashFlow =
    label === undefined
      ? { amount, timing }
      : { amount, timing, label };
  return Object.freeze(result);
}
