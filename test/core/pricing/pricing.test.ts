import { describe, expect, it } from "vitest";
import { MajikMoney } from "@thezelijah/majik-money";
import { QuantiFiError } from "../../../src/core/errors/quanti-fi-error.js";
import { Pricing } from "../../../src/core/pricing/pricing.js";
import { TaxContext, TaxProfile } from "../../../src/core/tax/index.js";

function money(amount: string, currency = "USD"): MajikMoney {
  return MajikMoney.fromMajor(amount, currency);
}

function expectError(callback: () => unknown, code: string): void {
  let thrown: unknown;
  try { callback(); } catch (error) { thrown = error; }
  expect(thrown).toBeInstanceOf(QuantiFiError);
  expect((thrown as QuantiFiError).code).toBe(code);
}

function taxApplication() {
  const profile = TaxProfile.create({
    id: "test", name: "Test",
    rules: [{ id: "sales", version: "1", calculation: { kind: "percentage", rate: "0.1" }, treatment: "additive" }],
  });
  return { context: TaxContext.create({ profile }), ruleId: "sales" };
}

describe("Pricing markup, margin, and discount formulas", () => {
  it("keeps cost markup distinct from sales margin", () => {
    const result = Pricing.costPlusPrice({ unitCost: money("80"), markupRate: "0.25" });
    expect(result.markupAmount.toMajorDecimal().toString()).toBe("20");
    expect(result.unitPrice.toMajorDecimal().toString()).toBe("100");
    expect(Pricing.markupToMargin("0.25").toString()).toBe("0.2");
    expect(Pricing.marginToMarkup("0.2").toString()).toBe("0.25");
    expect(Pricing.targetGrossMarginPrice({ unitCost: money("80"), targetGrossMargin: "0.2" }).toMajorDecimal().toString()).toBe("100");
    expect(Pricing.targetContributionPrice({ variableCostPerUnit: money("80"), targetContributionMargin: "0.2" }).toMajorDecimal().toString()).toBe("100");
    expectError(() => Pricing.marginToMarkup("1"), "INVALID_ARGUMENT");
  });

  it("compounds stacked discounts sequentially rather than adding the rates", () => {
    expect(Pricing.applyDiscount({ listPrice: money("100"), discountRate: "0.1" }).finalPrice.toMajorDecimal().toString()).toBe("90");
    const result = Pricing.applyStackedDiscounts({ listPrice: money("100"), discountRates: ["0.1", "0.2"] });
    expect(result.finalPrice.toMajorDecimal().toString()).toBe("72");
    expect(result.totalDiscount.toMajorDecimal().toString()).toBe("28");
    expect(result.steps).toHaveLength(2);
  });
});

describe("Pricing tax, volume, and demand calculations", () => {
  it("adds and reconciles tax using an explicit TaxApplication and taxable base", () => {
    const application = taxApplication();
    const exclusive = Pricing.taxExclusiveComponents({ taxableBase: money("100"), application });
    expect(exclusive.taxAmount.toMajorDecimal().toString()).toBe("10");
    expect(exclusive.totalPrice.toMajorDecimal().toString()).toBe("110");
    const inclusive = Pricing.taxInclusiveComponents({
      taxInclusivePrice: money("110"), taxableBase: money("100"), application,
    });
    expect(inclusive.taxAmount.toMajorDecimal().toString()).toBe("10");
    expect(inclusive.totalPrice.toMajorDecimal().toString()).toBe("110");
    expectError(() => Pricing.taxInclusiveComponents({
      taxInclusivePrice: money("111"), taxableBase: money("100"), application,
    }), "INVALID_ARGUMENT");

    const withholdingProfile = TaxProfile.create({
      id: "withholding", name: "Withholding",
      rules: [{ id: "withholding", version: "1", calculation: { kind: "percentage", rate: "0.1" }, treatment: "withholding" }],
    });
    expectError(() => Pricing.taxExclusiveComponents({
      taxableBase: money("100"),
      application: { context: TaxContext.create({ profile: withholdingProfile }), ruleId: "withholding" },
    }), "INVALID_ARGUMENT");
  });

  it("supports all-units and graduated volume pricing", () => {
    const tiers = [
      { upTo: "10", unitPrice: money("10") },
      { upTo: "20", unitPrice: money("8") },
      { upTo: null, unitPrice: money("6") },
    ] as const;
    expect(Pricing.volumePrice({ quantity: "15", mode: "all-units", tiers }).totalPrice.toMajorDecimal().toString()).toBe("120");
    expect(Pricing.volumePrice({ quantity: "15", mode: "graduated", tiers }).totalPrice.toMajorDecimal().toString()).toBe("140");
    expectError(() => Pricing.volumePrice({ quantity: "15", mode: "all-units", tiers: tiers.slice(0, 2) }), "INVALID_ARGUMENT");
  });

  it("calculates signed point and arc price elasticity", () => {
    expect(Pricing.pointPriceElasticity({ price: "10", quantity: "100", quantityPerPrice: "-5" }).toString()).toBe("-0.5");
    expect(Pricing.arcPriceElasticity({
      initialPrice: "10", finalPrice: "12", initialQuantity: "100", finalQuantity: "80",
    }).toFixed(8)).toBe("-1.22222222");
    expectError(() => Pricing.arcPriceElasticity({
      initialPrice: "10", finalPrice: "10", initialQuantity: "100", finalQuantity: "80",
    }), "DIVISION_BY_ZERO");
  });

  it("solves linear-demand revenue maximum and explicit value-based pricing", () => {
    const maximum = Pricing.linearDemandRevenueMaximum({ quantityIntercept: "1000", quantitySlope: "10", currencyCode: "USD" });
    expect(maximum.unitPrice.toMajorDecimal().toString()).toBe("50");
    expect(maximum.quantity).toBe("500");
    expect(maximum.totalRevenue.toMajorDecimal().toString()).toBe("25000");
    expect(Pricing.valueBasedPrice({
      referencePrice: money("50"), perceivedCustomerValue: money("100"), valueCaptureRate: "0.4",
    }).toMajorDecimal().toString()).toBe("70");
  });
});
