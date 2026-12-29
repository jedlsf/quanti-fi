import { describe, expect, it } from "vitest";
import { Decimal } from "decimal.js";
import { MajikMoney } from "@thezelijah/majik-money";
import {
  CashFlowSeries,
  FixedIncome,
  LoansAndCredit,
  PortfolioManagement,
  QuantiFiDecimal,
  QuantiFiError,
  TaxProfile,
  TimeValueOfMoney,
  assertSameCurrency,
  binomialProbability,
  buildPayload,
  createCashFlow,
  greatestCommonDivisor,
  identityMatrix,
  matrixFrom,
  mean,
  modularExponentiation,
  parseDateOnly,
  parsePayload,
  poissonProbability,
  solveBisection,
  toDecimal,
} from "../../src/index.js";

function money(amount: string): MajikMoney {
  return MajikMoney.fromMajor(amount, "PHP");
}

function expectErrorCode(run: () => unknown, code: string): void {
  let caught: unknown;
  try {
    run();
  } catch (error) {
    caught = error;
  }
  expect(caught).toBeInstanceOf(QuantiFiError);
  expect((caught as QuantiFiError).code).toBe(code);
}

describe("security hardening: decimal bounds and shared runtime state", () => {
  it("accepts quadrillion and quintillion values without imposing a small money ceiling", () => {
    expect(toDecimal("1e15").toString()).toBe("1000000000000000");
    expect(toDecimal("1e18").toString()).toBe("1000000000000000000");
    expect(toDecimal("1e10000").toString()).toBe("1e+10000");
    expect(toDecimal(new Decimal("123.456")).toString()).toBe("123.456");
  });

  it("rejects pathological decimal text and exponent values", () => {
    expectErrorCode(() => toDecimal("1".repeat(1_025)), "RESOURCE_LIMIT_EXCEEDED");
    expectErrorCode(() => toDecimal("1e10001"), "RESOURCE_LIMIT_EXCEEDED");
    expectErrorCode(() => toDecimal("1e-10001"), "RESOURCE_LIMIT_EXCEEDED");
  });

  it("prevents mutation of the shared Decimal constructor through imported and instance references", () => {
    const value = toDecimal("1.234567890123456789");
    const instanceConstructor = (value as unknown as { constructor: typeof QuantiFiDecimal }).constructor;

    expect(Object.isFrozen(QuantiFiDecimal)).toBe(true);
    expect(Object.isFrozen(QuantiFiDecimal.prototype)).toBe(true);
    expect(() => QuantiFiDecimal.set({ precision: 2 })).toThrow();
    expect(() => instanceConstructor.set({ precision: 2 })).toThrow();
    expect(QuantiFiDecimal.precision).toBe(100);
    expect(toDecimal("1.234567890123456789").toString()).toBe("1.234567890123456789");
  });

  it("does not stringify rejected caller values while building validation errors", () => {
    let stringifierCalled = false;
    const hostile = {
      toString() {
        stringifierCalled = true;
        throw new Error("unexpected coercion");
      },
    };
    expectErrorCode(() => toDecimal(hostile as never), "INVALID_NUMBER");
    expect(stringifierCalled).toBe(false);
  });
});

describe("security hardening: bounded payload parsing and defensive snapshots", () => {
  it("rejects oversized JSON text before JSON.parse", () => {
    expectErrorCode(() => parsePayload(" ".repeat(1_048_577)), "RESOURCE_LIMIT_EXCEEDED");
  });

  it("deep-copies and recursively freezes parsed payload data", () => {
    const original = { account: { balance: "125.00" }, labels: ["opening", "verified"] };
    const parsed = parsePayload(buildPayload({ kind: "ledger-entry", version: 1, data: original }));
    original.account.balance = "999999.00";
    original.labels[0] = "tampered";

    const data = parsed.data as { account: { balance: string }; labels: string[] };
    expect(data.account.balance).toBe("125.00");
    expect(data.labels[0]).toBe("opening");
    expect(Object.isFrozen(data)).toBe(true);
    expect(Object.isFrozen(data.account)).toBe(true);
    expect(Object.isFrozen(data.labels)).toBe(true);
  });

  it("rejects accessor-backed payload properties without executing getters", () => {
    let getterExecuted = false;
    const unsafeData = Object.create(null) as Record<string, unknown>;
    Object.defineProperty(unsafeData, "secret", {
      enumerable: true,
      get() {
        getterExecuted = true;
        return "unexpected";
      },
    });
    const envelope = buildPayload({ kind: "untrusted", version: 1, data: unsafeData });
    expectErrorCode(() => parsePayload(envelope), "INVALID_PAYLOAD");
    expect(getterExecuted).toBe(false);
  });

  it("keeps prototype-looking JSON keys inert and rejects cyclic payloads", () => {
    const parsed = parsePayload(
      '{"schema":"@thezelijah/quanti-fi","kind":"untrusted","version":1,"data":{"__proto__":{"polluted":true}}}',
    );
    const data = parsed.data as Record<string, unknown>;
    expect(Object.getPrototypeOf(data)).toBe(null);
    expect(Object.prototype.hasOwnProperty.call(data, "__proto__")).toBe(true);
    expect((Object.prototype as { polluted?: boolean }).polluted).toBeUndefined();

    const cyclic: { self?: unknown } = {};
    cyclic.self = cyclic;
    expectErrorCode(
      () => parsePayload(buildPayload({ kind: "cyclic", version: 1, data: cyclic })),
      "INVALID_PAYLOAD",
    );
  });

  it("rejects values that JSON cannot preserve safely and oversized property sets", () => {
    expectErrorCode(
      () => parsePayload(buildPayload({ kind: "infinite", version: 1, data: { value: Number.POSITIVE_INFINITY } })),
      "INVALID_PAYLOAD",
    );
    expectErrorCode(
      () => parsePayload(buildPayload({ kind: "unsafe-integer", version: 1, data: { value: Number.MAX_SAFE_INTEGER + 1 } })),
      "INVALID_PAYLOAD",
    );
    expectErrorCode(
      () => parsePayload(buildPayload({ kind: "undefined", version: 1, data: { value: undefined } })),
      "INVALID_PAYLOAD",
    );

    const tooManyKeys = Object.fromEntries(Array.from({ length: 513 }, (_, index) => ["key-" + index, index]));
    expectErrorCode(
      () => parsePayload(buildPayload({ kind: "wide-object", version: 1, data: tooManyKeys })),
      "RESOURCE_LIMIT_EXCEEDED",
    );
    expectErrorCode(
      () => buildPayload({ kind: "x".repeat(129), version: 1, data: null }),
      "INVALID_PAYLOAD",
    );
  });
});

describe("security hardening: arrays, matrices, and iterative algorithms", () => {
  it("rejects collection and shared money aggregation inputs above the bounded size", () => {
    expectErrorCode(() => mean(Array.from({ length: 100_001 }, () => "1")), "RESOURCE_LIMIT_EXCEEDED");
    expectErrorCode(() => assertSameCurrency(new Array<MajikMoney>(100_001)), "RESOURCE_LIMIT_EXCEEDED");
  });

  it("rejects sparse and accessor-backed arrays without executing accessors", () => {
    let getterExecuted = false;
    const accessorArray: string[] = [];
    accessorArray.length = 1;
    Object.defineProperty(accessorArray, "0", {
      enumerable: true,
      get() {
        getterExecuted = true;
        return "1";
      },
    });
    expectErrorCode(() => mean(accessorArray), "INVALID_ARGUMENT");
    expect(getterExecuted).toBe(false);

    const sparse = new Array<string>(1);
    expectErrorCode(() => mean(sparse), "INVALID_ARGUMENT");

    const hostileArray = new Proxy<string[]>([], {
      get(target, property, receiver) {
        if (property === "length") throw new Error("hostile length trap");
        return Reflect.get(target, property, receiver) as unknown;
      },
    });
    expectErrorCode(() => mean(hostileArray), "INVALID_ARGUMENT");

    const accessorRow: string[] = [];
    accessorRow.length = 1;
    Object.defineProperty(accessorRow, "0", {
      enumerable: true,
      get() {
        getterExecuted = true;
        return "1";
      },
    });
    expectErrorCode(() => matrixFrom([accessorRow]), "INVALID_ARGUMENT");
    expect(getterExecuted).toBe(false);
  });

  it("bounds matrix allocation and dimension work before output allocation", () => {
    expectErrorCode(() => identityMatrix(129), "RESOURCE_LIMIT_EXCEEDED");
    expectErrorCode(
      () => matrixFrom([Array.from({ length: 129 }, () => "1")]),
      "RESOURCE_LIMIT_EXCEEDED",
    );
  });

  it("bounds probability loops and exact BigInt algorithms", () => {
    expectErrorCode(() => poissonProbability("1", 100_001), "RESOURCE_LIMIT_EXCEEDED");
    expectErrorCode(() => binomialProbability(100_001, 0, "0.5"), "RESOURCE_LIMIT_EXCEEDED");
    expectErrorCode(() => greatestCommonDivisor(1n << 16_385n, 3n), "RESOURCE_LIMIT_EXCEEDED");
    expectErrorCode(() => modularExponentiation(2n, 1n << 16_385n, 17n), "RESOURCE_LIMIT_EXCEEDED");
    expect(greatestCommonDivisor(1_000_000_000_000_000_000n, 250_000_000_000_000_000n)).toBe(250_000_000_000_000_000n);
  });

  it("bounds amortization schedules and root-solver iteration controls", () => {
    expectErrorCode(
      () => LoansAndCredit.amortizationSchedule({
        principal: money("1000"),
        periodicRate: "0.01",
        numberOfPayments: 10_001,
      }),
      "RESOURCE_LIMIT_EXCEEDED",
    );
    expectErrorCode(
      () => solveBisection((value) => value.minus(2), 0, 4, { maxIterations: 100_001 }),
      "INVALID_ARGUMENT",
    );
  });
});

describe("security hardening: portfolio, bond, tax, and date workload bounds", () => {
  it("bounds IRR scan density and total cash-flow evaluation work", () => {
    const cashFlows = CashFlowSeries.create([
      createCashFlow({ amount: money("-100"), timing: { type: "period", period: 0 } }),
      createCashFlow({ amount: money("110"), timing: { type: "period", period: 1 } }),
    ]);
    expectErrorCode(
      () => TimeValueOfMoney.irr(cashFlows, { scanIntervals: 100_001 }),
      "INVALID_ARGUMENT",
    );
  });

  it("bounds portfolio asset matrices and sampled frontier points", () => {
    const oversizedCovariance = Array.from(
      { length: 129 },
      () => Array.from({ length: 129 }, () => "0"),
    );
    expectErrorCode(
      () => PortfolioManagement.portfolioVariance({
        weights: Array.from({ length: 129 }, () => "0"),
        covarianceMatrix: oversizedCovariance,
      }),
      "RESOURCE_LIMIT_EXCEEDED",
    );
    expectErrorCode(
      () => PortfolioManagement.meanVarianceFrontier({
        expectedAssetReturns: ["0.05"],
        covarianceMatrix: [["0.01"]],
        riskAversionLevels: Array.from({ length: 101 }, () => "1"),
      }),
      "RESOURCE_LIMIT_EXCEEDED",
    );
  });

  it("rejects bond yield workloads that exceed the aggregate cash-flow × iteration budget", () => {
    const cashFlows = Array.from({ length: 251 }, () => ({
      paymentDate: parseDateOnly("2027-01-01"),
      amount: money("1"),
    }));
    expectErrorCode(
      () => FixedIncome.yieldToMaturity({
        settlementDate: parseDateOnly("2026-01-01"),
        dayCountConvention: "ACT/365F",
        compoundingFrequency: 1,
        cashFlows,
        marketPrice: money("251"),
        priceBasis: "dirty",
        solver: { maxIterations: 100_000 },
      }),
      "RESOURCE_LIMIT_EXCEEDED",
    );
  });

  it("bounds tax profile rule lists, progressive brackets, and source metadata strings", () => {
    const tooManyRules = Array.from({ length: 10_001 }, (_, index) => ({
      id: "rule-" + index,
      version: "1",
      calculation: { kind: "percentage" as const, rate: "0.1" },
    }));
    expectErrorCode(
      () => TaxProfile.create({ id: "security", name: "Security", rules: tooManyRules }),
      "RESOURCE_LIMIT_EXCEEDED",
    );

    const tooManyBrackets = Array.from({ length: 1_001 }, () => ({ upTo: null, rate: "0.1" }));
    expectErrorCode(
      () => TaxProfile.create({
        id: "security",
        name: "Security",
        rules: [{
          id: "progressive",
          version: "1",
          calculation: { kind: "progressive", brackets: tooManyBrackets },
        }],
      }),
      "RESOURCE_LIMIT_EXCEEDED",
    );

    expectErrorCode(
      () => TaxProfile.create({
        id: "security",
        name: "Security",
        rules: [],
        source: { name: "x".repeat(1_025) },
      }),
      "RESOURCE_LIMIT_EXCEEDED",
    );
  });

  it("rejects oversized date strings before regular-expression parsing", () => {
    expectErrorCode(() => parseDateOnly("2".repeat(100_000)), "INVALID_DATE");
  });
});

describe("security hardening: immutable financial inputs", () => {
  it("prevents later caller mutation from changing a created cash-flow series", () => {
    const timing = { type: "period" as const, period: 0 };
    const entry = { amount: money("-100"), timing };
    const series = CashFlowSeries.create([entry]);

    timing.period = 12;
    entry.amount = money("-999");

    expect(series.entries[0].amount.toMajorDecimal().toString()).toBe("-100");
    expect(series.entries[0].timing).toEqual({ type: "period", period: 0 });
    expect(Object.isFrozen(series.entries[0])).toBe(true);
    expect(Object.isFrozen(series.entries[0].timing)).toBe(true);
  });

  it("rejects cash-flow accessors without invoking caller getters and bounds labels", () => {
    let getterExecuted = false;
    const unsafe = { timing: { type: "period", period: 0 } } as Record<string, unknown>;
    Object.defineProperty(unsafe, "amount", {
      enumerable: true,
      get() {
        getterExecuted = true;
        return money("1");
      },
    });
    expectErrorCode(() => createCashFlow(unsafe as never), "INVALID_ARGUMENT");
    expect(getterExecuted).toBe(false);

    expectErrorCode(
      () => createCashFlow({
        amount: money("1"),
        timing: { type: "period", period: 0 },
        label: "x".repeat(1_025),
      }),
      "RESOURCE_LIMIT_EXCEEDED",
    );
  });
});
