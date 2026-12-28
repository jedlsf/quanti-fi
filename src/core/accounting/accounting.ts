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
   * Calculates one straight-line depreciation period.
   * Formula: (cost − residualValue) / usefulLife. Formula ID: ACC.DEPRECIATION.STRAIGHT_LINE. Source: S04.
   */
  public static straightLineDepreciation(input: StraightLineDepreciationInput): MajikMoney {
    return calculateStraightLineDepreciation(input);
  }

  /**
   * Calculates one declining-balance period from opening carrying amount.
   * Formula ID: ACC.DEPRECIATION.DECLINING_BALANCE. Source: S04.
   */
  public static decliningBalanceDepreciation(input: DecliningBalanceInput): MajikMoney {
    return calculateDecliningBalanceDepreciation(input);
  }

  /**
   * Calculates one double-declining-balance period at twice the straight-line rate.
   * Formula ID: ACC.DEPRECIATION.DOUBLE_DECLINING. Source: S04.
   */
  public static doubleDecliningBalanceDepreciation(input: DoubleDecliningBalanceInput): MajikMoney {
    return calculateDoubleDecliningBalanceDepreciation(input);
  }

  /**
   * Calculates sum-of-years-digits depreciation for one one-based life period.
   * Formula ID: ACC.DEPRECIATION.SUM_OF_YEARS_DIGITS. Source: S04.
   */
  public static sumOfYearsDigitsDepreciation(input: SumOfYearsDigitsInput): MajikMoney {
    return calculateSumOfYearsDigitsDepreciation(input);
  }

  /**
   * Calculates units-of-production depreciation for one reporting period.
   * Formula ID: ACC.DEPRECIATION.UNITS_OF_PRODUCTION. Source: S04.
   */
  public static unitsOfProductionDepreciation(input: UnitsOfProductionInput): MajikMoney {
    return calculateUnitsOfProductionDepreciation(input);
  }

  /**
   * Calculates finite-life straight-line intangible amortization; null useful life returns zero.
   * This arithmetic does not perform recognition or impairment testing. Formula ID: ACC.AMORTIZATION.INTANGIBLE. Source: S05.
   */
  public static intangibleAmortization(input: IntangibleAmortizationInput): MajikMoney {
    return calculateIntangibleAmortization(input);
  }

  /** Calculates an incurred but unpaid expense balance. Formula ID: ACC.ACCRUAL.EXPENSE. */
  public static expenseAccrual(input: ExpenseAccrualInput): MajikMoney {
    return calculateExpenseAccrual(input);
  }

  /** Calculates earned but uncollected revenue. Formula ID: ACC.ACCRUAL.REVENUE. */
  public static revenueAccrual(input: RevenueAccrualInput): MajikMoney {
    return calculateRevenueAccrual(input);
  }

  /** Allocates a prepaid amount evenly over explicit recognition periods. Formula ID: ACC.PREPAYMENT.RECOGNITION. */
  public static prepaidExpenseRecognition(input: PeriodRecognitionInput): MajikMoney {
    return calculatePeriodRecognition(input);
  }

  /** Allocates deferred revenue evenly over explicit recognition periods. Formula ID: ACC.DEFERRED_REVENUE.RECOGNITION. */
  public static deferredRevenueRecognition(input: PeriodRecognitionInput): MajikMoney {
    return calculatePeriodRecognition(input);
  }

  /** Calculates net working capital: current assets less current liabilities. Formula ID: ACC.WORKING_CAPITAL.NET. */
  public static workingCapital(input: WorkingCapitalInput): MajikMoney {
    return calculateWorkingCapital(input);
  }

  /** Calculates operating working capital using explicit cash and debt exclusions. Formula ID: ACC.WORKING_CAPITAL.OPERATING. */
  public static operatingWorkingCapital(input: OperatingWorkingCapitalInput): MajikMoney {
    return calculateOperatingWorkingCapital(input);
  }

  /** Calculates current assets divided by current liabilities. Formula ID: ACC.RATIO.CURRENT. */
  public static currentRatio(currentAssets: MajikMoney, currentLiabilities: MajikMoney): QuantiFiDecimalInstance {
    return calculateCurrentRatio(currentAssets, currentLiabilities);
  }

  /** Calculates the quick ratio using the caller-selected component policy. Formula ID: ACC.RATIO.QUICK. */
  public static quickRatio(input: QuickRatioInput): QuantiFiDecimalInstance {
    return calculateQuickRatio(input);
  }

  /**
   * Computes a simplified income statement from caller-classified totals.
   * No revenue or expense recognition policy is inferred. Formula ID: ACC.STATEMENT.INCOME. Sources: S07, S10.
   */
  public static incomeStatement(input: IncomeStatementInput): IncomeStatementResult {
    return calculateIncomeStatement(input);
  }

  /**
   * Reconciles the balance-sheet equation assets = liabilities + equity.
   * Formula ID: ACC.STATEMENT.BALANCE_SHEET. Sources: S10.
   */
  public static balanceSheet(input: BalanceSheetInput): BalanceSheetResult {
    return calculateBalanceSheet(input);
  }

  /**
   * Calculates the simplified indirect-method operating cash-flow bridge.
   * Cash-flow classifications remain caller-supplied. Formula ID: ACC.CASH_FLOW.OPERATIONS.INDIRECT. Source: S09.
   */
  public static indirectOperatingCashFlow(input: IndirectOperatingCashFlowInput): MajikMoney {
    return calculateIndirectOperatingCashFlow(input);
  }

  /**
   * Totals caller-classified operating, investing, and financing cash flows.
   * Formula ID: ACC.STATEMENT.CASH_FLOW. Source: S09.
   */
  public static cashFlowStatement(input: CashFlowStatementInput): CashFlowStatementResult {
    return calculateCashFlowStatement(input);
  }

  /**
   * Calculates basic EPS from attributable profit and weighted-average ordinary shares.
   * This is arithmetic using caller-determined IAS 33 inputs, not a diluted EPS calculation.
   * Formula ID: ACC.EPS.BASIC. Source: S11.
   */
  public static basicEarningsPerShare(
    profitAttributableToOrdinaryHolders: MajikMoney,
    weightedAverageOrdinaryShares: import("../numeric/decimal-input.js").DecimalInput,
  ): MajikMoney {
    return calculateBasicEarningsPerShare(profitAttributableToOrdinaryHolders, weightedAverageOrdinaryShares);
  }

  /**
   * Calculates a simplified effective-interest amortized-cost roll-forward:
   * opening carrying amount + EIR interest income − cash received.
   * Omits originations, derecognition, impairment, and foreign-exchange movements. Formula ID: ACC.AMORTIZED_COST.ROLL_FORWARD. Source: S08.
   */
  public static amortizedCostRollForward(input: AmortizedCostRollForwardInput): AmortizedCostRollForwardResult {
    return calculateAmortizedCostRollForward(input);
  }

  private constructor() {}
}
