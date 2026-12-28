import type { MajikMoney } from "@thezelijah/majik-money";
import type { DateOnly } from "../types/financial.js";
import type { TaxContext } from "./tax-context.js";

/** Calculation and settlement role assigned by the caller to a tax rule. */
export type TaxTreatment =
  | "additive"
  | "withholding"
  | "deduction"
  | "informational";

/** A tax rate expressed as a decimal fraction; decimal strings are preferred. */
export type TaxRateInput = string | number;

/** Caller-supplied jurisdiction metadata; no jurisdiction is inferred. */
export interface TaxJurisdiction {
  /** ISO 3166-1 alpha-2 country code in uppercase. */
  readonly countryCode: string;
  /** Optional caller-defined subdivision identifiers. */
  readonly subdivisions?: readonly string[];
}

/** Optional provenance metadata attached to a profile or rule. */
export interface TaxSourceMetadata {
  /** Human-readable policy, source, or rule-set name. */
  readonly name?: string;
  /** Caller-provided reference URL; QuantiFi never fetches it. */
  readonly url?: string;
  /** Optional source identifier, citation, or document reference. */
  readonly reference?: string;
  /** Caller-provided notes describing the source or interpretation. */
  readonly notes?: string;
}

/** Currency threshold and marginal rate for one progressive tax bracket. */
export interface ProgressiveTaxBracketInput {
  /** Inclusive upper threshold for the bracket; null marks the final unbounded bracket. */
  readonly upTo: MajikMoney | null;
  /** Marginal rate for the portion of the base inside this bracket. */
  readonly rate: TaxRateInput;
}

/** Percentage calculation input. Rate is a decimal fraction, not percentage points. */
export interface PercentageTaxCalculationInput {
  readonly kind: "percentage";
  readonly rate: TaxRateInput;
}

/** Progressive marginal calculation input. The last bracket must be unbounded. */
export interface ProgressiveTaxCalculationInput {
  readonly kind: "progressive";
  readonly brackets: readonly ProgressiveTaxBracketInput[];
}

/** Supported caller-defined tax calculation models. */
export type TaxCalculationInput =
  | PercentageTaxCalculationInput
  | ProgressiveTaxCalculationInput;

/** Normalized progressive bracket with a canonical decimal-string rate. */
export interface ProgressiveTaxBracket {
  readonly upTo: MajikMoney | null;
  readonly rate: string;
}

/** Normalized percentage calculation. */
export interface PercentageTaxCalculation {
  readonly kind: "percentage";
  readonly rate: string;
}

/** Normalized progressive calculation. */
export interface ProgressiveTaxCalculation {
  readonly kind: "progressive";
  readonly brackets: readonly ProgressiveTaxBracket[];
}

/** Immutable, normalized percentage or progressive tax model. */
export type TaxCalculation =
  | PercentageTaxCalculation
  | ProgressiveTaxCalculation;

/** Input for one version of a caller-owned tax rule. */
export interface TaxRuleInput {
  /** Stable identifier shared by all effective-dated versions of the rule. */
  readonly id: string;
  /** Caller-defined immutable version identifier. */
  readonly version: string;
  /** Calculation model and parameters. */
  readonly calculation: TaxCalculationInput;
  /** Optional settlement/treatment metadata. */
  readonly treatment?: TaxTreatment;
  /** Optional rule-specific jurisdiction, overriding profile metadata for display. */
  readonly jurisdiction?: TaxJurisdiction;
  /** Inclusive start date; omit only for an undated rule. */
  readonly effectiveFrom?: string;
  /** Inclusive end date; omit only for an undated rule. */
  readonly effectiveTo?: string;
  /** Optional source metadata. */
  readonly source?: TaxSourceMetadata;
}

/** Immutable, normalized caller-owned tax-rule version. */
export interface TaxRule {
  readonly id: string;
  readonly version: string;
  readonly calculation: TaxCalculation;
  readonly treatment?: TaxTreatment;
  readonly jurisdiction?: TaxJurisdiction;
  readonly effectiveFrom?: DateOnly;
  readonly effectiveTo?: DateOnly;
  readonly source?: TaxSourceMetadata;
}

/** Input used to create an immutable TaxProfile. */
export interface TaxProfileInput {
  /** Stable caller-owned profile identifier. */
  readonly id: string;
  /** Human-readable profile name. */
  readonly name: string;
  /** Optional default jurisdiction metadata. */
  readonly jurisdiction?: TaxJurisdiction;
  /** Rule versions available for explicit selection. */
  readonly rules: readonly TaxRuleInput[];
  /** Optional source metadata for the profile as a whole. */
  readonly source?: TaxSourceMetadata;
  /** Optional caller-defined revision identifier. */
  readonly revision?: string;
}

/** Narrow per-calculation override; it never changes the stored rule. */
export interface TaxRuleOverrideInput {
  /** Replacement calculation model for this call only. */
  readonly calculation: TaxCalculationInput;
}

/** Explicit selector passed only to a formula that has a tax component. */
export interface TaxApplication {
  /** Immutable reusable context containing the caller's profile. */
  readonly context: TaxContext;
  /** Stable identifier of the selected rule, not a version identifier. */
  readonly ruleId: string;
  /** Per-call date; takes precedence over the context default date. */
  readonly effectiveDate?: string;
  /** Optional calculation override for this invocation only. */
  readonly override?: TaxRuleOverrideInput;
}

/** Result of applying exactly one selected tax rule to one taxable base. */
export interface TaxCalculationResult {
  /** Original taxable amount, in the calculation currency. */
  readonly taxableBase: MajikMoney;
  /** Currency-rounded tax amount. */
  readonly taxAmount: MajikMoney;
  /** Effective tax amount divided by the taxable base; zero when base is zero. */
  readonly effectiveRate: import("../numeric/decimal-context.js").QuantiFiDecimalInstance;
  /** Marginal rate applicable at the supplied taxable base. */
  readonly marginalRate: import("../numeric/decimal-context.js").QuantiFiDecimalInstance;
  /** Stable rule identifier and selected version. */
  readonly ruleId: string;
  readonly ruleVersion: string;
  /** Calculation model used for this invocation. */
  readonly calculationKind: TaxCalculation["kind"];
  /** Optional settlement/treatment metadata; not interpreted by the engine. */
  readonly treatment?: TaxTreatment;
  /** Effective date used for version selection, when one was supplied. */
  readonly effectiveDate?: DateOnly;
  /** Rule-specific jurisdiction, otherwise the profile jurisdiction. */
  readonly jurisdiction?: TaxJurisdiction;
}
