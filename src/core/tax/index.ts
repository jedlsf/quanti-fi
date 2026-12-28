/** Public package entrypoint for the cross-cutting tax capability. */
export { Tax } from "./tax.js";
export { TaxProfile } from "./tax-profile.js";
export { TaxContext, type TaxContextInput } from "./tax-context.js";
export type {
  PercentageTaxCalculationInput,
  ProgressiveTaxBracket,
  ProgressiveTaxBracketInput,
  ProgressiveTaxCalculation,
  ProgressiveTaxCalculationInput,
  TaxApplication,
  TaxCalculation,
  TaxCalculationInput,
  TaxCalculationResult,
  TaxJurisdiction,
  TaxProfileInput,
  TaxRateInput,
  TaxRule,
  TaxRuleInput,
  TaxRuleOverrideInput,
  TaxSourceMetadata,
  TaxTreatment,
} from "./tax-types.js";
