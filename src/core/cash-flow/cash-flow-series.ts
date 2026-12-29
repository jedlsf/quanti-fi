import { QuantiFiDecimal } from "../numeric/decimal-context.js";
import { QuantiFiError } from "../errors/quanti-fi-error.js";
import { decimalToMoney, moneyToDecimal } from "../numeric/money-adapter.js";
import { assertSameCurrency } from "../validation/currency.js";
import type { CashFlow, CashFlowTiming } from "../types/financial.js";
import { createCashFlow } from "./cash-flow.js";
import { assertArrayLength, MAX_COLLECTION_LENGTH } from "../validation/resource-limits.js";

/** Immutable, single-currency cash-flow collection using one consistent timeline type. */
export class CashFlowSeries {
  /** Ordered cash-flow entries. */
  public readonly entries: readonly CashFlow[];
  /** ISO 4217 currency code shared by every entry. */
  public readonly currencyCode: string;
  /** Timeline kind shared by every entry. */
  public readonly timeline: "period" | "date";

  /** Creates the immutable series after its entries have been validated and ordered. */
  private constructor(
    entries: readonly CashFlow[],
    currencyCode: string,
    timeline: "period" | "date",
  ) {
    this.entries = Object.freeze([...entries]);
    this.currencyCode = currencyCode;
    this.timeline = timeline;
    Object.freeze(this);
  }

  /**
   * Creates a cash-flow series, validating currency, timing, and deterministic order.
   * @param entries Non-empty set of signed cash flows.
   * @returns Immutable ordered series.
   */
  public static create(entries: readonly CashFlow[]): CashFlowSeries {
    assertArrayLength(entries, "cash-flow entries", MAX_COLLECTION_LENGTH);
    if (entries.length === 0)
      throw new QuantiFiError(
        "EMPTY_COLLECTION",
        "Cash-flow series cannot be empty.",
      );
    const snapshots = entries.map((entry) => createCashFlow(entry));
    const currencyCode = assertSameCurrency(
      snapshots.map((entry) => entry.amount),
    );
    const timeline = snapshots[0].timing.type;
    if (snapshots.some((entry) => entry.timing.type !== timeline)) {
      throw new QuantiFiError(
        "INVALID_ARGUMENT",
        "A cash-flow series cannot mix period and date timelines.",
      );
    }
    const sorted = [...snapshots].sort((a, b) => {
      const left = a.timing as CashFlowTiming;
      const right = b.timing as CashFlowTiming;
      if (left.type === "period" && right.type === "period")
        return left.period - right.period;
      if (left.type === "date" && right.type === "date")
        return left.date.localeCompare(right.date);
      return 0;
    });
    return new CashFlowSeries(sorted, currencyCode, timeline);
  }

  /** Sums all signed flows, rounding only at the MajikMoney output boundary. */
  public sum(): ReturnType<typeof decimalToMoney> {
    const total = this.entries.reduce(
      (accumulator, entry) => accumulator.add(moneyToDecimal(entry.amount)),
      new QuantiFiDecimal(0),
    );
    return decimalToMoney(total, this.currencyCode);
  }

  /** Returns entries at a particular period or date. */
  public at(timing: CashFlowTiming): readonly CashFlow[] {
    return this.entries.filter((entry) => {
      if (entry.timing.type !== timing.type) return false;
      return timing.type === "period"
        ? entry.timing.type === "period" &&
            entry.timing.period === timing.period
        : entry.timing.type === "date" && entry.timing.date === timing.date;
    });
  }

  /** Aggregates flows with identical timing positions without mutating the series. */
  public aggregate(): readonly CashFlow[] {
    const totals = new Map<
      string,
      { timing: CashFlowTiming; amount: ReturnType<typeof moneyToDecimal> }
    >();
    for (const entry of this.entries) {
      const key =
        entry.timing.type === "period"
          ? `p:${entry.timing.period}`
          : `d:${entry.timing.date}`;
      const existing = totals.get(key);
      totals.set(key, {
        timing: entry.timing,
        amount: existing
          ? existing.amount.add(moneyToDecimal(entry.amount))
          : moneyToDecimal(entry.amount),
      });
    }
    return Object.freeze(
      [...totals.values()].map((item) =>
        Object.freeze({
          amount: decimalToMoney(item.amount, this.currencyCode),
          timing: item.timing,
        }),
      ),
    );
  }
}
