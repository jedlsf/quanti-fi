import { describe, expect, it } from "vitest";
import { MajikMoney } from "@thezelijah/majik-money";
import { QuantiFiError } from "../../src/core/errors/quanti-fi-error.js";
import { createCashFlow } from "../../src/core/cash-flow/cash-flow.js";
import { CashFlowSeries } from "../../src/core/cash-flow/cash-flow-series.js";
import { TimeValueOfMoney } from "../../src/core/time-value/time-value-of-money.js";

function money(amount: string, currency = "USD"): MajikMoney {
  return MajikMoney.fromMajor(amount, currency);
}

function periodSeries(amounts: readonly string[], currency = "USD"): CashFlowSeries {
  return CashFlowSeries.create(amounts.map((amount, period) => createCashFlow({
    amount: money(amount, currency),
    timing: { type: "period", period },
  })));
}

function dateSeries(entries: readonly { amount: string; date: string }[], currency = "USD"): CashFlowSeries {
  return CashFlowSeries.create(entries.map((entry) => createCashFlow({
    amount: money(entry.amount, currency),
    timing: { type: "date", date: entry.date },
  })));
}

function expectError(callback: () => unknown, code: string): void {
  let thrown: unknown;
  try {
    callback();
  } catch (error) {
    thrown = error;
  }
  expect(thrown).toBeInstanceOf(QuantiFiError);
  expect((thrown as QuantiFiError).code).toBe(code);
}

describe("TimeValueOfMoney single cash flows", () => {
  it("discounts and compounds a single cash flow consistently", () => {
    const future = money("121");
    const present = TimeValueOfMoney.presentValue(future, "0.1", 2);
    expect(present.toMajorDecimal().toFixed(2)).toBe("100.00");
    expect(TimeValueOfMoney.futureValue(present, "0.1", 2).toMajorDecimal().toFixed(2)).toBe("121.00");
  });

  it("supports zero rates and zero elapsed periods", () => {
    expect(TimeValueOfMoney.presentValue(money("100"), "0", 3).toMajorDecimal().toString()).toBe("100");
    expect(TimeValueOfMoney.futureValue(money("100"), "0.1", 0).toMajorDecimal().toString()).toBe("100");
  });

  it("rejects invalid discrete rates and period counts", () => {
    expectError(() => TimeValueOfMoney.presentValue(money("100"), "-1", 1), "INVALID_ARGUMENT");
    expectError(() => TimeValueOfMoney.futureValue(money("100"), "0.1", -1), "INVALID_PERIOD");
  });
});

describe("TimeValueOfMoney annuities and perpetuities", () => {
  it("calculates ordinary annuity present and future values", () => {
    expect(TimeValueOfMoney.presentValueOrdinaryAnnuity(money("100"), "0.1", 3).toMajorDecimal().toFixed(2)).toBe("248.69");
    expect(TimeValueOfMoney.futureValueOrdinaryAnnuity(money("100"), "0.1", 3).toMajorDecimal().toFixed(2)).toBe("331.00");
  });

  it("calculates annuity-due values one period earlier than ordinary annuities", () => {
    const ordinary = TimeValueOfMoney.presentValueOrdinaryAnnuity(money("100"), "0.1", 3);
    const due = TimeValueOfMoney.presentValueAnnuityDue(money("100"), "0.1", 3);
    expect(due.toMajorDecimal().toFixed(2)).toBe("273.55");
    expect(due.toMajorDecimal().minus(ordinary.toMajorDecimal()).toFixed(2)).toBe("24.86");
    expect(TimeValueOfMoney.futureValueAnnuityDue(money("100"), "0.1", 3).toMajorDecimal().toFixed(2)).toBe("364.10");
  });

  it("values a deferred ordinary or due annuity using explicit deferral periods", () => {
    expect(TimeValueOfMoney.presentValueDeferredAnnuity(money("100"), "0.1", 3, 2).toMajorDecimal().toFixed(2)).toBe("205.52");
    expect(TimeValueOfMoney.presentValueDeferredAnnuity(money("100"), "0.1", 3, 1, "due").toMajorDecimal().toFixed(2)).toBe("248.69");
  });

  it("handles zero-rate annuities without division by zero", () => {
    expect(TimeValueOfMoney.presentValueOrdinaryAnnuity(money("100"), "0", 3).toMajorDecimal().toString()).toBe("300");
    expect(TimeValueOfMoney.futureValueAnnuityDue(money("100"), "0", 3).toMajorDecimal().toString()).toBe("300");
  });

  it("calculates level, growing, and growing-annuity present values", () => {
    expect(TimeValueOfMoney.presentValuePerpetuity(money("100"), "0.1").toMajorDecimal().toString()).toBe("1000");
    expect(TimeValueOfMoney.presentValueGrowingPerpetuity(money("100"), "0.02", "0.1").toMajorDecimal().toString()).toBe("1250");
    expect(TimeValueOfMoney.presentValueGrowingAnnuity(money("100"), "0.02", "0.1", 3).toMajorDecimal().toFixed(2)).toBe("253.37");
    expect(TimeValueOfMoney.presentValueGrowingAnnuity(money("100"), "0.1", "0.1", 3).toMajorDecimal().toFixed(2)).toBe("272.73");
    expect(TimeValueOfMoney.futureValueGrowingAnnuity(money("100"), "0.1", "0.1", 3).toMajorDecimal().toFixed(2)).toBe("363.00");
  });

  it("requires a discount rate greater than growth for growing perpetuities", () => {
    expectError(() => TimeValueOfMoney.presentValuePerpetuity(money("100"), "0"), "INVALID_ARGUMENT");
    expectError(() => TimeValueOfMoney.presentValueGrowingPerpetuity(money("100"), "0.1", "0.1"), "INVALID_ARGUMENT");
  });
});

describe("TimeValueOfMoney continuous compounding", () => {
  it("calculates present and future values with a continuous rate", () => {
    expect(TimeValueOfMoney.futureValueContinuous(money("100"), "0.1", "2").toMajorDecimal().toFixed(2)).toBe("122.14");
    expect(TimeValueOfMoney.presentValueContinuous(money("122.140275816"), "0.1", "2").toMajorDecimal().toFixed(2)).toBe("100.00");
  });
});

describe("TimeValueOfMoney net present value", () => {
  it("includes period zero and preserves signed cash-flow conventions", () => {
    expect(TimeValueOfMoney.netPresentValue(periodSeries(["-100", "60", "60"]), "0.1").toMajorDecimal().toFixed(2)).toBe("4.13");
    expect(TimeValueOfMoney.netPresentValue(periodSeries(["-100", "100"]), "0").toMajorDecimal().toString()).toBe("0");
  });

  it("rejects a date-timeline series passed to periodic NPV", () => {
    expectError(() => TimeValueOfMoney.netPresentValue(dateSeries([
      { amount: "-100", date: "2024-01-01" },
      { amount: "110", date: "2025-01-01" },
    ]), "0.1"), "INVALID_ARGUMENT");
  });
});

describe("TimeValueOfMoney XNPV", () => {
  it("discounts irregular dated flows from an explicit valuation date and basis", () => {
    const flows = dateSeries([
      { amount: "-100", date: "2024-01-01" },
      { amount: "110", date: "2025-01-01" },
    ]);
    expect(TimeValueOfMoney.xnpv(flows, "0.1", "2024-01-01", "ACT/ACT-ISDA").toMajorDecimal().toFixed(2)).toBe("0.00");
  });

  it("accepts cash flows before the valuation date and rejects periodic timelines", () => {
    const flows = dateSeries([
      { amount: "-110", date: "2023-01-01" },
      { amount: "100", date: "2024-01-01" },
    ]);
    expect(TimeValueOfMoney.xnpv(flows, "0.1", "2024-01-01", "ACT/ACT-ISDA")).toBeInstanceOf(MajikMoney);
    expectError(() => TimeValueOfMoney.xnpv(periodSeries(["-100", "110"]), "0.1", "2024-01-01", "ACT/ACT-ISDA"), "INVALID_ARGUMENT");
  });
});

describe("TimeValueOfMoney IRR and XIRR", () => {
  it("finds a unique periodic IRR and exposes diagnostics", () => {
    const result = TimeValueOfMoney.irr(periodSeries(["-100", "60", "60"]));
    expect(result.status).toBe("unique-root");
    expect(result.roots).toHaveLength(1);
    expect(result.roots[0].converged).toBe(true);
    expect(result.roots[0].rate.toFixed(4)).toBe("0.1307");
  });

  it("reports multiple IRRs rather than selecting one arbitrarily", () => {
    const result = TimeValueOfMoney.irr(periodSeries(["-100", "230", "-132"]));
    expect(result.status).toBe("multiple-roots");
    expect(result.roots.length).toBe(2);
  });

  it("reports no root when every root lies outside the configured search interval", () => {
    const result = TimeValueOfMoney.irr(periodSeries(["-100", "1000000"]), { maxRate: "10" });
    expect(result.status).toBe("no-root");
    expect(result.roots).toHaveLength(0);
  });

  it("rejects invalid search intervals and tolerances", () => {
    expectError(() => TimeValueOfMoney.irr(periodSeries(["-100", "110"]), { minRate: "-1" }), "INVALID_ARGUMENT");
    expectError(() => TimeValueOfMoney.irr(periodSeries(["-100", "110"]), { scanIntervals: 1 }), "INVALID_ARGUMENT");
    expectError(() => TimeValueOfMoney.irr(periodSeries(["-100", "110"]), { tolerance: "0" }), "INVALID_ARGUMENT");
  });

  it("reports solver non-convergence instead of hiding an unfinished root", () => {
    const result = TimeValueOfMoney.irr(periodSeries(["-100", "60", "60"]), { maxIterations: 1, tolerance: "1e-30" });
    expect(result.status).toBe("non-converged");
    expect(result.roots.some((candidate) => !candidate.converged)).toBe(true);
  });

  it("does not treat zero-valued flows as positive inflows", () => {
    expectError(() => TimeValueOfMoney.irr(periodSeries(["-100", "0"])), "INVALID_ARGUMENT");
  });

  it("rejects a cash-flow series without both inflows and outflows", () => {
    expectError(() => TimeValueOfMoney.irr(periodSeries(["-100", "-50"])), "INVALID_ARGUMENT");
  });

  it("finds XIRR with an explicit valuation date and day-count convention", () => {
    const flows = dateSeries([
      { amount: "-100", date: "2024-01-01" },
      { amount: "110", date: "2025-01-01" },
    ]);
    const result = TimeValueOfMoney.xirr(flows, "2024-01-01", "ACT/ACT-ISDA");
    expect(result.status).toBe("unique-root");
    expect(result.roots[0].rate.toFixed(4)).toBe("0.1000");
  });
});

describe("TimeValueOfMoney MIRR", () => {
  it("uses separate finance and reinvestment rates", () => {
    expect(TimeValueOfMoney.mirr(periodSeries(["-100", "50", "60"]), "0.1", "0.1").toFixed(4)).toBe("0.0724");
  });

  it("rejects a missing positive or negative net cash flow", () => {
    expectError(() => TimeValueOfMoney.mirr(periodSeries(["-100", "-50"]), "0.1", "0.1"), "INVALID_ARGUMENT");
  });
});
