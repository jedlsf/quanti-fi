import { QuantiFiError } from "../errors/quanti-fi-error.js";
import { parseDateOnly } from "../dates/financial-date.js";
import { assertMoney, assertSameCurrency } from "../validation/currency.js";
import { assertNonNegative } from "../validation/numeric.js";
import { decimalToMoney, moneyToDecimal } from "../numeric/money-adapter.js";
import { assertArrayLength } from "../validation/resource-limits.js";
import type { DateOnly } from "../types/financial.js";
import type {
  ProgressiveTaxBracket,
  TaxCalculation,
  TaxCalculationInput,
  TaxJurisdiction,
  TaxRule,
  TaxRuleInput,
  TaxSourceMetadata,
  TaxTreatment,
} from "./tax-types.js";

const treatments: readonly TaxTreatment[] = [
  "additive",
  "withholding",
  "deduction",
  "informational",
];

/** Validates and defensively copies optional jurisdiction metadata. */
export function normalizeTaxJurisdiction(
  value: TaxJurisdiction,
): TaxJurisdiction {
  if (value === null || typeof value !== "object") {
    throw new QuantiFiError(
      "INVALID_TAX_RULE",
      "Jurisdiction metadata must be an object.",
    );
  }
  const countryCode = value.countryCode;
  if (typeof countryCode !== "string" || !/^[A-Z]{2}$/.test(countryCode)) {
    throw new QuantiFiError(
      "INVALID_TAX_RULE",
      "Jurisdiction countryCode must be an uppercase ISO alpha-2 code.",
      { countryCode },
    );
  }
  if (value.subdivisions !== undefined) {
    if (!Array.isArray(value.subdivisions)) throw new QuantiFiError("INVALID_TAX_RULE", "Jurisdiction subdivisions must be an array.");
    assertArrayLength(value.subdivisions, "jurisdiction subdivisions", 1_000);
  }
  const subdivisions =
    value.subdivisions === undefined
      ? undefined
      : Array.from(value.subdivisions, (item, index) => {
          if (typeof item !== "string" || item.trim().length === 0) {
            throw new QuantiFiError(
              "INVALID_TAX_RULE",
              "Jurisdiction subdivision values must be non-empty strings.",
              { index },
            );
          }
          return item.trim();
        });
  if (subdivisions && new Set(subdivisions).size !== subdivisions.length) {
    throw new QuantiFiError(
      "INVALID_TAX_RULE",
      "Jurisdiction subdivisions must be unique.",
    );
  }
  return Object.freeze({
    countryCode,
    ...(subdivisions ? { subdivisions: Object.freeze(subdivisions) } : {}),
  });
}

/** Validates and defensively copies optional provenance metadata. */
export function normalizeTaxSource(
  value: TaxSourceMetadata,
): TaxSourceMetadata {
  if (value === null || typeof value !== "object") {
    throw new QuantiFiError(
      "INVALID_TAX_RULE",
      "Source metadata must be an object.",
    );
  }
  const result: {
    name?: string;
    url?: string;
    reference?: string;
    notes?: string;
  } = {};
  for (const field of ["name", "url", "reference", "notes"] as const) {
    const item = value[field];
    if (item !== undefined) {
      if (typeof item !== "string" || item.trim().length === 0) {
        throw new QuantiFiError(
          "INVALID_TAX_RULE",
          "Source metadata fields must be non-empty strings.",
          { field },
        );
      }
      if (item.length > 1_024) throw new QuantiFiError("RESOURCE_LIMIT_EXCEEDED", "Tax source metadata field exceeds 1024 characters.", {
        field, maximum: 1_024,
      });
      result[field] = item.trim();
    }
  }
  return Object.freeze(result);
}

function normalizeRate(value: string | number, field: string): string {
  try {
    return assertNonNegative(value, field).toString();
  } catch (cause) {
    throw new QuantiFiError(
      "INVALID_TAX_RULE",
      field + " must be a finite, non-negative decimal fraction.",
      {
        field,
      },
      { cause },
    );
  }
}

function cloneMoney(
  value: import("@thezelijah/majik-money").MajikMoney,
  field: string,
) {
  try {
    assertMoney(value);
    return decimalToMoney(moneyToDecimal(value), value.currency.code);
  } catch (cause) {
    throw new QuantiFiError(
      "INVALID_TAX_RULE",
      field + " must be a valid MajikMoney amount.",
      { field },
      { cause },
    );
  }
}

/** Validates and freezes one supported tax calculation input. */
export function normalizeTaxCalculation(
  input: TaxCalculationInput,
): TaxCalculation {
  if (input === null || typeof input !== "object") {
    throw new QuantiFiError(
      "INVALID_TAX_RULE",
      "Tax calculation must be an object.",
    );
  }
  if (input.kind === "percentage") {
    return Object.freeze({
      kind: "percentage" as const,
      rate: normalizeRate(input.rate, "calculation.rate"),
    });
  }
  if (input.kind !== "progressive") {
    throw new QuantiFiError(
      "INVALID_TAX_RULE",
      "Tax calculation kind must be percentage or progressive.",
      {
        kind: (input as { kind?: unknown }).kind,
      },
    );
  }
  if (!Array.isArray(input.brackets)) throw new QuantiFiError("INVALID_TAX_RULE", "A progressive calculation requires a bracket array.");
  if (input.brackets.length > 1_000) {
    assertArrayLength(input.brackets, "progressive tax brackets", 1_000);
  }
  for (let index = 0; index < input.brackets.length; index += 1) {
    if (!Object.prototype.hasOwnProperty.call(input.brackets, index)) {
      throw new QuantiFiError("INVALID_TAX_RULE", "Progressive tax brackets must not contain holes.", { index });
    }
  }
  assertArrayLength(input.brackets, "progressive tax brackets", 1_000);
  if (input.brackets.length === 0) {
    throw new QuantiFiError(
      "INVALID_TAX_RULE",
      "A progressive calculation requires at least one bracket.",
    );
  }
  const brackets: ProgressiveTaxBracket[] = Array.from(
    input.brackets,
    (bracket, index) => {
      if (
        bracket === null ||
        typeof bracket !== "object" ||
        !("upTo" in bracket)
      ) {
        throw new QuantiFiError(
          "INVALID_TAX_RULE",
          "Each progressive bracket must define upTo and rate.",
          { index },
        );
      }
      return Object.freeze({
        upTo:
          bracket.upTo === null
            ? null
            : cloneMoney(bracket.upTo, "brackets[" + index + "].upTo"),
        rate: normalizeRate(bracket.rate, "brackets[" + index + "].rate"),
      });
    },
  );
  for (let i = 0; i < brackets.length; i += 1) {
    const bracket = brackets[i];
    if (bracket.upTo === null && i !== brackets.length - 1) {
      throw new QuantiFiError(
        "INVALID_TAX_RULE",
        "Only the final progressive bracket may be unbounded.",
        { index: i },
      );
    }
    if (bracket.upTo !== null && moneyToDecimal(bracket.upTo).lte(0)) {
      throw new QuantiFiError(
        "INVALID_TAX_RULE",
        "Progressive bracket thresholds must be greater than zero.",
        { index: i },
      );
    }
  }
  if (brackets[brackets.length - 1].upTo !== null) {
    throw new QuantiFiError(
      "INVALID_TAX_RULE",
      "The final progressive bracket must be unbounded (upTo: null).",
    );
  }
  const finiteThresholds = brackets.flatMap((bracket) =>
    bracket.upTo === null ? [] : [bracket.upTo],
  );
  if (finiteThresholds.length > 0) {
    assertSameCurrency(finiteThresholds);
    for (let i = 1; i < finiteThresholds.length; i += 1) {
      if (
        moneyToDecimal(finiteThresholds[i]).lte(
          moneyToDecimal(finiteThresholds[i - 1]),
        )
      ) {
        throw new QuantiFiError(
          "INVALID_TAX_RULE",
          "Progressive bracket thresholds must be strictly increasing.",
          { index: i },
        );
      }
    }
  }
  return Object.freeze({
    kind: "progressive" as const,
    brackets: Object.freeze(brackets),
  });
}

/** Normalizes a caller-provided rule into an immutable, validated rule version. */
export function normalizeTaxRule(input: TaxRuleInput): TaxRule {
  if (input === null || typeof input !== "object") {
    throw new QuantiFiError("INVALID_TAX_RULE", "Tax rule must be an object.");
  }
  for (const field of ["id", "version"] as const) {
    if (typeof input[field] !== "string" || input[field].trim().length === 0) {
      throw new QuantiFiError(
        "INVALID_TAX_RULE",
        "Tax rule " + field + " must be a non-empty string.",
        { field },
      );
    }
    if (input[field].length > 256) throw new QuantiFiError("RESOURCE_LIMIT_EXCEEDED", "Tax rule " + field + " exceeds 256 characters.", {
      field, maximum: 256,
    });
  }
  if (input.treatment !== undefined && !treatments.includes(input.treatment)) {
    throw new QuantiFiError("INVALID_TAX_RULE", "Unsupported tax treatment.", {
      treatment: input.treatment,
    });
  }
  const effectiveFrom =
    input.effectiveFrom === undefined
      ? undefined
      : parseDateOnly(input.effectiveFrom);
  const effectiveTo =
    input.effectiveTo === undefined
      ? undefined
      : parseDateOnly(input.effectiveTo);
  if (
    effectiveFrom !== undefined &&
    effectiveTo !== undefined &&
    effectiveFrom > effectiveTo
  ) {
    throw new QuantiFiError(
      "INVALID_TAX_RULE",
      "effectiveFrom must not be later than effectiveTo.",
      {
        effectiveFrom,
        effectiveTo,
      },
    );
  }
  const result: {
    id: string;
    version: string;
    calculation: TaxCalculation;
    treatment?: TaxTreatment;
    jurisdiction?: TaxJurisdiction;
    effectiveFrom?: DateOnly;
    effectiveTo?: DateOnly;
    source?: TaxSourceMetadata;
  } = {
    id: input.id.trim(),
    version: input.version.trim(),
    calculation: normalizeTaxCalculation(input.calculation),
  };
  if (input.treatment !== undefined) result.treatment = input.treatment;
  if (input.jurisdiction !== undefined)
    result.jurisdiction = normalizeTaxJurisdiction(input.jurisdiction);
  if (effectiveFrom !== undefined) result.effectiveFrom = effectiveFrom;
  if (effectiveTo !== undefined) result.effectiveTo = effectiveTo;
  if (input.source !== undefined)
    result.source = normalizeTaxSource(input.source);
  return Object.freeze(result);
}

/** Rejects duplicate versions and overlapping effective windows for one stable rule ID. */
export function assertTaxRuleVersionsDoNotOverlap(
  rules: readonly TaxRule[],
): void {
  assertArrayLength(rules, "tax rules", 10_000);
  const byId = new Map<string, TaxRule[]>();
  const versionsById = new Map<string, Set<string>>();
  for (const rule of rules) {
    const versions = byId.get(rule.id) ?? [];
    const seen = versionsById.get(rule.id) ?? new Set<string>();
    if (seen.has(rule.version)) {
      throw new QuantiFiError("INVALID_TAX_RULE", "A tax rule ID/version pair must be unique.", {
        ruleId: rule.id, version: rule.version,
      });
    }
    seen.add(rule.version);
    versions.push(rule);
    byId.set(rule.id, versions);
    versionsById.set(rule.id, seen);
  }
  const minDate = "0001-01-01";
  const maxDate = "9999-12-31";
  for (const [ruleId, versions] of byId) {
    // Sorting effective windows replaces the previous pairwise O(n²) scan.
    const ordered = [...versions].sort((left, right) => {
      const leftStart = left.effectiveFrom ?? minDate;
      const rightStart = right.effectiveFrom ?? minDate;
      if (leftStart !== rightStart) return leftStart < rightStart ? -1 : 1;
      const leftEnd = left.effectiveTo ?? maxDate;
      const rightEnd = right.effectiveTo ?? maxDate;
      if (leftEnd !== rightEnd) return leftEnd > rightEnd ? -1 : 1;
      return left.version.localeCompare(right.version);
    });
    let previousEnd: string | undefined;
    let previousVersion: string | undefined;
    for (const current of ordered) {
      const currentStart = current.effectiveFrom ?? minDate;
      const currentEnd = current.effectiveTo ?? maxDate;
      if (previousEnd !== undefined && currentStart <= previousEnd) {
        throw new QuantiFiError("INVALID_TAX_RULE", "Effective windows for versions of the same tax rule must not overlap.", {
          ruleId, firstVersion: previousVersion, secondVersion: current.version,
        });
      }
      previousEnd = currentEnd;
      previousVersion = current.version;
    }
  }
}
