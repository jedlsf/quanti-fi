import type { MajikMoney } from "@thezelijah/majik-money";

/** Branded ISO calendar date in YYYY-MM-DD form, without a time or timezone. */
export type DateOnly = string & { readonly __dateOnly: unique symbol };

/** Financial day-count conventions supported by the shared date kernel. */
export type DayCountConvention = "ACT/360" | "ACT/365F" | "ACT/ACT-ISDA" | "30/360-US" | "30E/360";

/** A period-indexed or date-indexed cash-flow position. */
export type CashFlowTiming =
  | { readonly type: "period"; readonly period: number }
  | { readonly type: "date"; readonly date: DateOnly };

/** Signed currency amount associated with an explicit financial timeline position. */
export interface CashFlow {
  /** Signed cash amount; inflows are positive and outflows are negative. */
  readonly amount: MajikMoney;
  /** Explicit period or date, including period zero where applicable. */
  readonly timing: CashFlowTiming;
  /** Optional human-readable description. */
  readonly label?: string;
}

/** A calendar period with a non-negative sequential index and exclusive end date. */
export interface FinancialPeriod {
  /** Zero-based period index. */
  readonly index: number;
  /** Inclusive period start. */
  readonly startDate: DateOnly;
  /** Exclusive period end. */
  readonly endDate: DateOnly;
}
