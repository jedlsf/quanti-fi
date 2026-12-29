import type { MajikMoney } from "@thezelijah/majik-money";
import { QuantiFiDecimal, type QuantiFiDecimalInstance } from "../numeric/decimal-context.js";
import { toDecimal } from "../numeric/decimal-input.js";
import { decimalToMoney, moneyToDecimal } from "../numeric/money-adapter.js";
import { QuantiFiError } from "../errors/quanti-fi-error.js";
import { assertSameCurrency } from "../validation/currency.js";
import { assertPositive } from "../validation/numeric.js";
import { Tax } from "../tax/tax.js";
import { assertNonNegativeMoney } from "../financial/money-calculations.js";
import type {
  ArcPriceElasticityInput, CostPlusPriceInput, CostPlusPriceResult, DiscountInput,
  DiscountResult, DiscountStep, LinearDemandMaximumInput, LinearDemandMaximumResult,
  PointPriceElasticityInput, TargetContributionPriceInput, TargetGrossMarginPriceInput,
  TaxExclusivePriceInput, TaxInclusivePriceInput, TaxPriceComponents, ValueBasedPriceInput,
  VolumePricingInput, VolumePricingResult,
} from "./types.js";

/** Validates a percentage-like input within a closed interval. */
function assertUnitInterval(value: import("../numeric/decimal-input.js").DecimalInput, field: string, allowOne: boolean): QuantiFiDecimalInstance {
  const decimal = toDecimal(value);
  if (decimal.lt(0) || (allowOne ? decimal.gt(1) : decimal.gte(1))) {
    throw new QuantiFiError("INVALID_ARGUMENT", field + (allowOne ? " must be between zero and one." : " must be at least zero and less than one."), { field, value: decimal.toString() });
  }
  return decimal;
}

/** Applies a caller-selected tax rule to an explicit taxable base. */
function calculateTaxComponents(input: TaxExclusivePriceInput): TaxPriceComponents {
  const calculation = Tax.calculate({ taxableBase: input.taxableBase, application: input.application });
  if (calculation.treatment !== "additive") {
    throw new QuantiFiError("INVALID_ARGUMENT", "Price tax components require the selected tax rule to declare additive treatment.", {
      ruleId: calculation.ruleId,
      treatment: calculation.treatment ?? null,
    });
  }
  const totalPrice = decimalToMoney(moneyToDecimal(input.taxableBase).add(moneyToDecimal(calculation.taxAmount)), input.taxableBase.currency.code);
  return Object.freeze({ taxableBase: input.taxableBase, taxAmount: calculation.taxAmount, totalPrice, taxCalculation: calculation });
}

/**
 * Pricing formulas for cost-plus, target margin, discount, tax decomposition,
 * tier/volume pricing, elasticity, and explicit value-based pricing assumptions.
 *
 * Rates are decimal fractions. Tax formulas require an explicit TaxApplication and
 * taxable base; no jurisdiction, rate, inclusive/exclusive basis, or treatment is inferred.
 */
export class Pricing {
  /**
   * Calculates a cost-plus unit price: cost × (1 + markup).
   * Formula ID: PRICING.COST_PLUS. Sources: S12, S14.
   * @param input Unit cost and markup-over-cost fraction.
   * @returns Unit cost, markup amount, and currency-rounded selling price.
   */
  public static costPlusPrice(input: CostPlusPriceInput): CostPlusPriceResult {
    const cost = assertNonNegativeMoney(input.unitCost, "unitCost");
    const markup = toDecimal(input.markupRate);
    if (markup.lt(0)) throw new QuantiFiError("INVALID_ARGUMENT", "markupRate must be zero or greater.");
    const markupAmount = cost.mul(markup);
    const unitPrice = cost.add(markupAmount);
    return Object.freeze({
      unitCost: input.unitCost,
      markupAmount: decimalToMoney(markupAmount, input.unitCost.currency.code),
      unitPrice: decimalToMoney(unitPrice, input.unitCost.currency.code),
    });
  }

  /**
   * Converts markup on cost to gross margin on selling price: margin = markup / (1 + markup).
   * Formula ID: PRICING.MARKUP.TO_MARGIN. Sources: S12, S14.
   * @param markupRate Non-negative markup fraction.
   * @returns Equivalent gross-margin fraction.
   */
  public static markupToMargin(markupRate: import("../numeric/decimal-input.js").DecimalInput): QuantiFiDecimalInstance {
    const markup = toDecimal(markupRate);
    if (markup.lt(0)) throw new QuantiFiError("INVALID_ARGUMENT", "markupRate must be zero or greater.");
    return markup.div(new QuantiFiDecimal(1).add(markup));
  }

  /**
   * Converts gross margin on selling price to markup on cost: markup = margin / (1 − margin).
   * Formula ID: PRICING.MARGIN.TO_MARKUP. Sources: S12, S14.
   * @param grossMargin Gross-margin fraction in [0, 1).
   * @returns Equivalent markup-over-cost fraction.
   */
  public static marginToMarkup(grossMargin: import("../numeric/decimal-input.js").DecimalInput): QuantiFiDecimalInstance {
    const margin = assertUnitInterval(grossMargin, "grossMargin", false);
    return margin.div(new QuantiFiDecimal(1).minus(margin));
  }

  /**
   * Calculates the price required to achieve a target gross margin: cost / (1 − margin).
   * Formula ID: PRICING.TARGET_GROSS_MARGIN. Sources: S12, S14.
   * @param input Unit cost and target gross-margin fraction in [0, 1).
   * @returns Currency-rounded target unit price.
   */
  public static targetGrossMarginPrice(input: TargetGrossMarginPriceInput): MajikMoney {
    const cost = assertNonNegativeMoney(input.unitCost, "unitCost");
    const margin = assertUnitInterval(input.targetGrossMargin, "targetGrossMargin", false);
    return decimalToMoney(cost.div(new QuantiFiDecimal(1).minus(margin)), input.unitCost.currency.code);
  }

  /**
   * Calculates the selling price required for a target contribution margin ratio.
   * Formula ID: PRICING.TARGET_CONTRIBUTION_MARGIN. Source: S12.
   * @param input Variable cost per unit and target contribution-margin fraction in [0, 1).
   * @returns Currency-rounded target unit price.
   */
  public static targetContributionPrice(input: TargetContributionPriceInput): MajikMoney {
    const variable = assertNonNegativeMoney(input.variableCostPerUnit, "variableCostPerUnit");
    if (!variable.gt(0)) throw new QuantiFiError("INVALID_ARGUMENT", "variableCostPerUnit must be greater than zero.");
    const margin = assertUnitInterval(input.targetContributionMargin, "targetContributionMargin", false);
    return decimalToMoney(variable.div(new QuantiFiDecimal(1).minus(margin)), input.variableCostPerUnit.currency.code);
  }

  /**
   * Applies one discount to a list price.
   * Formula ID: PRICING.DISCOUNT.SINGLE. Sources: S12, S14.
   * @param input List price and discount fraction in [0, 1].
   * @returns Discount amount and final currency-rounded price.
   */
  public static applyDiscount(input: DiscountInput): DiscountResult {
    return this.applyStackedDiscounts({ listPrice: input.listPrice, discountRates: [input.discountRate] });
  }

  /**
   * Applies discounts sequentially to the running price; rates are compounded, not added.
   * Formula ID: PRICING.DISCOUNT.STACKED. Sources: S12, S14.
   * @param input List price and ordered discount fractions in [0, 1].
   * @returns Frozen discount steps, total discount, and final price.
   */
  public static applyStackedDiscounts(input: { readonly listPrice: MajikMoney; readonly discountRates: readonly import("../numeric/decimal-input.js").DecimalInput[] }): DiscountResult {
    const list = assertNonNegativeMoney(input.listPrice, "listPrice");
    let running = list;
    const steps: DiscountStep[] = [];
    for (const [index, rawRate] of input.discountRates.entries()) {
      const rate = assertUnitInterval(rawRate, "discountRates[" + index + "]", true);
      const discount = running.mul(rate);
      running = running.minus(discount);
      steps.push(Object.freeze({
        discountRate: rate.toString(),
        discountAmount: decimalToMoney(discount, input.listPrice.currency.code),
        resultingPrice: decimalToMoney(running, input.listPrice.currency.code),
      }));
    }
    return Object.freeze({
      listPrice: input.listPrice,
      totalDiscount: decimalToMoney(list.minus(running), input.listPrice.currency.code),
      finalPrice: decimalToMoney(running, input.listPrice.currency.code),
      steps: Object.freeze(steps),
    });
  }

  /**
   * Adds one explicit selected tax rule to a caller-supplied taxable base.
   * Formula ID: PRICING.TAX.EXCLUSIVE.COMPONENTS. Sources: S29, S30, S31.
   * @param input Taxable base and explicit TaxApplication.
   * @returns Taxable base, tax amount, tax-inclusive total, and selected rule metadata.
   */
  public static taxExclusiveComponents(input: TaxExclusivePriceInput): TaxPriceComponents {
    return calculateTaxComponents(input);
  }

  /**
   * Validates and decomposes a supplied tax-inclusive total using an explicit taxable base.
   * Formula ID: PRICING.TAX.INCLUSIVE.COMPONENTS. Sources: S29, S30, S31.
   * @param input Inclusive total, explicit taxable base, and selected TaxApplication.
   * @returns Tax components when the rounded base plus tax exactly reconciles to the supplied total.
   */
  public static taxInclusiveComponents(input: TaxInclusivePriceInput): TaxPriceComponents {
    assertSameCurrency([input.taxInclusivePrice, input.taxableBase]);
    const components = calculateTaxComponents({ taxableBase: input.taxableBase, application: input.application });
    if (!moneyToDecimal(components.totalPrice).eq(moneyToDecimal(input.taxInclusivePrice))) {
      throw new QuantiFiError("INVALID_ARGUMENT", "The supplied taxableBase plus the selected tax amount does not reconcile to taxInclusivePrice.", {
        taxInclusivePrice: moneyToDecimal(input.taxInclusivePrice).toString(),
        calculatedTotal: moneyToDecimal(components.totalPrice).toString(),
      });
    }
    return Object.freeze({ ...components, totalPrice: input.taxInclusivePrice });
  }

  /**
   * Applies all-units or graduated pricing to strictly increasing quantity bands.
   * Formula ID: PRICING.VOLUME.TIERS. Sources: S12, S14.
   * @param input Positive quantity, ordered tier upper bounds, and pricing mode.
   * @returns Total and effective unit price with per-tier amounts.
   */
  public static volumePrice(input: VolumePricingInput): VolumePricingResult {
    const quantity = assertPositive(input.quantity, "quantity");
    if (!Array.isArray(input.tiers) || input.tiers.length === 0) throw new QuantiFiError("EMPTY_COLLECTION", "At least one volume price tier is required.");
    const tiers = input.tiers.map((tier, index) => {
      const upper = tier.upTo === null ? null : assertPositive(tier.upTo, "tiers[" + index + "].upTo");
      const unitPrice = assertNonNegativeMoney(tier.unitPrice, "tiers[" + index + "].unitPrice");
      if (upper !== null && index > 0) {
        const previous = input.tiers[index - 1].upTo;
        if (previous === null || !upper.gt(previous)) throw new QuantiFiError("INVALID_ARGUMENT", "Volume tier upper bounds must be strictly increasing.");
      }
      if (upper === null && index !== input.tiers.length - 1) throw new QuantiFiError("INVALID_ARGUMENT", "Only the final volume tier may be unbounded.");
      return { upper, unitPrice, currency: tier.unitPrice.currency.code };
    });
    if (tiers[tiers.length - 1].upper !== null) throw new QuantiFiError("INVALID_ARGUMENT", "The final volume tier must be unbounded (upTo: null).");
    const currency = assertSameCurrency(input.tiers.map((tier) => tier.unitPrice));
    const tierAmounts: MajikMoney[] = [];
    let total = new QuantiFiDecimal(0);
    if (input.mode === "all-units") {
      const selected = tiers.find(tier => tier.upper === null || quantity.lte(tier.upper));
      if (!selected) throw new QuantiFiError("INVALID_ARGUMENT", "No volume tier covers the requested quantity.");
      total = quantity.mul(selected.unitPrice);
      tierAmounts.push(decimalToMoney(total, currency));
    } else if (input.mode === "graduated") {
      let lower = new QuantiFiDecimal(0);
      for (const tier of tiers) {
        const upper = tier.upper === null || quantity.lt(tier.upper) ? quantity : tier.upper;
        const units = upper.minus(lower);
        if (units.gt(0)) {
          const amount = units.mul(tier.unitPrice);
          tierAmounts.push(decimalToMoney(amount, currency));
          total = total.add(amount);
        }
        if (tier.upper === null || quantity.lte(tier.upper)) break;
        lower = tier.upper;
      }
    } else {
      throw new QuantiFiError("INVALID_ARGUMENT", "mode must be 'all-units' or 'graduated'.");
    }
    return Object.freeze({
      quantity: quantity.toString(),
      mode: input.mode,
      totalPrice: decimalToMoney(total, currency),
      effectiveUnitPrice: decimalToMoney(total.div(quantity), currency),
      tierAmounts: Object.freeze(tierAmounts),
    });
  }

  /**
   * Calculates point price elasticity: (dQ/dP) × (P / Q).
   * Formula ID: PRICING.ELASTICITY.POINT. Source: S13.
   * @param input Price, quantity, and local demand slope dQ/dP.
   * @returns Signed point elasticity; typical downward-sloping demand is negative.
   */
  public static pointPriceElasticity(input: PointPriceElasticityInput): QuantiFiDecimalInstance {
    const price = assertPositive(input.price, "price");
    const quantity = assertPositive(input.quantity, "quantity");
    return toDecimal(input.quantityPerPrice).mul(price).div(quantity);
  }

  /**
   * Calculates midpoint/arc elasticity from two positive price/quantity observations.
   * Formula ID: PRICING.ELASTICITY.ARC. Source: S13.
   * @param input Initial and final prices and quantities.
   * @returns Signed midpoint price elasticity.
   */
  public static arcPriceElasticity(input: ArcPriceElasticityInput): QuantiFiDecimalInstance {
    const p1 = assertPositive(input.initialPrice, "initialPrice");
    const p2 = assertPositive(input.finalPrice, "finalPrice");
    const q1 = assertPositive(input.initialQuantity, "initialQuantity");
    const q2 = assertPositive(input.finalQuantity, "finalQuantity");
    const averagePrice = p1.add(p2).div(2);
    const averageQuantity = q1.add(q2).div(2);
    const priceChange = p2.minus(p1);
    if (priceChange.isZero()) throw new QuantiFiError("DIVISION_BY_ZERO", "Price change must not be zero for arc elasticity.");
    return q2.minus(q1).div(averageQuantity).div(priceChange.div(averagePrice));
  }

  /**
   * Finds the revenue-maximizing point for a linear demand curve Q = a − bP.
   * Formula ID: PRICING.REVENUE.MAX.LINEAR. Source: S13.
   * @param input Positive quantity intercept/slope and ISO currency code.
   * @returns Optimal unit price, quantity, and total revenue under the stated model.
   */
  public static linearDemandRevenueMaximum(input: LinearDemandMaximumInput): LinearDemandMaximumResult {
    const intercept = assertPositive(input.quantityIntercept, "quantityIntercept");
    const slope = assertPositive(input.quantitySlope, "quantitySlope");
    if (!/^[A-Z]{3}$/.test(input.currencyCode)) throw new QuantiFiError("INVALID_ARGUMENT", "currencyCode must be an uppercase three-letter currency code.");
    const price = intercept.div(slope.mul(2));
    const quantity = intercept.div(2);
    const revenue = price.mul(quantity);
    return Object.freeze({
      unitPrice: decimalToMoney(price, input.currencyCode),
      quantity: quantity.toString(),
      totalRevenue: decimalToMoney(revenue, input.currencyCode),
    });
  }

  /**
   * Calculates an assumption-driven value-based price between reference price and customer value.
   * Formula ID: PRICING.VALUE_BASED. Sources: S12, S14.
   * @param input Reference price, perceived customer value, and value-capture fraction in [0, 1].
   * @returns Currency-rounded price capturing the selected share of the value gap.
   */
  public static valueBasedPrice(input: ValueBasedPriceInput): MajikMoney {
    const reference = assertNonNegativeMoney(input.referencePrice, "referencePrice");
    const value = assertNonNegativeMoney(input.perceivedCustomerValue, "perceivedCustomerValue");
    assertSameCurrency([input.referencePrice, input.perceivedCustomerValue]);
    if (value.lt(reference)) throw new QuantiFiError("INVALID_ARGUMENT", "perceivedCustomerValue must be greater than or equal to referencePrice.");
    const capture = assertUnitInterval(input.valueCaptureRate, "valueCaptureRate", true);
    return decimalToMoney(reference.add(value.minus(reference).mul(capture)), input.referencePrice.currency.code);
  }

  /** Prevents instances; use the class's static formula methods instead. */
  private constructor() {}
}
