import { MajikMoney } from "@thezelijah/majik-money";
import { QuantiFiError } from "../errors/quanti-fi-error.js";
import { assertPeriod } from "../validation/period.js";
import { parseDateOnly } from "../dates/financial-date.js";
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

/**
 * Creates a validated, immutable cash-flow value.
 * @param input Amount and explicit timing information.
 * @returns Immutable cash-flow value.
 */
export function createCashFlow(input: CashFlowInput): CashFlow {
  if (!(input.amount instanceof MajikMoney)) {
    throw new QuantiFiError(
      "INVALID_ARGUMENT",
      "Cash flow amount must be a MajikMoney instance.",
    );
  }
  let timing: CashFlowTiming;
  if (input.timing.type === "period") {
    timing = Object.freeze({
      type: "period",
      period: assertPeriod(input.timing.period),
    });
  } else {
    timing = Object.freeze({
      type: "date",
      date: parseDateOnly(input.timing.date) as DateOnly,
    });
  }
  const result: CashFlow =
    input.label === undefined
      ? { amount: input.amount, timing }
      : { amount: input.amount, timing, label: input.label };
  return Object.freeze(result);
}
