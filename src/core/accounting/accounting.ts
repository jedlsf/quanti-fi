import type { MajikMoney } from "@thezelijah/majik-money";
import type { QuantiFiDecimalInstance } from "../numeric/decimal-context.js";
import {
  calculateDecliningBalanceDepreciation,
  calculateDoubleDecliningBalanceDepreciation,
  calculateIntangibleAmortization,
  calculateStraightLineDepreciation,
  calculateSumOfYearsDigitsDepreciation,
  calculateUnitsOfProductionDepreciation,
} from "./depreciation.js";
import {
  calculateAmortizedCostRollForward,
  calculateBalanceSheet,
  calculateBasicEarningsPerShare,
  calculateCashFlowStatement,
  calculateCurrentRatio,
  calculateDeferredTaxBalances,
  calculateImpairmentAssessment,
  calculateImpairmentReversal,
  calculateLowerOfCostAndNetRealizableValue,
  calculateExpenseAccrual,
  calculateIncomeStatement,
  calculateIndirectOperatingCashFlow,
  calculateOperatingWorkingCapital,
  calculatePeriodRecognition,
  calculateQuickRatio,
  calculateRevenueAccrual,
  calculateWorkingCapital,
} from "./statements.js";
import type {
  AmortizedCostRollForwardInput,
  AmortizedCostRollForwardResult,
  BalanceSheetInput,
  BalanceSheetResult,
  CashFlowStatementInput,
  CashFlowStatementResult,
  DecliningBalanceInput,
  DoubleDecliningBalanceInput,
  ExpenseAccrualInput,
  IncomeStatementInput,
  IncomeStatementResult,
  IndirectOperatingCashFlowInput,
  IntangibleAmortizationInput,
  OperatingWorkingCapitalInput,
  PeriodRecognitionInput,
  QuickRatioInput,
  RevenueAccrualInput,
  StraightLineDepreciationInput,
  SumOfYearsDigitsInput,
  UnitsOfProductionInput,
  WorkingCapitalInput,
} from "./types.js";

/**
 * Accounting mathematics for depreciation, accruals, liquidity, and typed statement arithmetic.
 *
 * These methods calculate from caller-classified amounts. They do not select accounting
 * policies, determine recognition, or certify IFRS/PFRS/US GAAP compliance.
 */
export class Accounting {
  /**
   * Calculates one straight-line depreciation period using depreciable amount / useful life.
   * Formula: (cost − residualValue) / usefulLife. Formula ID: ACC.DEPRECIATION.STRAIGHT_LINE. Source: S04.
   * @param input Original cost, residual value, and finite useful life.
   * @returns Currency-rounded depreciation for one period.
   */
  public static straightLineDepreciation(
    input: StraightLineDepreciationInput,
  ): MajikMoney {
    return calculateStraightLineDepreciation(input);
  }

  /**
   * Calculates one declining-balance period from opening carrying amount, capped at residual value.
   * Formula ID: ACC.DEPRECIATION.DECLINING_BALANCE. Source: S04.
   * @param input Opening carrying amount, residual value, and period rate.
   * @returns Currency-rounded depreciation for one period.
   */
  public static decliningBalanceDepreciation(
    input: DecliningBalanceInput,
  ): MajikMoney {
    return calculateDecliningBalanceDepreciation(input);
  }

  /**
   * Calculates one double-declining-balance period at twice the straight-line rate, capped at residual value.
   * Formula ID: ACC.DEPRECIATION.DOUBLE_DECLINING. Source: S04.
   * @param input Opening carrying amount, residual value, and total useful life.
   * @returns Currency-rounded depreciation for one period.
   */
  public static doubleDecliningBalanceDepreciation(
    input: DoubleDecliningBalanceInput,
  ): MajikMoney {
    return calculateDoubleDecliningBalanceDepreciation(input);
  }

  /**
   * Calculates sum-of-years-digits depreciation for one one-based useful-life period.
   * Formula ID: ACC.DEPRECIATION.SUM_OF_YEARS_DIGITS. Source: S04.
   * @param input Original cost, residual value, whole-number useful life, and period index.
   * @returns Currency-rounded depreciation for the selected period.
   */
  public static sumOfYearsDigitsDepreciation(
    input: SumOfYearsDigitsInput,
  ): MajikMoney {
    return calculateSumOfYearsDigitsDepreciation(input);
  }

  /**
   * Calculates units-of-production depreciation using actual and estimated total production.
   * Formula ID: ACC.DEPRECIATION.UNITS_OF_PRODUCTION. Source: S04.
   * @param input Original cost, residual value, actual units, and estimated total units.
   * @returns Currency-rounded depreciation for the selected period.
   */
  public static unitsOfProductionDepreciation(
    input: UnitsOfProductionInput,
  ): MajikMoney {
    return calculateUnitsOfProductionDepreciation(input);
  }

  /**
   * Calculates finite-life straight-line intangible amortization; null useful life returns zero.
   * This arithmetic does not perform recognition or impairment testing. Formula ID: ACC.AMORTIZATION.INTANGIBLE. Source: S05.
   * @param input Intangible cost, residual value, and finite or indefinite useful life.
   * @returns Currency-rounded amortization for one period.
   */
  public static intangibleAmortization(
    input: IntangibleAmortizationInput,
  ): MajikMoney {
    return calculateIntangibleAmortization(input);
  }

  /**
   * Calculates expense incurred less the amount already paid.
   * Formula ID: ACC.ACCRUAL.EXPENSE.
   * @param input Expense incurred and amount paid, in the same currency.
   * @returns Currency-rounded accrued expense balance.
   */
  public static expenseAccrual(input: ExpenseAccrualInput): MajikMoney {
    return calculateExpenseAccrual(input);
  }

  /**
   * Calculates revenue earned less cash already collected.
   * Formula ID: ACC.ACCRUAL.REVENUE.
   * @param input Revenue earned and cash received, in the same currency.
   * @returns Currency-rounded accrued revenue balance.
   */
  public static revenueAccrual(input: RevenueAccrualInput): MajikMoney {
    return calculateRevenueAccrual(input);
  }

  /**
   * Calculates cumulative straight-line recognition of an explicit prepaid amount.
   * Formula ID: ACC.PREPAYMENT.RECOGNITION.
   * @param input Prepaid amount and elapsed/total recognition periods.
   * @returns Currency-rounded amount recognized to date.
   */
  public static prepaidExpenseRecognition(
    input: PeriodRecognitionInput,
  ): MajikMoney {
    return calculatePeriodRecognition(input);
  }

  /**
   * Calculates cumulative straight-line recognition of an explicit deferred-revenue balance.
   * Formula ID: ACC.DEFERRED_REVENUE.RECOGNITION.
   * @param input Deferred amount and elapsed/total recognition periods.
   * @returns Currency-rounded revenue recognized to date.
   */
  public static deferredRevenueRecognition(
    input: PeriodRecognitionInput,
  ): MajikMoney {
    return calculatePeriodRecognition(input);
  }

  /**
   * Calculates net working capital as current assets less current liabilities.
   * Formula ID: ACC.WORKING_CAPITAL.NET.
   * @param input Current assets and current liabilities in the same currency.
   * @returns Currency-rounded net working capital.
   */
  public static workingCapital(input: WorkingCapitalInput): MajikMoney {
    return calculateWorkingCapital(input);
  }

  /**
   * Calculates operating working capital using explicit cash and interest-bearing debt exclusions.
   * Formula ID: ACC.WORKING_CAPITAL.OPERATING.
   * @param input Current totals plus the cash/debt components to exclude.
   * @returns Currency-rounded operating working capital.
   */
  public static operatingWorkingCapital(
    input: OperatingWorkingCapitalInput,
  ): MajikMoney {
    return calculateOperatingWorkingCapital(input);
  }

  /**
   * Calculates current assets divided by current liabilities.
   * Formula ID: ACC.RATIO.CURRENT.
   * @param currentAssets Total current assets.
   * @param currentLiabilities Total current liabilities; must be positive.
   * @returns Current ratio as a Decimal fraction.
   */
  public static currentRatio(
    currentAssets: MajikMoney,
    currentLiabilities: MajikMoney,
  ): QuantiFiDecimalInstance {
    return calculateCurrentRatio(currentAssets, currentLiabilities);
  }

  /**
   * Calculates the quick ratio using the caller-selected numerator component policy.
   * Formula ID: ACC.RATIO.QUICK.
   * @param input Selected quick-asset components and current liabilities.
   * @returns Quick ratio as a Decimal fraction.
   */
  public static quickRatio(input: QuickRatioInput): QuantiFiDecimalInstance {
    return calculateQuickRatio(input);
  }

  /**
   * Computes a simplified income statement from caller-classified totals.
   * No revenue or expense recognition policy is inferred. Formula ID: ACC.STATEMENT.INCOME. Sources: S07, S10.
   * @param input Revenue, costs, operating expenses, other income/expenses, interest, and tax.
   * @returns Frozen monetary statement totals.
   */
  public static incomeStatement(
    input: IncomeStatementInput,
  ): IncomeStatementResult {
    return calculateIncomeStatement(input);
  }

  /**
   * Reconciles the balance-sheet equation assets = liabilities + equity.
   * Formula ID: ACC.STATEMENT.BALANCE_SHEET. Sources: S10.
   * @param input Non-empty, same-currency asset, liability, and equity components.
   * @returns Monetary totals, signed difference, and rounded balance flag.
   */
  public static balanceSheet(input: BalanceSheetInput): BalanceSheetResult {
    return calculateBalanceSheet(input);
  }

  /**
   * Calculates the simplified indirect-method operating cash-flow bridge.
   * Cash-flow classifications remain caller-supplied. Formula ID: ACC.CASH_FLOW.OPERATIONS.INDIRECT. Source: S09.
   * @param input Net income and explicit non-cash, working-capital, and non-operating adjustments.
   * @returns Currency-rounded operating cash flow.
   */
  public static indirectOperatingCashFlow(
    input: IndirectOperatingCashFlowInput,
  ): MajikMoney {
    return calculateIndirectOperatingCashFlow(input);
  }

  /**
   * Totals caller-classified operating, investing, and financing cash flows.
   * Formula ID: ACC.STATEMENT.CASH_FLOW. Source: S09.
   * @param input Opening cash and signed cash-flow components by activity.
   * @returns Frozen statement totals and closing cash.
   */
  public static cashFlowStatement(
    input: CashFlowStatementInput,
  ): CashFlowStatementResult {
    return calculateCashFlowStatement(input);
  }

  /**
   * Calculates basic earnings per share from attributable profit and weighted-average ordinary shares.
   * This is arithmetic using caller-determined IAS 33 inputs, not a diluted EPS calculation.
   * Formula ID: ACC.EPS.BASIC. Source: S11.
   * @param profitAttributableToOrdinaryHolders Profit allocated to ordinary equity holders.
   * @param weightedAverageOrdinaryShares Caller-computed weighted average ordinary shares; must be positive.
   * @returns Per-share amount preserving the profit currency.
   */
  public static basicEarningsPerShare(
    profitAttributableToOrdinaryHolders: MajikMoney,
    weightedAverageOrdinaryShares: import("../numeric/decimal-input.js").DecimalInput,
  ): MajikMoney {
    return calculateBasicEarningsPerShare(
      profitAttributableToOrdinaryHolders,
      weightedAverageOrdinaryShares,
    );
  }

  /**
   * Calculates a simplified effective-interest amortized-cost roll-forward:
   * opening carrying amount + EIR interest income − cash received.
   * Omits originations, derecognition, impairment, and foreign-exchange movements. Formula ID: ACC.AMORTIZED_COST.ROLL_FORWARD. Source: S08.
   * @param input Opening carrying amount, effective periodic rate, and cash received.
   * @returns Currency-bearing opening, interest, cash, and closing components.
   */
  public static amortizedCostRollForward(
    input: AmortizedCostRollForwardInput,
  ): AmortizedCostRollForwardResult {
    return calculateAmortizedCostRollForward(input);
  }


  /** IAS 2 lower-of-cost-and-net-realisable-value measurement. Formula ID: ACC.INVENTORY.LOWER_OF_COST_AND_NRV. Source: S52. */
  public static lowerOfCostAndNetRealizableValue(input: import("./types.js").LowerOfCostAndNetRealizableValueInput): import("./types.js").LowerOfCostAndNetRealizableValueResult { return calculateLowerOfCostAndNetRealizableValue(input); }
  /** IAS 36 recoverable amount: higher of value in use and fair value less costs of disposal. Formula ID: ACC.IMPAIRMENT.IAS36.RECOVERABLE_AMOUNT. Source: S53. */
  public static impairmentAssessment(input: import("./types.js").ImpairmentAssessmentInput): import("./types.js").ImpairmentAssessmentResult { return calculateImpairmentAssessment(input); }
  /** IAS 36 reversal with no-impairment carrying-value cap and goodwill exclusion. Formula ID: ACC.IMPAIRMENT.IAS36.REVERSAL_CAP. Source: S53. */
  public static impairmentReversal(input: import("./types.js").ImpairmentReversalInput): import("./types.js").ImpairmentReversalResult { return calculateImpairmentReversal(input); }
  /** Separate IAS 12 temporary-difference deferred tax balances; no recognition or offsetting policy is inferred. Formula ID: ACC.DEFERRED_TAX.IAS12.TEMPORARY_DIFFERENCE. Source: S54. */
  public static deferredTaxBalances(input: import("./types.js").DeferredTaxBalancesInput): import("./types.js").DeferredTaxBalancesResult { return calculateDeferredTaxBalances(input); }

  /** Prevents instances; use the class's static formula methods instead. */
  private constructor() {}
}
