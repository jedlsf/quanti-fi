import type { MajikMoney } from "@thezelijah/majik-money";
import type { DecimalInput } from "../numeric/decimal-input.js";
import type { QuantiFiDecimalInstance } from "../numeric/decimal-context.js";
import type { TaxApplication, TaxCalculationResult } from "../tax/tax-types.js";

/** Explicit tax adjustment selected for the after-tax cost of debt. */
export type CorporateTaxAdjustment =
  | { readonly kind: "none" }
  | { readonly kind: "rate"; readonly rate: DecimalInput }
  | {
      readonly kind: "application";
      /** Caller-supplied taxable income before the interest deduction; its marginal bracket supplies the tax-shield rate. */
      readonly taxableIncomeBeforeInterestDeduction: MajikMoney;
      readonly application: TaxApplication;
    };

/** Inputs for the CAPM cost-of-equity calculation. */
export interface CapmCostOfEquityInput {
  /** Risk-free rate expressed as a decimal fraction over the same period/currency basis. */
  readonly riskFreeRate: DecimalInput;
  /** Equity beta estimated against the caller-selected market benchmark. */
  readonly beta: DecimalInput;
  /** Expected market return less the risk-free rate, on the same basis. */
  readonly marketRiskPremium: DecimalInput;
}

/** Inputs for pre- to after-tax cost of debt. */
export interface AfterTaxCostOfDebtInput {
  /** Market borrowing cost per period, expressed as a decimal fraction. */
  readonly costOfDebt: DecimalInput;
  /** No default tax assumption is supplied; choose no tax, a scalar rate, or TaxApplication over taxable income before the interest deduction. */
  readonly taxAdjustment: CorporateTaxAdjustment;
}

/** After-tax borrowing cost plus the explicit marginal tax assumption used. */
export interface AfterTaxCostOfDebtResult {
  readonly beforeTaxCost: QuantiFiDecimalInstance;
  readonly marginalTaxRate: QuantiFiDecimalInstance;
  readonly afterTaxCost: QuantiFiDecimalInstance;
  readonly taxCalculation?: TaxCalculationResult;
}

/** Market-value financing components used to calculate capital structure weights. */
export interface CapitalStructureInput {
  readonly debtMarketValue: MajikMoney;
  readonly equityMarketValue: MajikMoney;
  readonly preferredEquityMarketValue?: MajikMoney;
}

/** Capital structure market-value weights and total capitalization. */
export interface CapitalStructureWeightsResult {
  readonly totalCapitalization: MajikMoney;
  readonly debtWeight: QuantiFiDecimalInstance;
  readonly equityWeight: QuantiFiDecimalInstance;
  readonly preferredEquityWeight: QuantiFiDecimalInstance;
}

/** Inputs for weighted average cost of capital. */
export interface WeightedAverageCostOfCapitalInput extends CapitalStructureInput {
  readonly costOfDebt: DecimalInput;
  readonly costOfEquity: DecimalInput;
  readonly costOfPreferredEquity?: DecimalInput;
  readonly taxAdjustment: CorporateTaxAdjustment;
}

/** WACC with market weights, component contributions, and explicit marginal tax result. */
export interface WeightedAverageCostOfCapitalResult extends CapitalStructureWeightsResult {
  readonly costOfDebtAfterTax: QuantiFiDecimalInstance;
  readonly costOfEquity: QuantiFiDecimalInstance;
  readonly costOfPreferredEquity: QuantiFiDecimalInstance;
  readonly weightedDebtCost: QuantiFiDecimalInstance;
  readonly weightedEquityCost: QuantiFiDecimalInstance;
  readonly weightedPreferredEquityCost: QuantiFiDecimalInstance;
  readonly wacc: QuantiFiDecimalInstance;
  readonly marginalTaxRate: QuantiFiDecimalInstance;
}

/** Inputs for a debt-to-equity leverage ratio. */
export interface DebtToEquityInput {
  readonly debt: MajikMoney;
  readonly equity: MajikMoney;
}

/** Inputs for a debt-to-capital ratio. */
export interface DebtToCapitalInput extends DebtToEquityInput {}

/** Inputs for a Hamada-style unlevered beta approximation. */
export interface UnleverBetaInput extends DebtToEquityInput {
  readonly leveredBeta: DecimalInput;
  readonly taxRate: DecimalInput;
}

/** Inputs for a Hamada-style relevered beta approximation. */
export interface ReleverBetaInput extends DebtToEquityInput {
  readonly unleveredBeta: DecimalInput;
  readonly taxRate: DecimalInput;
}

/** Inputs for a periodic capital-budgeting NPV calculation. */
export interface ProjectNetPresentValueInput {
  /** Cash flows ordered by period, with index zero representing time zero. */
  readonly cashFlows: readonly MajikMoney[];
  /** Discount rate per period as a decimal fraction; may be negative but must exceed -1. */
  readonly discountRatePerPeriod: DecimalInput;
}

/** Inputs for comparing explicit debt and equity funding costs. */
export interface DebtEquityFundingComparisonInput {
  readonly costOfDebt: DecimalInput;
  readonly costOfEquity: DecimalInput;
  /** Explicit scalar tax-rate assumption applied to interest deductibility. */
  readonly taxRate: DecimalInput;
}

/** Side-by-side debt/equity costs; the difference is equity cost less after-tax debt cost. */
export interface DebtEquityFundingComparisonResult {
  readonly preTaxCostOfDebt: QuantiFiDecimalInstance;
  readonly afterTaxCostOfDebt: QuantiFiDecimalInstance;
  readonly costOfEquity: QuantiFiDecimalInstance;
  readonly equityCostPremium: QuantiFiDecimalInstance;
}
