import { describe, expect, it } from "vitest";
import { MajikMoney } from "@thezelijah/majik-money";
import { QuantiFiError } from "../../../src/core/errors/quanti-fi-error.js";
import { FixedIncome } from "../../../src/core/fixed-income/index.js";

const money = (amount: string, currency = "USD"): MajikMoney => MajikMoney.fromMajor(amount, currency);
function expectError(run: () => unknown, code: string): void {
  let error: unknown;
  try { run(); } catch (caught) { error = caught; }
  expect(error).toBeInstanceOf(QuantiFiError);
  expect((error as QuantiFiError).code).toBe(code);
}
const bondCashFlows = [
  { paymentDate: "2024-01-01" as never, amount: money("50") },
  { paymentDate: "2024-12-31" as never, amount: money("1050") },
];

describe("FixedIncome coupon and bond cash flows", () => {
  it("calculates accrued coupon interest from an explicit day-count basis", () => {
    const accrued = FixedIncome.accruedInterest({
      notional: money("1000"), annualCouponRate: "0.05",
      accrualStartDate: "2023-01-01" as never, settlementDate: "2023-07-02" as never,
      dayCountConvention: "ACT/365F",
    });
    expect(accrued.toMajorDecimal().toNumber()).toBeCloseTo(24.93, 2);
  });

  it("generates cash flows from ordered and contiguous caller-supplied periods", () => {
    const flows = FixedIncome.generateBondCashFlows({
      notional: money("1000"), annualCouponRate: "0.05", dayCountConvention: "ACT/365F",
      periods: [
        { accrualStartDate: "2023-01-01" as never, accrualEndDate: "2024-01-01" as never, paymentDate: "2024-01-01" as never },
        { accrualStartDate: "2024-01-01" as never, accrualEndDate: "2024-12-31" as never, paymentDate: "2024-12-31" as never, principalRepayment: money("1000") },
      ],
    });
    expect(flows).toHaveLength(2);
    expect(flows[0].amount.toMajorDecimal().toNumber()).toBe(50);
    expect(flows[1].amount.toMajorDecimal().toNumber()).toBe(1050);
  });

  it("rejects invalid coupon periods, negative notional, and non-contiguous schedules", () => {
    expectError(() => FixedIncome.generateBondCashFlows({
      notional: money("1000"), annualCouponRate: "0.05", dayCountConvention: "ACT/365F",
      periods: [{ accrualStartDate: "2023-02-01" as never, accrualEndDate: "2023-01-01" as never, paymentDate: "2023-01-01" as never }],
    }), "INVALID_ARGUMENT");
    expectError(() => FixedIncome.generateBondCashFlows({
      notional: money("-1000"), annualCouponRate: "0.05", dayCountConvention: "ACT/365F",
      periods: [{ accrualStartDate: "2023-01-01" as never, accrualEndDate: "2024-01-01" as never, paymentDate: "2024-01-01" as never }],
    }), "INVALID_ARGUMENT");
    expectError(() => FixedIncome.generateBondCashFlows({
      notional: money("1000"), annualCouponRate: "0.05", dayCountConvention: "ACT/365F",
      periods: [
        { accrualStartDate: "2023-01-01" as never, accrualEndDate: "2023-07-01" as never, paymentDate: "2023-07-01" as never },
        { accrualStartDate: "2023-07-02" as never, accrualEndDate: "2024-01-01" as never, paymentDate: "2024-01-01" as never },
      ],
    }), "INVALID_ARGUMENT");
  });
});

describe("FixedIncome bond prices and yields", () => {
  it("prices dated flows and reconciles dirty and clean bond prices", () => {
    const input = {
      settlementDate: "2023-01-01" as never,
      dayCountConvention: "ACT/365F" as const,
      compoundingFrequency: 1,
      cashFlows: bondCashFlows,
      yieldRate: "0.05",
    };
    expect(FixedIncome.dirtyPrice(input).toMajorDecimal().toNumber()).toBe(1000);
    expect(FixedIncome.cleanPrice({ ...input, accruedInterest: money("10") }).toMajorDecimal().toNumber()).toBe(990);
    expect(FixedIncome.currentYield({ annualCouponPayment: money("50"), marketPrice: money("1000") }).toString()).toBe("0.05");
    const discount = FixedIncome.discountOrPremium({ marketPrice: money("990"), parValue: money("1000") });
    expect(discount.amount.toMajorDecimal().toNumber()).toBe(-10);
    expect(discount.percentageOfPar.toString()).toBe("-0.01");
  });

  it("solves yield to maturity and yield to a supplied call cash-flow schedule", () => {
    const base = {
      settlementDate: "2023-01-01" as never,
      dayCountConvention: "ACT/365F" as const,
      compoundingFrequency: 1,
      marketPrice: money("1000"),
      priceBasis: "dirty" as const,
      solver: { lowerYield: "-0.5", upperYield: "0.5", tolerance: "1e-12" },
    };
    const ytm = FixedIncome.yieldToMaturity({ ...base, cashFlows: bondCashFlows });
    expect(ytm.converged).toBe(true);
    expect(ytm.yield.toNumber()).toBeCloseTo(0.05, 8);
    expect(Math.abs(ytm.residualUnrounded.toNumber())).toBeLessThan(0.01);
    const ytc = FixedIncome.yieldToCall({
      ...base,
      cashFlows: [{ paymentDate: "2024-01-01" as never, amount: money("1025") }],
    });
    expect(ytc.converged).toBe(true);
    expect(ytc.yield.toNumber()).toBeCloseTo(0.025, 8);
  });

  it("evaluates every redemption scenario and selects the lowest converged yield", () => {
    const result = FixedIncome.yieldToWorst({
      settlementDate: "2023-01-01" as never,
      dayCountConvention: "ACT/365F",
      compoundingFrequency: 1,
      marketPrice: money("1000"),
      priceBasis: "dirty",
      solver: { lowerYield: "-0.5", upperYield: "0.5" },
      scenarios: [
        { label: "Call", cashFlows: [{ paymentDate: "2024-01-01" as never, amount: money("1030") }] },
        { label: "Maturity", cashFlows: bondCashFlows },
      ],
    });
    expect(result.scenarios).toHaveLength(2);
    expect(result.selectedLabel).toBe("Call");
    expect(result.yieldToWorst.toNumber()).toBeCloseTo(0.03, 8);
  });

  it("requires explicit accrued interest for clean yield quotes and matching currencies", () => {
    expectError(() => FixedIncome.yieldToMaturity({
      settlementDate: "2023-01-01" as never, dayCountConvention: "ACT/365F", compoundingFrequency: 1,
      cashFlows: bondCashFlows, marketPrice: money("990"), priceBasis: "clean",
    }), "INVALID_ARGUMENT");
    expectError(() => FixedIncome.yieldToMaturity({
      settlementDate: "2023-01-01" as never, dayCountConvention: "ACT/365F", compoundingFrequency: 1,
      cashFlows: [{ paymentDate: "2024-01-01" as never, amount: money("1050", "EUR") }],
      marketPrice: money("1000", "USD"), priceBasis: "dirty",
    }), "CURRENCY_MISMATCH");
    expectError(() => FixedIncome.currentYield({
      annualCouponPayment: money("50", "USD"), marketPrice: money("1000", "EUR"),
    }), "CURRENCY_MISMATCH");
  });
});

describe("FixedIncome duration, convexity, and discount curves", () => {
  it("calculates positive Macaulay/modified duration, convexity, and DV01", () => {
    const result = FixedIncome.riskMeasures({
      settlementDate: "2023-01-01" as never,
      dayCountConvention: "ACT/365F",
      compoundingFrequency: 1,
      cashFlows: bondCashFlows,
      yieldRate: "0.05",
    });
    expect(result.dirtyPrice.toMajorDecimal().toNumber()).toBe(1000);
    expect(result.macaulayDurationYears.toNumber()).toBeGreaterThan(0);
    expect(result.modifiedDurationYears.toNumber()).toBeGreaterThan(0);
    expect(result.convexityYearsSquared.toNumber()).toBeGreaterThan(0);
    expect(result.dv01.toMajorDecimal().toNumber()).toBeGreaterThan(0);
  });

  it("creates and interpolates an immutable discount curve and computes forward rates", () => {
    const curve = FixedIncome.createDiscountCurve({
      referenceDate: "2023-01-01" as never,
      interpolation: "log-linear-discount-factor",
      nodes: [{ timeYears: "1", discountFactor: "0.95" }, { timeYears: "2", discountFactor: "0.88" }],
    });
    expect(FixedIncome.discountFactor(curve, "1").toString()).toBe("0.95");
    expect(FixedIncome.discountFactor(curve, "1.5").toNumber()).toBeCloseTo(Math.sqrt(0.95 * 0.88), 12);
    expect(FixedIncome.discountFactorAtDate({
      curve, date: "2024-01-01" as never, dayCountConvention: "ACT/365F",
    }).toString()).toBe("0.95");
    expect(FixedIncome.forwardRate({ curve, startTimeYears: "1", endTimeYears: "2" }).toNumber())
      .toBeCloseTo(Math.log(0.95 / 0.88), 12);
    expect(FixedIncome.zeroRate({ discountFactor: "0.95", timeYears: "1" }).toNumber())
      .toBeCloseTo(-Math.log(0.95), 12);
    expect(Object.isFrozen(curve.nodes)).toBe(true);
  });

  it("rejects unordered curves, unsupported extrapolation, and invalid day-count queries", () => {
    expectError(() => FixedIncome.createDiscountCurve({
      referenceDate: "2023-01-01" as never, interpolation: "linear-zero-rate",
      nodes: [{ timeYears: "2", discountFactor: "0.9" }, { timeYears: "1", discountFactor: "0.95" }],
    }), "INVALID_ARGUMENT");
    const curve = FixedIncome.createDiscountCurve({
      referenceDate: "2023-01-01" as never, interpolation: "linear-discount-factor",
      nodes: [{ timeYears: "1", discountFactor: "0.95" }],
    });
    expectError(() => FixedIncome.discountFactor(curve, "2"), "INVALID_ARGUMENT");
    expectError(() => FixedIncome.forwardRate({ curve, startTimeYears: "0", endTimeYears: "2" }), "INVALID_ARGUMENT");
  });
});
