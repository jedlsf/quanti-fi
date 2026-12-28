import type { MajikMoney } from "@thezelijah/majik-money";
import type { DecimalInput } from "../numeric/decimal-input.js";
import type { TaxApplication, TaxCalculationResult } from "../tax/tax-types.js";

/** Inputs for cost-plus unit pricing. */
export interface CostPlusPriceInput {
  readonly unitCost: MajikMoney;
  /** Markup over cost, expressed as a decimal fraction. */
  readonly markupRate: DecimalInput;
}

/** Cost-plus price and its explicit markup component. */
export interface CostPlusPriceResult {
  readonly unitCost: MajikMoney;
  readonly markupAmount: MajikMoney;
  readonly unitPrice: MajikMoney;
}

/** Inputs for a target gross-margin selling price. */
export interface TargetGrossMarginPriceInput {
  readonly unitCost: MajikMoney;
  /** Target gross margin as a decimal fraction in [0, 1). */
  readonly targetGrossMargin: DecimalInput;
}

/** Inputs for a target contribution-margin selling price. */
export interface TargetContributionPriceInput {
  readonly variableCostPerUnit: MajikMoney;
  /** Target contribution margin ratio as a decimal fraction in [0, 1). */
  readonly targetContributionMargin: DecimalInput;
}

/** Inputs for one percentage discount. */
export interface DiscountInput {
  readonly listPrice: MajikMoney;
  /** Discount fraction in [0, 1]. */
  readonly discountRate: DecimalInput;
}

/** One sequential discount and its running balance. */
export interface DiscountStep {
  readonly discountRate: string;
  readonly discountAmount: MajikMoney;
  readonly resultingPrice: MajikMoney;
}

/** Result of applying one or more sequential discounts. */
export interface DiscountResult {
  readonly listPrice: MajikMoney;
  readonly totalDiscount: MajikMoney;
  readonly finalPrice: MajikMoney;
  readonly steps: readonly DiscountStep[];
}

/** Inputs for an explicit tax-exclusive price calculation. */
export interface TaxExclusivePriceInput {
  /** Taxable amount selected by the caller; no base is inferred. */
  readonly taxableBase: MajikMoney;
  readonly application: TaxApplication;
}

/** Inputs for validating/decomposing a tax-inclusive price. */
export interface TaxInclusivePriceInput {
  readonly taxInclusivePrice: MajikMoney;
  /** Explicit taxable base; the tax component must reconcile to the supplied total. */
  readonly taxableBase: MajikMoney;
  readonly application: TaxApplication;
}

/** Explicit tax components calculated from one selected caller-owned rule. */
export interface TaxPriceComponents {
  readonly taxableBase: MajikMoney;
  readonly taxAmount: MajikMoney;
  readonly totalPrice: MajikMoney;
  readonly taxCalculation: TaxCalculationResult;
}

/** Inputs for all-units or graduated volume pricing. */
export interface VolumePricingInput {
  readonly quantity: DecimalInput;
  readonly mode: "all-units" | "graduated";
  /** Ordered upper-quantity bands; the last band must use null for an unbounded upper limit. */
  readonly tiers: readonly VolumePriceTierInput[];
}

/** Price per unit for a quantity band. */
export interface VolumePriceTierInput {
  /** Inclusive upper bound for this tier; null denotes no upper limit. */
  readonly upTo: DecimalInput | null;
  readonly unitPrice: MajikMoney;
}

/** Result of applying volume price tiers. */
export interface VolumePricingResult {
  readonly quantity: string;
  readonly mode: "all-units" | "graduated";
  readonly totalPrice: MajikMoney;
  readonly effectiveUnitPrice: MajikMoney;
  readonly tierAmounts: readonly MajikMoney[];
}

/** Inputs for point price elasticity of demand. */
export interface PointPriceElasticityInput {
  readonly price: DecimalInput;
  readonly quantity: DecimalInput;
  /** Local demand slope dQ/dP, in quantity units per currency unit. */
  readonly quantityPerPrice: DecimalInput;
}

/** Inputs for midpoint/arc price elasticity of demand. */
export interface ArcPriceElasticityInput {
  readonly initialPrice: DecimalInput;
  readonly finalPrice: DecimalInput;
  readonly initialQuantity: DecimalInput;
  readonly finalQuantity: DecimalInput;
}

/** Linear demand Q = quantityIntercept − quantitySlope × price. */
export interface LinearDemandMaximumInput {
  readonly quantityIntercept: DecimalInput;
  /** Positive quantity change per one currency unit of price. */
  readonly quantitySlope: DecimalInput;
  readonly currencyCode: string;
}

/** Revenue-maximizing point under an explicit linear demand curve. */
export interface LinearDemandMaximumResult {
  readonly unitPrice: MajikMoney;
  readonly quantity: string;
  readonly totalRevenue: MajikMoney;
}

/** Inputs for value-based pricing using an explicit customer reference value and capture share. */
export interface ValueBasedPriceInput {
  readonly referencePrice: MajikMoney;
  readonly perceivedCustomerValue: MajikMoney;
  /** Share of the value gap captured in price, in [0, 1]. */
  readonly valueCaptureRate: DecimalInput;
}
