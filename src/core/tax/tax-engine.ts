import { QuantiFiDecimal } from "../numeric/decimal-context.js";
import { decimalToMoney, moneyToDecimal } from "../numeric/money-adapter.js";
import { QuantiFiError } from "../errors/quanti-fi-error.js";
import { assertMoney, assertSameCurrency } from "../validation/currency.js";
import type { TaxApplication, TaxCalculationResult } from "./tax-types.js";
import { resolveTaxRule } from "./tax-resolver.js";

/**
 * Calculates the tax amount for one explicitly selected rule.
 * The caller remains responsible for the taxable-base meaning and treatment.
 * @param input Currency-bearing taxable base and explicit tax application.
 * @returns Tax amount, effective/marginal rates, and selected rule metadata.
 * @throws QuantiFiError For unsupported negative bases, currency mismatches, or unresolved rules.
 */
export function calculateTax(input: {
  readonly taxableBase: import("@thezelijah/majik-money").MajikMoney;
  readonly application: TaxApplication;
}): TaxCalculationResult {
  if (input === null || typeof input !== "object") {
    throw new QuantiFiError(
      "INVALID_ARGUMENT",
      "Tax calculation input must be an object.",
    );
  }
  const taxableBase = assertMoney(input.taxableBase);
  const base = moneyToDecimal(taxableBase);
  if (base.lt(0)) {
    throw new QuantiFiError(
      "UNSUPPORTED_TAX_BASE",
      "Negative taxable bases are not supported by the initial tax engine.",
      {
        taxableBase: base.toString(),
        currency: taxableBase.currency.code,
      },
    );
  }
  const resolved = resolveTaxRule(input.application);
  let taxAmount = new QuantiFiDecimal(0);
  let marginalRate = new QuantiFiDecimal(0);
  if (resolved.calculation.kind === "percentage") {
    marginalRate = new QuantiFiDecimal(resolved.calculation.rate);
    taxAmount = base.mul(marginalRate);
  } else {
    const thresholds = resolved.calculation.brackets.flatMap((bracket) =>
      bracket.upTo === null ? [] : [bracket.upTo],
    );
    assertSameCurrency([taxableBase, ...thresholds]);
    let lower = new QuantiFiDecimal(0);
    for (const bracket of resolved.calculation.brackets) {
      const rate = new QuantiFiDecimal(bracket.rate);
      const upper = bracket.upTo === null ? base : moneyToDecimal(bracket.upTo);
      const cappedBase = base.lt(upper) ? base : upper;
      const taxableSlice = cappedBase.minus(lower);
      if (taxableSlice.gt(0)) taxAmount = taxAmount.add(taxableSlice.mul(rate));
      marginalRate = rate;
      if (bracket.upTo === null || base.lte(upper)) break;
      lower = upper;
    }
  }
  const effectiveRate = base.isZero()
    ? new QuantiFiDecimal(0)
    : taxAmount.div(base);
  const result: {
    taxableBase: typeof taxableBase;
    taxAmount: typeof taxableBase;
    effectiveRate: typeof effectiveRate;
    marginalRate: typeof marginalRate;
    ruleId: string;
    ruleVersion: string;
    calculationKind: "percentage" | "progressive";
    treatment?: import("./tax-types.js").TaxTreatment;
    effectiveDate?: import("../types/financial.js").DateOnly;
    jurisdiction?: import("./tax-types.js").TaxJurisdiction;
  } = {
    taxableBase,
    taxAmount: decimalToMoney(taxAmount, taxableBase.currency.code),
    effectiveRate,
    marginalRate,
    ruleId: resolved.rule.id,
    ruleVersion: resolved.rule.version,
    calculationKind: resolved.calculation.kind,
  };
  if (resolved.rule.treatment !== undefined)
    result.treatment = resolved.rule.treatment;
  if (resolved.effectiveDate !== undefined)
    result.effectiveDate = resolved.effectiveDate;
  if (resolved.jurisdiction !== undefined)
    result.jurisdiction = resolved.jurisdiction;
  return Object.freeze(result);
}
