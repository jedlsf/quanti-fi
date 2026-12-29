import type { MajikMoney } from "@thezelijah/majik-money";
import type { DecimalInput } from "../numeric/decimal-input.js";
import type { QuantiFiDecimalInstance } from "../numeric/decimal-context.js";

/** Inputs for straight-line depreciation over a finite useful life. */
export interface StraightLineDepreciationInput {
  /** Original depreciable asset cost. */
  readonly cost: MajikMoney;
  /** Expected residual value at the end of useful life. */
  readonly residualValue: MajikMoney;
  /** Useful life in the caller's selected period unit. */
  readonly usefulLife: DecimalInput;
}

/** Inputs for one declining-balance depreciation period. */
export interface DecliningBalanceInput {
  /** Carrying amount at the start of the period. */
  readonly openingCarryingAmount: MajikMoney;
  /** Residual value floor. */
  readonly residualValue: MajikMoney;
  /** Declining-balance rate for this period, from zero through one. */
  readonly depreciationRate: DecimalInput;
}

/** Inputs for one double-declining-balance depreciation period. */
export interface DoubleDecliningBalanceInput {
  /** Carrying amount at the start of the period. */
  readonly openingCarryingAmount: MajikMoney;
  /** Residual value floor. */
  readonly residualValue: MajikMoney;
  /** Total useful life in periods. */
  readonly usefulLife: DecimalInput;
}

/** Inputs for one sum-of-years-digits depreciation period. */
export interface SumOfYearsDigitsInput {
  /** Original asset cost. */
  readonly cost: MajikMoney;
  /** Expected residual value. */
  readonly residualValue: MajikMoney;
  /** Whole number of useful-life periods. */
  readonly usefulLife: number;
  /** One-based period being depreciated. */
  readonly period: number;
}

/** Inputs for one units-of-production depreciation period. */
export interface UnitsOfProductionInput {
  /** Original asset cost. */
  readonly cost: MajikMoney;
  /** Expected residual value. */
  readonly residualValue: MajikMoney;
  /** Actual units produced in this period. */
  readonly unitsThisPeriod: DecimalInput;
  /** Estimated total units over the useful life. */
  readonly estimatedTotalUnits: DecimalInput;
}

/** Inputs for finite-life or indefinite-life intangible amortization. */
export interface IntangibleAmortizationInput {
  /** Original intangible asset cost. */
  readonly cost: MajikMoney;
  /** Expected residual value. */
  readonly residualValue: MajikMoney;
  /** Finite useful life in periods; null represents an indefinite useful life and no amortization. */
  readonly usefulLife: DecimalInput | null;
}

/** Inputs for an incurred expense less amounts already paid. */
export interface ExpenseAccrualInput {
  /** Expense incurred in the reporting period. */
  readonly expenseIncurred: MajikMoney;
  /** Amount already paid against the expense. */
  readonly amountPaid: MajikMoney;
}

/** Inputs for earned revenue less amounts already collected. */
export interface RevenueAccrualInput {
  /** Revenue earned in the reporting period. */
  readonly revenueEarned: MajikMoney;
  /** Cash already collected against the earned revenue. */
  readonly cashReceived: MajikMoney;
}

/** Inputs for a straight-line allocation of a prepayment or deferred balance. */
export interface PeriodRecognitionInput {
  /** Prepaid or deferred amount available for recognition. */
  readonly amount: MajikMoney;
  /** Number of equal recognition periods elapsed. */
  readonly periodsRecognized: number;
  /** Total number of recognition periods. */
  readonly totalPeriods: number;
}

/** Inputs for net working capital. */
export interface WorkingCapitalInput {
  /** Total current assets. */
  readonly currentAssets: MajikMoney;
  /** Total current liabilities. */
  readonly currentLiabilities: MajikMoney;
}

/** Inputs for operating working capital with explicit cash and debt exclusions. */
export interface OperatingWorkingCapitalInput extends WorkingCapitalInput {
  /** Cash and cash equivalents included in current assets but excluded from operating assets. */
  readonly cashAndCashEquivalents: MajikMoney;
  /** Interest-bearing current debt included in current liabilities but excluded from operating liabilities. */
  readonly interestBearingCurrentDebt: MajikMoney;
}

/** Explicit component choice for the quick-ratio numerator. */
export type QuickRatioComponents =
  | {
      /** Cash, marketable securities, and receivables method. */
      readonly kind: "cash-receivables";
      readonly cash: MajikMoney;
      readonly marketableSecurities: MajikMoney;
      readonly receivables: MajikMoney;
    }
  | {
      /** Current assets less inventory and prepayments method. */
      readonly kind: "current-assets-less-inventory-prepayments";
      readonly currentAssets: MajikMoney;
      readonly inventory: MajikMoney;
      readonly prepaidExpenses: MajikMoney;
    };

/** Inputs for an explicitly defined quick ratio. */
export interface QuickRatioInput {
  /** Selected quick-asset components and calculation policy. */
  readonly components: QuickRatioComponents;
  /** Current liabilities denominator. */
  readonly currentLiabilities: MajikMoney;
}

/** Typed arithmetic inputs for a simplified income statement. */
export interface IncomeStatementInput {
  /** Total recognized revenue supplied by the caller. */
  readonly revenue: MajikMoney;
  /** Cost of goods sold supplied by the caller. */
  readonly costOfGoodsSold: MajikMoney;
  /** Operating expenses excluding cost of goods sold. */
  readonly operatingExpenses: MajikMoney;
  /** Other non-operating income. */
  readonly otherIncome: MajikMoney;
  /** Other non-operating expenses excluding interest and income tax. */
  readonly otherExpenses: MajikMoney;
  /** Interest and financing expense. */
  readonly interestExpense: MajikMoney;
  /** Income-tax expense supplied by the caller; no tax rule is inferred. */
  readonly incomeTaxExpense: MajikMoney;
}

/** Arithmetic results for a simplified income statement. */
export interface IncomeStatementResult {
  readonly revenue: MajikMoney;
  readonly costOfGoodsSold: MajikMoney;
  readonly grossProfit: MajikMoney;
  readonly operatingExpenses: MajikMoney;
  readonly operatingIncome: MajikMoney;
  readonly otherIncome: MajikMoney;
  readonly otherExpenses: MajikMoney;
  readonly interestExpense: MajikMoney;
  readonly incomeBeforeTax: MajikMoney;
  readonly incomeTaxExpense: MajikMoney;
  readonly netIncome: MajikMoney;
}

/** Inputs for a balance-sheet equation check. Each collection must be non-empty and single-currency. */
export interface BalanceSheetInput {
  readonly assets: readonly MajikMoney[];
  readonly liabilities: readonly MajikMoney[];
  readonly equity: readonly MajikMoney[];
}

/** Typed totals and reconciliation from the balance-sheet equation. */
export interface BalanceSheetResult {
  readonly totalAssets: MajikMoney;
  readonly totalLiabilities: MajikMoney;
  readonly totalEquity: MajikMoney;
  /** Total liabilities plus equity minus total assets. */
  readonly difference: MajikMoney;
  /** True when the rounded difference is zero. */
  readonly balanced: boolean;
}

/** Inputs for an indirect-method operating cash-flow reconciliation. */
export interface IndirectOperatingCashFlowInput {
  readonly netIncome: MajikMoney;
  readonly nonCashExpenses: readonly MajikMoney[];
  /** Increase in operating assets; subtracted from net income. */
  readonly changeInOperatingAssets: MajikMoney;
  /** Increase in operating liabilities; added to net income. */
  readonly changeInOperatingLiabilities: MajikMoney;
  /** Non-operating gains removed from operating cash flow. */
  readonly nonOperatingGains: MajikMoney;
  /** Non-operating losses added back to operating cash flow. */
  readonly nonOperatingLosses: MajikMoney;
}

/** Inputs for a typed, caller-classified cash-flow statement. */
export interface CashFlowStatementInput {
  readonly openingCash: MajikMoney;
  readonly operatingCashFlows: readonly MajikMoney[];
  readonly investingCashFlows: readonly MajikMoney[];
  readonly financingCashFlows: readonly MajikMoney[];
}

/** Cash-flow statement totals and closing cash. */
export interface CashFlowStatementResult {
  readonly operatingCashFlow: MajikMoney;
  readonly investingCashFlow: MajikMoney;
  readonly financingCashFlow: MajikMoney;
  readonly netChangeInCash: MajikMoney;
  readonly openingCash: MajikMoney;
  readonly closingCash: MajikMoney;
}

/** Inputs for a simplified effective-interest amortized-cost roll-forward. */
export interface AmortizedCostRollForwardInput {
  /** Opening amortized-cost carrying amount. */
  readonly openingAmortizedCost: MajikMoney;
  /** Effective interest rate for the period as a decimal fraction. */
  readonly effectiveInterestRatePerPeriod: DecimalInput;
  /** Cash received during the period. */
  readonly cashReceived: MajikMoney;
}

/** Effective-interest roll-forward components. */
export interface AmortizedCostRollForwardResult {
  readonly openingAmortizedCost: MajikMoney;
  readonly interestIncome: MajikMoney;
  readonly cashReceived: MajikMoney;
  readonly closingAmortizedCost: MajikMoney;
}


/** IAS 2 arithmetic inputs for lower of inventory cost and net realisable value. */
export interface LowerOfCostAndNetRealizableValueInput { readonly inventoryCost: MajikMoney; readonly netRealizableValue: MajikMoney; }
/** IAS 2 result containing the recognized inventory carrying amount and any write-down. */
export interface LowerOfCostAndNetRealizableValueResult { readonly inventoryCarryingAmount: MajikMoney; readonly writeDown: MajikMoney; }
/** IAS 36 inputs for one asset or consistently scoped cash-generating unit. */
export interface ImpairmentAssessmentInput { readonly carryingAmount: MajikMoney; readonly fairValueLessCostsOfDisposal: MajikMoney; readonly valueInUse: MajikMoney; }
/** IAS 36 result with recoverable amount, impairment loss, and post-impairment carrying amount. */
export interface ImpairmentAssessmentResult { readonly recoverableAmount: MajikMoney; readonly impairmentLoss: MajikMoney; readonly carryingAmountAfterImpairment: MajikMoney; }
/** Inputs for assessing an allowed reversal of a prior impairment loss. */
export interface ImpairmentReversalInput { readonly assetKind: "goodwill" | "other"; readonly currentCarryingAmount: MajikMoney; readonly recoverableAmount: MajikMoney; readonly carryingAmountWithoutPriorImpairment: MajikMoney; }
/** Result of an impairment-reversal calculation, including the resulting carrying amount. */
export interface ImpairmentReversalResult { readonly reversalAmount: MajikMoney; readonly carryingAmountAfterReversal: MajikMoney; }
/** IAS 12 measurement using caller-recognized temporary differences and an explicit applicable rate. */
export interface DeferredTaxBalancesInput { readonly taxableTemporaryDifference: MajikMoney; readonly recognizedDeductibleTemporaryDifference: MajikMoney; readonly expectedApplicableTaxRate: DecimalInput; }
/** IAS 12 result separating the deferred tax asset and liability amounts. */
export interface DeferredTaxBalancesResult { readonly deferredTaxAsset: MajikMoney; readonly deferredTaxLiability: MajikMoney; readonly expectedApplicableTaxRate: QuantiFiDecimalInstance; }
