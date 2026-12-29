import { QuantiFiError } from "../errors/quanti-fi-error.js";
import { parseDateOnly } from "../dates/financial-date.js";
import type { DateOnly } from "../types/financial.js";
import { TaxProfile } from "./tax-profile.js";

/** Input used to create an immutable reusable TaxContext. */
export interface TaxContextInput {
  /** Immutable caller-owned tax profile. */
  readonly profile: TaxProfile;
  /** Optional caller-selected default date; never inferred from the system clock. */
  readonly defaultEffectiveDate?: string;
}

/** Immutable binding to a profile and optional explicit default effective date. */
export class TaxContext {
  /** Reusable immutable tax profile. */
  public readonly profile: TaxProfile;
  /** Optional default date used only when an application does not supply a date. */
  public readonly defaultEffectiveDate?: DateOnly;

  /** Stores the immutable rule-selection defaults supplied by the caller. */
  private constructor(input: TaxContextInput) {
    this.profile = input.profile;
    if (input.defaultEffectiveDate !== undefined) {
      this.defaultEffectiveDate = parseDateOnly(input.defaultEffectiveDate);
    }
    Object.freeze(this);
  }

  /**
   * Creates a reusable immutable calculation context.
   * @param input Context configuration.
   * @returns Immutable context bound to the supplied profile.
   * @throws QuantiFiError When the profile is not a TaxProfile or the date is invalid.
   */
  public static create(input: TaxContextInput): TaxContext {
    if (
      input === null ||
      typeof input !== "object" ||
      !(input.profile instanceof TaxProfile)
    ) {
      throw new QuantiFiError(
        "INVALID_TAX_CONTEXT",
        "TaxContext requires a TaxProfile instance.",
      );
    }
    return new TaxContext(input);
  }

  /**
   * Returns a new context with a different default effective date.
   * @param effectiveDate Date string, or null to remove the default.
   * @returns A new immutable context.
   */
  public withDefaultEffectiveDate(effectiveDate: string | null): TaxContext {
    return TaxContext.create({
      profile: this.profile,
      ...(effectiveDate === null
        ? {}
        : { defaultEffectiveDate: effectiveDate }),
    });
  }

  /**
   * Returns a new context bound to a different immutable profile.
   * @param profile Replacement profile.
   * @returns A new immutable context.
   */
  public withProfile(profile: TaxProfile): TaxContext {
    return TaxContext.create({
      profile,
      ...(this.defaultEffectiveDate
        ? { defaultEffectiveDate: this.defaultEffectiveDate }
        : {}),
    });
  }
}
