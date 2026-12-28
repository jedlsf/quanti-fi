import { describe, expect, it } from "vitest";
import { MajikMoney } from "@thezelijah/majik-money";
import { QuantiFiError } from "../../../src/core/errors/quanti-fi-error.js";
import { Tax } from "../../../src/core/tax/tax.js";
import { TaxContext } from "../../../src/core/tax/tax-context.js";
import { TaxProfile } from "../../../src/core/tax/tax-profile.js";

function money(amount: string, currency = "USD"): MajikMoney {
  return MajikMoney.fromMajor(amount, currency);
}

function profile(rules: Parameters<typeof TaxProfile.create>[0]["rules"]): TaxProfile {
  return TaxProfile.create({ id: "test-profile", name: "Test profile", rules });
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

describe("TaxProfile", () => {
  it("defensively copies and freezes profile metadata and rule data", () => {
    const rules = [{
      id: "income",
      version: "v1",
      calculation: { kind: "percentage" as const, rate: "0.1" },
      effectiveFrom: "2026-01-01",
    }];
    const input = { id: "profile", name: "Original", rules };
    const created = TaxProfile.create(input);
    rules[0].calculation.rate = "0.5";
    rules[0].id = "mutated";
    expect(created.name).toBe("Original");
    expect(created.rules[0].id).toBe("income");
    expect(created.rules[0].calculation).toEqual({ kind: "percentage", rate: "0.1" });
    expect(Object.isFrozen(created)).toBe(true);
    expect(Object.isFrozen(created.rules)).toBe(true);
    expect(Object.isFrozen(created.rules[0])).toBe(true);
  });

  it("creates new immutable snapshots for rule and metadata updates", () => {
    const original = profile([{
      id: "sales",
      version: "v1",
      calculation: { kind: "percentage", rate: "0.05" },
      effectiveFrom: "2026-01-01",
      effectiveTo: "2026-12-31",
    }]);
    const extended = original.withRule({
      id: "sales",
      version: "v2",
      calculation: { kind: "percentage", rate: "0.06" },
      effectiveFrom: "2027-01-01",
    });
    const renamed = extended.withUpdates({ name: "Renamed", revision: "rev-2" });
    const reduced = renamed.withoutRule("sales", "v1");
    expect(original.rules).toHaveLength(1);
    expect(extended.rules).toHaveLength(2);
    expect(renamed.name).toBe("Renamed");
    expect(renamed.revision).toBe("rev-2");
    expect(reduced.rules.map((rule) => rule.version)).toEqual(["v2"]);
  });

  it("rejects overlapping or duplicate versions of the same rule", () => {
    expectError(() => profile([
      { id: "income", version: "v1", calculation: { kind: "percentage", rate: "0.1" }, effectiveFrom: "2026-01-01", effectiveTo: "2026-06-30" },
      { id: "income", version: "v2", calculation: { kind: "percentage", rate: "0.2" }, effectiveFrom: "2026-06-30", effectiveTo: "2026-12-31" },
    ]), "INVALID_TAX_RULE");
    expectError(() => profile([
      { id: "income", version: "v1", calculation: { kind: "percentage", rate: "0.1" } },
      { id: "income", version: "v1", calculation: { kind: "percentage", rate: "0.2" } },
    ]), "INVALID_TAX_RULE");
  });

  it("rejects sparse rule and progressive bracket arrays", () => {
    expectError(() => TaxProfile.create({
      id: "profile",
      name: "Sparse rules",
      rules: new Array(1) as Parameters<typeof TaxProfile.create>[0]["rules"],
    }), "INVALID_TAX_RULE");
    expectError(() => profile([{
      id: "sparse",
      version: "v1",
      calculation: {
        kind: "progressive",
        brackets: new Array(1) as never,
      },
    }]), "INVALID_TAX_RULE");
  });

  it("rejects blank version selectors in copy-on-write rule removal", () => {
    const taxProfile = profile([{ id: "sales", version: "v1", calculation: { kind: "percentage", rate: "0.05" } }]);
    expectError(() => taxProfile.withoutRule("sales", "  "), "INVALID_TAX_PROFILE");
  });

  it("rejects malformed percentage rates and incomplete progressive brackets", () => {
    expectError(() => profile([
      { id: "invalid", version: "v1", calculation: { kind: "percentage", rate: "-0.01" } },
    ]), "INVALID_TAX_RULE");
    expectError(() => profile([
      { id: "invalid", version: "v1", calculation: { kind: "progressive", brackets: [
        { upTo: money("100"), rate: "0.1" },
      ] } },
    ]), "INVALID_TAX_RULE");
  });
});

describe("TaxContext", () => {
  it("is immutable and returns a new context when defaults change", () => {
    const taxProfile = profile([]);
    const original = TaxContext.create({ profile: taxProfile });
    const dated = original.withDefaultEffectiveDate("2026-06-01");
    expect(original.defaultEffectiveDate).toBeUndefined();
    expect(dated.defaultEffectiveDate).toBe("2026-06-01");
    expect(dated.profile).toBe(taxProfile);
    expect(Object.isFrozen(dated)).toBe(true);
  });

  it("rejects a non-profile context binding", () => {
    expectError(() => TaxContext.create({ profile: {} as TaxProfile }), "INVALID_TAX_CONTEXT");
  });
});

describe("Tax.calculate", () => {
  it("calculates a percentage rule and returns explicit metadata", () => {
    const taxProfile = profile([{
      id: "sales",
      version: "2026",
      calculation: { kind: "percentage", rate: "0.075" },
      treatment: "additive",
      jurisdiction: { countryCode: "US" },
    }]);
    const context = TaxContext.create({ profile: taxProfile });
    const result = Tax.calculate({
      taxableBase: money("1000"),
      application: { context, ruleId: "sales" },
    });
    expect(result.taxAmount.toMajorDecimal().toString()).toBe("75");
    expect(result.effectiveRate.toString()).toBe("0.075");
    expect(result.marginalRate.toString()).toBe("0.075");
    expect(result.ruleId).toBe("sales");
    expect(result.ruleVersion).toBe("2026");
    expect(result.treatment).toBe("additive");
    expect(result.jurisdiction?.countryCode).toBe("US");
  });

  it("calculates progressive marginal brackets without taxing earlier slices twice", () => {
    const taxProfile = profile([{
      id: "income",
      version: "v1",
      calculation: { kind: "progressive", brackets: [
        { upTo: money("100"), rate: "0.1" },
        { upTo: money("200"), rate: "0.2" },
        { upTo: null, rate: "0.3" },
      ] },
    }]);
    const context = TaxContext.create({ profile: taxProfile });
    const result = Tax.calculate({
      taxableBase: money("250"),
      application: { context, ruleId: "income" },
    });
    expect(result.taxAmount.toMajorDecimal().toString()).toBe("45");
    expect(result.effectiveRate.toString()).toBe("0.18");
    expect(result.marginalRate.toString()).toBe("0.3");
  });

  it("uses inclusive effective-date boundaries and per-call date precedence", () => {
    const taxProfile = profile([
      { id: "rate", version: "old", calculation: { kind: "percentage", rate: "0.1" }, effectiveFrom: "2026-01-01", effectiveTo: "2026-06-30" },
      { id: "rate", version: "new", calculation: { kind: "percentage", rate: "0.2" }, effectiveFrom: "2026-07-01", effectiveTo: "2026-12-31" },
    ]);
    const context = TaxContext.create({ profile: taxProfile, defaultEffectiveDate: "2026-03-01" });
    const oldResult = Tax.calculate({ taxableBase: money("100"), application: { context, ruleId: "rate" } });
    const endBoundaryResult = Tax.calculate({
      taxableBase: money("100"),
      application: { context, ruleId: "rate", effectiveDate: "2026-06-30" },
    });
    const newResult = Tax.calculate({
      taxableBase: money("100"),
      application: { context, ruleId: "rate", effectiveDate: "2026-07-01" },
    });
    expect(oldResult.taxAmount.toMajorDecimal().toString()).toBe("10");
    expect(oldResult.ruleVersion).toBe("old");
    expect(endBoundaryResult.ruleVersion).toBe("old");
    expect(newResult.taxAmount.toMajorDecimal().toString()).toBe("20");
    expect(newResult.ruleVersion).toBe("new");
    expect(newResult.effectiveDate).toBe("2026-07-01");
  });

  it("requires a date for date-bounded rules and rejects unmatched versions", () => {
    const context = TaxContext.create({ profile: profile([
      { id: "rate", version: "v1", calculation: { kind: "percentage", rate: "0.1" }, effectiveFrom: "2026-01-01" },
    ]) });
    expectError(() => Tax.calculate({ taxableBase: money("100"), application: { context, ruleId: "rate" } }), "TAX_EFFECTIVE_DATE_REQUIRED");
    expectError(() => Tax.calculate({
      taxableBase: money("100"),
      application: { context, ruleId: "rate", effectiveDate: "2025-12-31" },
    }), "TAX_RULE_NOT_FOUND");
    expectError(() => Tax.calculate({ taxableBase: money("100"), application: { context, ruleId: "missing" } }), "TAX_RULE_NOT_FOUND");
  });

  it("applies calculation overrides to one call without mutating the profile", () => {
    const taxProfile = profile([{ id: "sales", version: "v1", calculation: { kind: "percentage", rate: "0.1" } }]);
    const context = TaxContext.create({ profile: taxProfile });
    const result = Tax.calculate({
      taxableBase: money("100"),
      application: {
        context,
        ruleId: "sales",
        override: { calculation: { kind: "percentage", rate: "0.2" } },
      },
    });
    expect(result.taxAmount.toMajorDecimal().toString()).toBe("20");
    expect(taxProfile.rules[0].calculation).toEqual({ kind: "percentage", rate: "0.1" });
  });

  it("rejects progressive bracket thresholds expressed in different currencies", () => {
    expectError(() => profile([{
      id: "income",
      version: "v1",
      calculation: { kind: "progressive", brackets: [
        { upTo: money("100", "USD"), rate: "0.1" },
        { upTo: money("200", "EUR"), rate: "0.2" },
        { upTo: null, rate: "0.3" },
      ] },
    }]), "CURRENCY_MISMATCH");
  });

  it("rejects malformed per-call overrides with a typed error", () => {
    const context = TaxContext.create({ profile: profile([
      { id: "sales", version: "v1", calculation: { kind: "percentage", rate: "0.1" } },
    ]) });
    expectError(() => Tax.calculate({
      taxableBase: money("100"),
      application: { context, ruleId: "sales", override: null as never },
    }), "INVALID_TAX_APPLICATION");
  });

  it("rejects currency mismatches and negative taxable bases", () => {
    const taxProfile = profile([{
      id: "income",
      version: "v1",
      calculation: { kind: "progressive", brackets: [
        { upTo: money("100", "USD"), rate: "0.1" },
        { upTo: null, rate: "0.2" },
      ] },
    }]);
    const context = TaxContext.create({ profile: taxProfile });
    expectError(() => Tax.calculate({
      taxableBase: money("200", "EUR"),
      application: { context, ruleId: "income" },
    }), "CURRENCY_MISMATCH");
    expectError(() => Tax.calculate({
      taxableBase: money("-1"),
      application: { context, ruleId: "income" },
    }), "UNSUPPORTED_TAX_BASE");
  });

  it("returns a zero amount and zero effective rate for a zero taxable base", () => {
    const context = TaxContext.create({ profile: profile([
      { id: "sales", version: "v1", calculation: { kind: "percentage", rate: "0.08" } },
    ]) });
    const result = Tax.calculate({ taxableBase: money("0"), application: { context, ruleId: "sales" } });
    expect(result.taxAmount.toMajorDecimal().toString()).toBe("0");
    expect(result.effectiveRate.toString()).toBe("0");
    expect(result.marginalRate.toString()).toBe("0.08");
  });
});