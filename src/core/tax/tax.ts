import type { MajikMoney } from "@thezelijah/majik-money";
import type { TaxApplication, TaxCalculationResult } from "./tax-types.js";
import { calculateTax } from "./tax-engine.js";

/** Static façade for explicit, caller-configured tax calculations. */
export class Tax {
  /**
   * Calculates one percentage or progressive tax rule against an explicit taxable base.
   * @param input Taxable base and application selecting a TaxContext rule/version.
   * @returns Currency-rounded tax amount plus effective/marginal rate and selected rule metadata.
   * @remarks The engine does not determine the legal taxable base or apply treatment metadata.
   * No jurisdiction, rate, date, or additional tax is inferred.
   */
  public static calculate(input: {
    readonly taxableBase: MajikMoney;
    readonly application: TaxApplication;
  }): TaxCalculationResult {
    return calculateTax(input);
  }

  private constructor() {}
}
