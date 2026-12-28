import type { MajikMoney } from "@thezelijah/majik-money";
import type { DecimalInput } from "../numeric/decimal-input.js";
import type { TaxApplication, TaxCalculationResult } from "../tax/tax-types.js";

/** Inputs for gross profit from revenue less cost of goods sold. */
export interface GrossProfitInput {
  readonly revenue: MajikMoney;
  readonly costOfGoodsSold: MajikMoney;
}

/** Inputs for operating profit from gross profit less operating expenses. */
export interface OperatingProfitInput extends GrossProfitInput {
  readonly operatingExpenses: MajikMoney;
}

/** Inputs for net profit after the caller-classified non-operating and tax amounts. */
export interface NetProfitInput extends OperatingProfitInput {
  readonly otherIncome: MajikMoney;
  readonly otherExpenses: MajikMoney;
  readonly interestExpense: MajikMoney;
  readonly incomeTaxExpense: MajikMoney;
}

/** Inputs for calculating gross margin. */
export type GrossMarginInput = GrossProfitInput;

/** Inputs for calculating operating margin. */
export type OperatingMarginInput = OperatingProfitInput;

/** Inputs for calculating net margin. */
export interface NetMarginInput {
  readonly revenue: MajikMoney;
  readonly netIncome: MajikMoney;
}

/** Inputs for contribution margin amount or ratio. */
export interface ContributionMarginInput {
  readonly revenue: MajikMoney;
  readonly variableCosts: MajikMoney;
}

/** Inputs for contribution per unit. */
export interface ContributionPerUnitInput {
  readonly sellingPricePerUnit: MajikMoney;
  readonly variableCostPerUnit: MajikMoney;
}

/** Inputs for break-even sales volume. */
export interface BreakEvenInput extends ContributionPerUnitInput {
  readonly fixedCosts: MajikMoney;
}

/** Inputs for break-even revenue using an explicit contribution-margin ratio. */
export interface BreakEvenRevenueInput {
  readonly fixedCosts: MajikMoney;
  readonly contributionMarginRatio: DecimalInput;
}

/** Inputs for sales volume required to achieve a target operating profit. */
export interface TargetProfitUnitsInput extends BreakEvenInput {
  readonly targetOperatingProfit: MajikMoney;
}

/** Inputs for degree of operating leverage. */
export interface DegreeOfOperatingLeverageInput {
  readonly contributionMargin: MajikMoney;
  readonly operatingIncome: MajikMoney;
}

/** Inputs for relative revenue growth between two comparable periods. */
export interface RevenueGrowthInput {
  readonly previousRevenue: MajikMoney;
  readonly currentRevenue: MajikMoney;
}

/** Inputs for expense as a fraction of revenue. */
export interface ExpenseToRevenueRatioInput {
  readonly expenses: MajikMoney;
  readonly revenue: MajikMoney;
}

/** Inputs for tax-explicit after-tax profit arithmetic. */
export interface AfterTaxProfitInput {
  /** Caller-classified profit before tax. */
  readonly preTaxProfit: MajikMoney;
  /** Explicit taxable base selected by the caller; it need not equal accounting profit. */
  readonly taxableBase: MajikMoney;
  /** Explicit rule and context; no tax is inferred. */
  readonly application: TaxApplication;
}

/** Profit after one explicitly selected tax calculation. */
export interface AfterTaxProfitResult {
  readonly preTaxProfit: MajikMoney;
  readonly taxableBase: MajikMoney;
  readonly taxAmount: MajikMoney;
  readonly afterTaxProfit: MajikMoney;
  readonly taxCalculation: TaxCalculationResult;
}
