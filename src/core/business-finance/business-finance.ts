import type { MajikMoney } from "@thezelijah/majik-money";
import type { QuantiFiDecimalInstance } from "../numeric/decimal-context.js";
import { toDecimal } from "../numeric/decimal-input.js";
import { decimalToMoney, moneyToDecimal } from "../numeric/money-adapter.js";
import { QuantiFiError } from "../errors/quanti-fi-error.js";
import { assertSameCurrency } from "../validation/currency.js";
import { Tax } from "../tax/tax.js";
import { assertNonNegativeMoney, moneyRatio, subtractMoney, sumMoney } from "../financial/money-calculations.js";
import type {
  AfterTaxProfitInput, AfterTaxProfitResult, BreakEvenInput, BreakEvenRevenueInput,
  CashConversionCycleInput, CashConversionCycleResult,
  ContributionMarginInput, ContributionPerUnitInput, DegreeOfOperatingLeverageInput,
  ExpenseToRevenueRatioInput, GrossMarginInput, GrossProfitInput, NetMarginInput,
  NetProfitInput, OperatingMarginInput, OperatingProfitInput, RevenueGrowthInput,
  TargetProfitUnitsInput, WorkingCapitalForecastInput, WorkingCapitalForecastResult,
} from "./types.js";

/** Validates revenue used as a margin denominator while distinguishing zero from negative values. */
function positiveRevenue(value: MajikMoney): QuantiFiDecimalInstance {
  const revenue = moneyToDecimal(value);
  if (revenue.isZero()) throw new QuantiFiError("DIVISION_BY_ZERO", "revenue must not be zero.");
  if (revenue.lt(0)) throw new QuantiFiError("INVALID_ARGUMENT", "revenue must be greater than zero.");
  return revenue;
}

/** Requires a positive sales price and non-negative variable cost with positive contribution. */
function unitContribution(input: ContributionPerUnitInput): QuantiFiDecimalInstance {
  const price = moneyToDecimal(input.sellingPricePerUnit);
  const variable = moneyToDecimal(input.variableCostPerUnit);
  assertSameCurrency([input.sellingPricePerUnit, input.variableCostPerUnit]);
  if (!price.gt(0)) throw new QuantiFiError("INVALID_ARGUMENT", "sellingPricePerUnit must be greater than zero.");
  if (variable.lt(0) || variable.gte(price)) {
    throw new QuantiFiError("INVALID_ARGUMENT", "variableCostPerUnit must be zero or greater and less than sellingPricePerUnit.");
  }
  return price.minus(variable);
}

/**
 * Business profitability, contribution, growth, and operating-leverage calculations.
 *
 * Monetary amounts use MajikMoney and are rounded only at public currency boundaries.
 * Rates and volumes are decimal fractions/quantities; no tax treatment or accounting
 * recognition is inferred from a metric name.
 */
export class BusinessFinance {
  /**
   * Sums a non-empty set of revenue line items in one currency.
   * Formula ID: BF.REVENUE.TOTAL. Sources: S06, S07.
   * @param items Revenue components, such as product and service sales.
   * @returns Currency-rounded total revenue.
   */
  public static totalRevenue(items: readonly MajikMoney[]): MajikMoney {
    const total = sumMoney(items, "revenue items");
    return decimalToMoney(total.amount, total.currency);
  }

  /**
   * Sums a non-empty set of expense line items in one currency.
   * Formula ID: BF.EXPENSE.TOTAL. Sources: S06, S09.
   * @param items Expense components classified by the caller.
   * @returns Currency-rounded total expenses.
   */
  public static totalExpenses(items: readonly MajikMoney[]): MajikMoney {
    const total = sumMoney(items, "expense items");
    return decimalToMoney(total.amount, total.currency);
  }

  /**
   * Calculates gross profit: revenue − cost of goods sold.
   * Formula ID: BF.PROFIT.GROSS. Sources: S06, S07.
   * @param input Revenue and cost of goods sold in the same currency.
   * @returns Currency-rounded gross profit; losses remain negative.
   */
  public static grossProfit(input: GrossProfitInput): MajikMoney {
    return subtractMoney(input.revenue, input.costOfGoodsSold);
  }

  /**
   * Calculates operating income: revenue − COGS − operating expenses.
   * Formula ID: BF.PROFIT.OPERATING. Sources: S06, S07.
   * @param input Revenue, COGS, and operating expenses.
   * @returns Currency-rounded operating income.
   */
  public static operatingProfit(input: OperatingProfitInput): MajikMoney {
    const total = sumMoney([input.revenue, input.costOfGoodsSold, input.operatingExpenses], "operating profit inputs");
    return decimalToMoney(moneyToDecimal(input.revenue).minus(moneyToDecimal(input.costOfGoodsSold)).minus(moneyToDecimal(input.operatingExpenses)), total.currency);
  }

  /**
   * Calculates simplified net income from caller-classified income and expense totals.
   * Formula ID: BF.PROFIT.NET. Sources: S06, S07.
   * @param input Revenue, COGS, operating/other expenses, other income, interest, and income-tax expense.
   * @returns Currency-rounded net income.
   */
  public static netProfit(input: NetProfitInput): MajikMoney {
    const values = [input.revenue, input.costOfGoodsSold, input.operatingExpenses, input.otherIncome, input.otherExpenses, input.interestExpense, input.incomeTaxExpense];
    const { currency } = sumMoney(values, "net profit inputs");
    const result = moneyToDecimal(input.revenue)
      .minus(moneyToDecimal(input.costOfGoodsSold))
      .minus(moneyToDecimal(input.operatingExpenses))
      .add(moneyToDecimal(input.otherIncome))
      .minus(moneyToDecimal(input.otherExpenses))
      .minus(moneyToDecimal(input.interestExpense))
      .minus(moneyToDecimal(input.incomeTaxExpense));
    return decimalToMoney(result, currency);
  }

  /**
   * Calculates gross margin: (revenue − COGS) / revenue.
   * Formula ID: BF.MARGIN.GROSS. Sources: S06, S07.
   * @param input Revenue and COGS in one currency; revenue must be positive.
   * @returns Gross margin as a decimal fraction.
   */
  public static grossMargin(input: GrossMarginInput): QuantiFiDecimalInstance {
    assertSameCurrency([input.revenue, input.costOfGoodsSold]);
    const revenue = positiveRevenue(input.revenue);
    return revenue.minus(moneyToDecimal(input.costOfGoodsSold)).div(revenue);
  }

  /**
   * Calculates operating margin: operating income / revenue.
   * Formula ID: BF.MARGIN.OPERATING. Sources: S06, S07.
   * @param input Revenue, COGS, and operating expenses.
   * @returns Operating margin as a decimal fraction.
   */
  public static operatingMargin(input: OperatingMarginInput): QuantiFiDecimalInstance {
    assertSameCurrency([input.revenue, input.costOfGoodsSold, input.operatingExpenses]);
    const revenue = positiveRevenue(input.revenue);
    return revenue.minus(moneyToDecimal(input.costOfGoodsSold)).minus(moneyToDecimal(input.operatingExpenses)).div(revenue);
  }

  /**
   * Calculates net margin: net income / revenue.
   * Formula ID: BF.MARGIN.NET. Sources: S06, S07.
   * @param input Revenue and net income in one currency.
   * @returns Net margin as a decimal fraction.
   */
  public static netMargin(input: NetMarginInput): QuantiFiDecimalInstance {
    return moneyRatio(input.netIncome, input.revenue, "revenue");
  }

  /**
   * Calculates contribution margin amount: revenue − variable costs.
   * Formula ID: BF.CONTRIBUTION.AMOUNT. Source: S12.
   * @param input Revenue and variable costs in the same currency.
   * @returns Currency-rounded contribution margin.
   */
  public static contributionMarginAmount(input: ContributionMarginInput): MajikMoney {
    return subtractMoney(input.revenue, input.variableCosts);
  }

  /**
   * Calculates contribution margin ratio: (revenue − variable costs) / revenue.
   * Formula ID: BF.CONTRIBUTION.RATIO. Source: S12.
   * @param input Revenue and variable costs; revenue must be positive.
   * @returns Contribution margin ratio as a decimal fraction.
   */
  public static contributionMargin(input: ContributionMarginInput): QuantiFiDecimalInstance {
    assertSameCurrency([input.revenue, input.variableCosts]);
    assertNonNegativeMoney(input.variableCosts, "variableCosts");
    const revenue = positiveRevenue(input.revenue);
    return revenue.minus(moneyToDecimal(input.variableCosts)).div(revenue);
  }

  /**
   * Calculates contribution per unit: selling price − variable cost per unit.
   * Formula ID: BF.CONTRIBUTION.PER_UNIT. Source: S12.
   * @param input Per-unit sales price and variable cost.
   * @returns Currency-rounded contribution per unit.
   */
  public static contributionPerUnit(input: ContributionPerUnitInput): MajikMoney {
    const contribution = unitContribution(input);
    return decimalToMoney(contribution, input.sellingPricePerUnit.currency.code);
  }

  /**
   * Calculates theoretical break-even quantity: fixed costs / contribution per unit.
   * Formula ID: BF.BREAK_EVEN.UNITS. Source: S12.
   * @param input Fixed costs and per-unit price/variable cost.
   * @returns Break-even units as a Decimal quantity; not rounded to whole units.
   */
  public static breakEvenUnits(input: BreakEvenInput): QuantiFiDecimalInstance {
    assertNonNegativeMoney(input.fixedCosts, "fixedCosts");
    const contribution = unitContribution(input);
    assertSameCurrency([input.fixedCosts, input.sellingPricePerUnit, input.variableCostPerUnit]);
    return moneyToDecimal(input.fixedCosts).div(contribution);
  }

  /**
   * Calculates break-even revenue: fixed costs / contribution margin ratio.
   * Formula ID: BF.BREAK_EVEN.REVENUE. Source: S12.
   * @param input Fixed costs and a positive contribution-margin ratio.
   * @returns Currency-rounded break-even revenue.
   */
  public static breakEvenRevenue(input: BreakEvenRevenueInput): MajikMoney {
    const fixed = assertNonNegativeMoney(input.fixedCosts, "fixedCosts");
    const ratio = toDecimal(input.contributionMarginRatio);
    if (!ratio.gt(0) || ratio.gt(1)) throw new QuantiFiError("INVALID_ARGUMENT", "contributionMarginRatio must be greater than zero and no greater than one.");
    return decimalToMoney(fixed.div(ratio), input.fixedCosts.currency.code);
  }

  /**
   * Calculates units needed to cover fixed costs and a target operating profit.
   * Formula ID: BF.TARGET_PROFIT.UNITS. Source: S12.
   * @param input Fixed costs, target profit, selling price, and variable cost per unit.
   * @returns Theoretical required units as a Decimal quantity.
   */
  public static targetProfitUnits(input: TargetProfitUnitsInput): QuantiFiDecimalInstance {
    const contribution = unitContribution(input);
    assertSameCurrency([input.fixedCosts, input.targetOperatingProfit, input.sellingPricePerUnit, input.variableCostPerUnit]);
    const fixed = assertNonNegativeMoney(input.fixedCosts, "fixedCosts");
    const required = fixed.add(moneyToDecimal(input.targetOperatingProfit));
    if (required.lt(0)) throw new QuantiFiError("INVALID_ARGUMENT", "fixedCosts plus targetOperatingProfit must be zero or greater.");
    return required.div(contribution);
  }

  /**
   * Calculates degree of operating leverage: contribution margin / operating income.
   * Formula ID: BF.LEVERAGE.OPERATING. Source: S12.
   * @param input Contribution margin and operating income in one currency.
   * @returns Degree of operating leverage; zero operating income is undefined.
   */
  public static degreeOfOperatingLeverage(input: DegreeOfOperatingLeverageInput): QuantiFiDecimalInstance {
    assertSameCurrency([input.contributionMargin, input.operatingIncome]);
    const operatingIncome = moneyToDecimal(input.operatingIncome);
    if (operatingIncome.isZero()) throw new QuantiFiError("DIVISION_BY_ZERO", "operatingIncome must not be zero.");
    return moneyToDecimal(input.contributionMargin).div(operatingIncome);
  }

  /**
   * Calculates relative revenue growth between comparable periods.
   * Formula ID: BF.REVENUE.GROWTH. Source: S06.
   * @param input Prior-period and current-period revenue; prior revenue must be positive.
   * @returns Revenue growth as a signed decimal fraction.
   */
  public static revenueGrowth(input: RevenueGrowthInput): QuantiFiDecimalInstance {
    assertSameCurrency([input.previousRevenue, input.currentRevenue]);
    const previous = moneyToDecimal(input.previousRevenue);
    if (!previous.gt(0)) throw new QuantiFiError("INVALID_ARGUMENT", "previousRevenue must be greater than zero.");
    return moneyToDecimal(input.currentRevenue).minus(previous).div(previous);
  }

  /**
   * Calculates expense-to-revenue ratio.
   * Formula ID: BF.EXPENSE.REVENUE.RATIO. Source: S06.
   * @param input Expense and revenue totals in one currency.
   * @returns Expenses divided by positive revenue.
   */
  public static expenseToRevenueRatio(input: ExpenseToRevenueRatioInput): QuantiFiDecimalInstance {
    assertNonNegativeMoney(input.expenses, "expenses");
    return moneyRatio(input.expenses, input.revenue, "revenue");
  }

  /**
   * Applies one explicitly selected tax rule to a caller-supplied taxable base and deducts it from pre-tax profit.
   * Formula ID: BF.PROFIT.AFTER_TAX. Sources: S06, S07.
   * @param input Pre-tax profit, independently selected taxable base, and TaxApplication.
   * @returns After-tax profit plus the exact tax calculation metadata.
   */
  public static afterTaxProfit(input: AfterTaxProfitInput): AfterTaxProfitResult {
    assertSameCurrency([input.preTaxProfit, input.taxableBase]);
    const taxCalculation = Tax.calculate({ taxableBase: input.taxableBase, application: input.application });
    const afterTaxProfit = decimalToMoney(moneyToDecimal(input.preTaxProfit).minus(moneyToDecimal(taxCalculation.taxAmount)), input.preTaxProfit.currency.code);
    return Object.freeze({ preTaxProfit: input.preTaxProfit, taxableBase: input.taxableBase, taxAmount: taxCalculation.taxAmount, afterTaxProfit, taxCalculation });
  }


  /** Calculates DSO + DIO - DPO from matched average balances and period flows. Formula ID: BF.WORKING_CAPITAL.CASH_CONVERSION_CYCLE. Sources: S06, S12. */
  public static cashConversionCycle(input: CashConversionCycleInput): CashConversionCycleResult {
    const amounts = [input.averageTradeReceivables, input.creditSalesRevenue, input.averageInventory, input.costOfGoodsSold, input.averageTradePayables, input.creditPurchases];
    assertSameCurrency(amounts);
    const days = toDecimal(input.daysInPeriod);
    if (!days.gt(0)) throw new QuantiFiError("INVALID_ARGUMENT", "daysInPeriod must be greater than zero.");
    const receivables = assertNonNegativeMoney(input.averageTradeReceivables, "averageTradeReceivables");
    const inventory = assertNonNegativeMoney(input.averageInventory, "averageInventory");
    const payables = assertNonNegativeMoney(input.averageTradePayables, "averageTradePayables");
    const sales = moneyToDecimal(input.creditSalesRevenue), cogs = moneyToDecimal(input.costOfGoodsSold), purchases = moneyToDecimal(input.creditPurchases);
    if (!sales.gt(0) || !cogs.gt(0) || !purchases.gt(0)) throw new QuantiFiError("INVALID_ARGUMENT", "Credit sales, cost of goods sold and credit purchases must be positive.");
    const dso = receivables.div(sales).mul(days), dio = inventory.div(cogs).mul(days), dpo = payables.div(purchases).mul(days);
    return Object.freeze({ daysSalesOutstanding: dso, daysInventoryOutstanding: dio, daysPayablesOutstanding: dpo, cashConversionCycle: dso.add(dio).minus(dpo) });
  }

  /** Forecasts receivables, inventory and payables from explicit turnover-day assumptions. Formula ID: BF.WORKING_CAPITAL.FORECAST. Sources: S06, S12. */
  public static workingCapitalForecast(input: WorkingCapitalForecastInput): WorkingCapitalForecastResult {
    assertSameCurrency([input.creditSalesRevenue, input.costOfGoodsSold, input.creditPurchases]);
    const days = toDecimal(input.daysInPeriod), dso = toDecimal(input.daysSalesOutstanding), dio = toDecimal(input.daysInventoryOutstanding), dpo = toDecimal(input.daysPayablesOutstanding);
    if (!days.gt(0)) throw new QuantiFiError("INVALID_ARGUMENT", "daysInPeriod must be greater than zero.");
    if (dso.lt(0) || dio.lt(0) || dpo.lt(0)) throw new QuantiFiError("INVALID_ARGUMENT", "Working-capital turnover days must be non-negative.");
    const sales = assertNonNegativeMoney(input.creditSalesRevenue, "creditSalesRevenue"), cogs = assertNonNegativeMoney(input.costOfGoodsSold, "costOfGoodsSold"), purchases = assertNonNegativeMoney(input.creditPurchases, "creditPurchases");
    const currency = input.creditSalesRevenue.currency.code;
    const receivables = sales.mul(dso).div(days), inventory = cogs.mul(dio).div(days), payables = purchases.mul(dpo).div(days);
    return Object.freeze({ forecastTradeReceivables: decimalToMoney(receivables, currency), forecastInventory: decimalToMoney(inventory, currency), forecastTradePayables: decimalToMoney(payables, currency), netOperatingWorkingCapital: decimalToMoney(receivables.add(inventory).minus(payables), currency) });
  }

  /** Prevents instances; use the class's static formula methods instead. */
  private constructor() {}
}
