import { QuantiFiError } from "../errors/quanti-fi-error.js";
import { parseDateOnly } from "../dates/financial-date.js";
import type { DateOnly } from "../types/financial.js";
import type {
  TaxApplication,
  TaxCalculation,
  TaxJurisdiction,
  TaxRule,
} from "./tax-types.js";
import { TaxContext } from "./tax-context.js";
import { normalizeTaxCalculation } from "./tax-rule.js";

/** Resolved rule data selected for one calculation; overrides are call-local. */
export interface ResolvedTaxRule {
  readonly rule: TaxRule;
  readonly calculation: TaxCalculation;
  readonly effectiveDate?: DateOnly;
  readonly jurisdiction?: TaxJurisdiction;
}

/**
 * Selects exactly one effective version of a stable rule ID.
 * A call date takes precedence over the context default; no system date is read.
 * @param application Explicit rule/context selector.
 * @returns The selected rule and calculation model for this call.
 * @throws QuantiFiError When the context, rule ID, or effective-date selection is invalid.
 */
export function resolveTaxRule(application: TaxApplication): ResolvedTaxRule {
  if (application === null || typeof application !== "object") {
    throw new QuantiFiError(
      "INVALID_TAX_APPLICATION",
      "A tax application object is required.",
    );
  }
  if (!(application.context instanceof TaxContext)) {
    throw new QuantiFiError(
      "INVALID_TAX_CONTEXT",
      "Tax application requires a TaxContext instance.",
    );
  }
  if (
    typeof application.ruleId !== "string" ||
    application.ruleId.trim().length === 0
  ) {
    throw new QuantiFiError(
      "INVALID_TAX_APPLICATION",
      "Tax application ruleId must be a non-empty string.",
    );
  }
  const ruleId = application.ruleId.trim();
  const date =
    application.effectiveDate !== undefined
      ? parseDateOnly(application.effectiveDate)
      : application.context.defaultEffectiveDate;
  const versions = application.context.profile.rules.filter(
    (rule) => rule.id === ruleId,
  );
  if (versions.length === 0) {
    throw new QuantiFiError(
      "TAX_RULE_NOT_FOUND",
      "No tax rule is registered with the selected ruleId.",
      { ruleId },
    );
  }
  if (
    date === undefined &&
    versions.every(
      (rule) =>
        rule.effectiveFrom !== undefined || rule.effectiveTo !== undefined,
    )
  ) {
    throw new QuantiFiError(
      "TAX_EFFECTIVE_DATE_REQUIRED",
      "A date-bounded tax rule requires an explicit effective date.",
      {
        ruleId,
      },
    );
  }
  const matches =
    date === undefined
      ? versions.filter(
          (rule) =>
            rule.effectiveFrom === undefined && rule.effectiveTo === undefined,
        )
      : versions.filter(
          (rule) =>
            (rule.effectiveFrom === undefined || rule.effectiveFrom <= date) &&
            (rule.effectiveTo === undefined || date <= rule.effectiveTo),
        );
  if (matches.length === 0) {
    throw new QuantiFiError(
      "TAX_RULE_NOT_FOUND",
      "No version of the selected tax rule is effective on the requested date.",
      {
        ruleId,
        effectiveDate: date,
      },
    );
  }
  if (matches.length > 1) {
    throw new QuantiFiError(
      "TAX_RULE_AMBIGUOUS",
      "More than one version of the selected tax rule matches the requested date.",
      {
        ruleId,
        effectiveDate: date,
        versions: matches.map((rule) => rule.version),
      },
    );
  }
  const rule = matches[0];
  if (
    application.override !== undefined &&
    (application.override === null ||
      typeof application.override !== "object" ||
      !("calculation" in application.override))
  ) {
    throw new QuantiFiError(
      "INVALID_TAX_APPLICATION",
      "A tax rule override must provide a calculation model.",
    );
  }
  const calculation =
    application.override === undefined
      ? rule.calculation
      : normalizeTaxCalculation(application.override.calculation);
  const jurisdiction =
    rule.jurisdiction ?? application.context.profile.jurisdiction;
  return Object.freeze({
    rule,
    calculation,
    ...(date ? { effectiveDate: date } : {}),
    ...(jurisdiction ? { jurisdiction } : {}),
  });
}
