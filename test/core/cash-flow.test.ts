import { describe, expect, it } from "vitest";
import { MajikMoney } from "@thezelijah/majik-money";
import { CashFlowSeries, createCashFlow } from "../../src/index.js";

describe("cash-flow series", () => {
  it("keeps period zero explicit and orders entries deterministically", () => {
    const series = CashFlowSeries.create([
      createCashFlow({ amount: MajikMoney.fromMajor("10", "PHP"), timing: { type: "period", period: 1 } }),
      createCashFlow({ amount: MajikMoney.fromMajor("-100", "PHP"), timing: { type: "period", period: 0 } }),
    ]);
    expect(series.entries[0].timing).toEqual({ type: "period", period: 0 });
    expect(series.sum().toMajorString()).toBe("-90.00");
  });
  it("rejects mixed currencies and mixed timeline kinds", () => {
    const first = createCashFlow({ amount: MajikMoney.fromMajor("1", "PHP"), timing: { type: "period", period: 0 } });
    const second = createCashFlow({ amount: MajikMoney.fromMajor("1", "USD"), timing: { type: "period", period: 1 } });
    expect(() => CashFlowSeries.create([first, second])).toThrow();
  });
});
