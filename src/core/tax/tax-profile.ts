import { QuantiFiError } from "../errors/quanti-fi-error.js";
import { assertArrayLength } from "../validation/resource-limits.js";
import type {
  TaxProfileInput,
  TaxJurisdiction,
  TaxRule,
  TaxRuleInput,
  TaxSourceMetadata,
} from "./tax-types.js";
import {
  assertTaxRuleVersionsDoNotOverlap,
  normalizeTaxJurisdiction,
  normalizeTaxRule,
  normalizeTaxSource,
} from "./tax-rule.js";

/** Immutable caller-owned collection of versioned tax calculation rules. */
export class TaxProfile {
  /** Stable caller-defined profile identifier. */
  public readonly id: string;
  /** Human-readable profile name. */
  public readonly name: string;
  /** Optional profile-level jurisdiction metadata. */
  public readonly jurisdiction?: TaxJurisdiction;
  /** Defensive, immutable snapshot of the profile's tax rules. */
  public readonly rules: readonly TaxRule[];
  /** Optional profile-level source metadata. */
  public readonly source?: TaxSourceMetadata;
  /** Optional caller-defined revision identifier. */
  public readonly revision?: string;

  /** Validates and stores the caller-owned tax rules and profile metadata. */
  private constructor(input: TaxProfileInput) {
    this.id = input.id.trim();
    this.name = input.name.trim();
    if (input.jurisdiction !== undefined)
      this.jurisdiction = normalizeTaxJurisdiction(input.jurisdiction);
    const rules = Array.from(input.rules, (rule) => normalizeTaxRule(rule));
    assertTaxRuleVersionsDoNotOverlap(rules);
    this.rules = Object.freeze(rules);
    if (input.source !== undefined)
      this.source = normalizeTaxSource(input.source);
    if (input.revision !== undefined) this.revision = input.revision.trim();
    Object.freeze(this);
  }

  /**
   * Creates an immutable profile and defensively copies rule, bracket, jurisdiction, and source data.
   * @param input Caller-owned profile definition. Empty rule collections are permitted for staged setup.
   * @returns A reusable immutable profile snapshot.
   * @throws QuantiFiError When profile metadata or rule versions are invalid.
   */
  public static create(input: TaxProfileInput): TaxProfile {
    if (input === null || typeof input !== "object") {
      throw new QuantiFiError(
        "INVALID_TAX_PROFILE",
        "Tax profile input must be an object.",
      );
    }
    if (typeof input.id !== "string" || input.id.trim().length === 0) {
      throw new QuantiFiError(
        "INVALID_TAX_PROFILE",
        "Tax profile id must be a non-empty string.",
      );
    }
    if (typeof input.name !== "string" || input.name.trim().length === 0) {
      throw new QuantiFiError(
        "INVALID_TAX_PROFILE",
        "Tax profile name must be a non-empty string.",
      );
    }
    if (input.id.length > 256) throw new QuantiFiError("RESOURCE_LIMIT_EXCEEDED", "Tax profile id exceeds 256 characters.", { maximum: 256 });
    if (input.name.length > 1_024) throw new QuantiFiError("RESOURCE_LIMIT_EXCEEDED", "Tax profile name exceeds 1024 characters.", { maximum: 1_024 });
    if (!Array.isArray(input.rules)) {
      throw new QuantiFiError(
        "INVALID_TAX_PROFILE",
        "Tax profile rules must be an array.",
      );
    }
    if (input.rules.length > 10_000) {
      assertArrayLength(input.rules, "tax profile rules", 10_000);
    }
    for (let index = 0; index < input.rules.length; index += 1) {
      if (!Object.prototype.hasOwnProperty.call(input.rules, index)) {
        throw new QuantiFiError("INVALID_TAX_RULE", "Tax profile rules must not contain holes.", { index });
      }
    }
    assertArrayLength(input.rules, "tax profile rules", 10_000);
    if (
      input.revision !== undefined &&
      (typeof input.revision !== "string" || input.revision.trim().length === 0)
    ) {
      throw new QuantiFiError(
        "INVALID_TAX_PROFILE",
        "Tax profile revision must be a non-empty string.",
      );
    }
    if (input.revision !== undefined && input.revision.length > 256) throw new QuantiFiError("RESOURCE_LIMIT_EXCEEDED", "Tax profile revision exceeds 256 characters.", { maximum: 256 });
    return new TaxProfile(input);
  }

  /**
   * Returns a new profile containing the additional version; the current profile is unchanged.
   * @param rule New caller-defined rule version.
   * @returns A validated profile snapshot.
   */
  public withRule(rule: TaxRuleInput): TaxProfile {
    return TaxProfile.create({
      id: this.id,
      name: this.name,
      rules: [...this.rules, rule],
      ...(this.jurisdiction ? { jurisdiction: this.jurisdiction } : {}),
      ...(this.source ? { source: this.source } : {}),
      ...(this.revision ? { revision: this.revision } : {}),
    });
  }

  /**
   * Returns a new profile with a rule version removed.
   * @param ruleId Stable rule identifier.
   * @param version Optional exact version; omit to remove every version with the identifier.
   * @returns A new immutable profile. Removing an unknown rule is a no-op returning a new snapshot.
   */
  public withoutRule(ruleId: string, version?: string): TaxProfile {
    if (typeof ruleId !== "string" || ruleId.trim().length === 0) {
      throw new QuantiFiError(
        "INVALID_TAX_PROFILE",
        "ruleId must be a non-empty string.",
      );
    }
    if (
      version !== undefined &&
      (typeof version !== "string" || version.trim().length === 0)
    ) {
      throw new QuantiFiError(
        "INVALID_TAX_PROFILE",
        "version must be a non-empty string when supplied.",
      );
    }
    const selectedVersion = version?.trim();
    return TaxProfile.create({
      id: this.id,
      name: this.name,
      rules: this.rules.filter(
        (rule) =>
          rule.id !== ruleId.trim() ||
          (version !== undefined && rule.version !== selectedVersion),
      ),
      ...(this.jurisdiction ? { jurisdiction: this.jurisdiction } : {}),
      ...(this.source ? { source: this.source } : {}),
      ...(this.revision ? { revision: this.revision } : {}),
    });
  }

  /**
   * Returns a new profile with selected metadata changed.
   * Passing null clears optional jurisdiction/source/revision metadata.
   * @param updates Metadata fields to replace.
   * @returns A new immutable profile; the original remains unchanged.
   */
  public withUpdates(updates: {
    readonly name?: string;
    readonly jurisdiction?: TaxJurisdiction | null;
    readonly source?: TaxSourceMetadata | null;
    readonly revision?: string | null;
  }): TaxProfile {
    if (updates === null || typeof updates !== "object") {
      throw new QuantiFiError(
        "INVALID_TAX_PROFILE",
        "Profile updates must be an object.",
      );
    }
    const nextName = updates.name ?? this.name;
    const nextJurisdiction =
      updates.jurisdiction === undefined
        ? this.jurisdiction
        : (updates.jurisdiction ?? undefined);
    const nextSource =
      updates.source === undefined
        ? this.source
        : (updates.source ?? undefined);
    const nextRevision =
      updates.revision === undefined
        ? this.revision
        : (updates.revision ?? undefined);
    return TaxProfile.create({
      id: this.id,
      name: nextName,
      rules: this.rules,
      ...(nextJurisdiction ? { jurisdiction: nextJurisdiction } : {}),
      ...(nextSource ? { source: nextSource } : {}),
      ...(nextRevision ? { revision: nextRevision } : {}),
    });
  }
}
