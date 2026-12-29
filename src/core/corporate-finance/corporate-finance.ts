import type { MajikMoney } from "@thezelijah/majik-money";
import { QuantiFiDecimal, type QuantiFiDecimalInstance } from "../numeric/decimal-context.js";
import { toDecimal } from "../numeric/decimal-input.js";
import type { DecimalInput } from "../numeric/decimal-input.js";
import { decimalToMoney, moneyToDecimal } from "../numeric/money-adapter.js";
import { QuantiFiError } from "../errors/quanti-fi-error.js";
import { assertSameCurrency } from "../validation/currency.js";
import { assertNonNegativeMoney } from "../financial/money-calculations.js";
import { Tax } from "../tax/tax.js";
import type { TaxCalculationResult } from "../tax/tax-types.js";
import type {
  AfterTaxCostOfDebtInput, AfterTaxCostOfDebtResult, CapmCostOfEquityInput,
  CapitalStructureInput, CapitalStructureWeightsResult, CorporateTaxAdjustment,
  DebtEquityFundingComparisonInput, DebtEquityFundingComparisonResult,
  DebtToCapitalInput, DebtToEquityInput, ProjectNetPresentValueInput,
  ReleverBetaInput, UnleverBetaInput, WeightedAverageCostOfCapitalInput,
  WeightedAverageCostOfCapitalResult,
} from "./types.js";

/** Validates a tax fraction from zero to one, inclusive. */
function taxFraction(value: DecimalInput, field: string): QuantiFiDecimalInstance {
  const rate = toDecimal(value);
  if (rate.lt(0) || rate.gt(1)) throw new QuantiFiError("INVALID_ARGUMENT", field + " must be between zero and one.", { field, value: rate.toString() });
  return rate;
}

/** Validates a non-negative rate or cost of capital. */
function nonNegativeRate(value: DecimalInput, field: string): QuantiFiDecimalInstance {
  const rate = toDecimal(value);
  if (rate.lt(0)) throw new QuantiFiError("INVALID_ARGUMENT", field + " must be zero or greater.", { field, value: rate.toString() });
  return rate;
}

/** Resolves an explicit tax adjustment to a marginal tax fraction. */
function resolveMarginalTaxRate(adjustment: CorporateTaxAdjustment): { readonly rate: QuantiFiDecimalInstance; readonly calculation?: TaxCalculationResult } {
  if (adjustment.kind === "none") return Object.freeze({ rate: new QuantiFiDecimal(0) });
  if (adjustment.kind === "rate") return Object.freeze({ rate: taxFraction(adjustment.rate, "taxAdjustment.rate") });
  if (adjustment.kind === "application") {
    assertNonNegativeMoney(adjustment.taxableIncomeBeforeInterestDeduction, "taxableIncomeBeforeInterestDeduction");
    const calculation = Tax.calculate({ taxableBase: adjustment.taxableIncomeBeforeInterestDeduction, application: adjustment.application });
    const rate = calculation.marginalRate;
    if (rate.lt(0) || rate.gt(1)) throw new QuantiFiError("INVALID_ARGUMENT", "The selected TaxApplication produced a marginal tax rate outside zero to one.");
    return Object.freeze({ rate, calculation });
  }
  throw new QuantiFiError("INVALID_ARGUMENT", "An explicit corporate tax adjustment is required.");
}

/** Calculates capital structure market-value weights. */
function weights(input: CapitalStructureInput): CapitalStructureWeightsResult {
  const values = [input.debtMarketValue, input.equityMarketValue];
  if (input.preferredEquityMarketValue !== undefined) values.push(input.preferredEquityMarketValue);
  const currency = assertSameCurrency(values);
  const debt = assertNonNegativeMoney(input.debtMarketValue, "debtMarketValue");
  const equity = assertNonNegativeMoney(input.equityMarketValue, "equityMarketValue");
  const preferred = input.preferredEquityMarketValue === undefined ? new QuantiFiDecimal(0) : assertNonNegativeMoney(input.preferredEquityMarketValue, "preferredEquityMarketValue");
  const total = debt.add(equity).add(preferred);
  if (total.isZero()) throw new QuantiFiError("DIVISION_BY_ZERO", "Total market capitalization must not be zero.");
  return Object.freeze({
    totalCapitalization: decimalToMoney(total, currency),
    debtWeight: debt.div(total),
    equityWeight: equity.div(total),
    preferredEquityWeight: preferred.div(total),
  });
}

/** CAPM, capital structure, cost of capital, leverage, and project cash-flow calculations. */
export class CorporateFinance {
  /**
   * Calculates CAPM cost of equity: risk-free rate + beta × market risk premium.
   * Formula ID: CORP.CAPM.COST_OF_EQUITY. Sources: S15, S16, S32.
   * @param input Risk-free rate, equity beta, and market risk premium on a consistent basis.
   * @returns Expected cost of equity as a decimal fraction.
   * @remarks Beta estimation, benchmark, currency, period, and nominal/real basis remain caller-selected.
   */
  public static capmCostOfEquity(input: CapmCostOfEquityInput): QuantiFiDecimalInstance {
    const riskFree = toDecimal(input.riskFreeRate);
    const beta = toDecimal(input.beta);
    const premium = toDecimal(input.marketRiskPremium);
    return riskFree.add(beta.mul(premium));
  }

  /**
   * Calculates after-tax cost of debt using an explicit tax adjustment.
   * Formula ID: CORP.COST_OF_DEBT.AFTER_TAX. Source: S15.
   * @param input Pre-tax market borrowing cost and explicit no-tax, scalar-rate, or TaxApplication adjustment.
   * @returns Pre-tax cost, marginal tax fraction, after-tax cost, and optional tax calculation metadata.
   * @remarks A TaxApplication uses the selected rule's marginal rate at caller-supplied taxable income before the interest deduction. It does not determine whether interest is legally deductible.
   */
  public static afterTaxCostOfDebt(input: AfterTaxCostOfDebtInput): AfterTaxCostOfDebtResult {
    const before = nonNegativeRate(input.costOfDebt, "costOfDebt");
    const tax = resolveMarginalTaxRate(input.taxAdjustment);
    const result: {
      beforeTaxCost: QuantiFiDecimalInstance;
      marginalTaxRate: QuantiFiDecimalInstance;
      afterTaxCost: QuantiFiDecimalInstance;
      taxCalculation?: TaxCalculationResult;
    } = {
      beforeTaxCost: before,
      marginalTaxRate: tax.rate,
      afterTaxCost: before.mul(new QuantiFiDecimal(1).minus(tax.rate)),
    };
    if (tax.calculation !== undefined) result.taxCalculation = tax.calculation;
    return Object.freeze(result);
  }

  /**
   * Calculates debt, equity, and optional preferred-equity weights using market values.
   * Formula ID: CORP.CAPITAL_STRUCTURE.MARKET_WEIGHTS. Source: S15.
   * @param input Market values of debt, common equity, and optional preferred equity.
   * @returns Weights that sum to one and total market capitalization.
   * @remarks Book values are not substituted for market values.
   */
  public static capitalStructureWeights(input: CapitalStructureInput): CapitalStructureWeightsResult {
    return weights(input);
  }

  /**
   * Calculates WACC from market-value weights and explicit component costs.
   * Formula ID: CORP.WACC.MARKET_VALUE. Source: S15.
   * @param input Market-value capital components, component costs, and explicit debt-tax adjustment.
   * @returns WACC and the weighted contribution of each financing component.
   * @remarks Preferred equity is optional; if supplied its cost must also be supplied. No tax rate is inferred.
   */
  public static weightedAverageCostOfCapital(input: WeightedAverageCostOfCapitalInput): WeightedAverageCostOfCapitalResult {
    const values = [input.debtMarketValue, input.equityMarketValue];
    if (input.preferredEquityMarketValue !== undefined) values.push(input.preferredEquityMarketValue);
    if (input.taxAdjustment.kind === "application") values.push(input.taxAdjustment.taxableIncomeBeforeInterestDeduction);
    assertSameCurrency(values);
    if ((input.preferredEquityMarketValue === undefined) !== (input.costOfPreferredEquity === undefined)) {
      throw new QuantiFiError("INVALID_ARGUMENT", "preferredEquityMarketValue and costOfPreferredEquity must be supplied together.");
    }
    const capital = weights(input);
    const debtCost = CorporateFinance.afterTaxCostOfDebt({ costOfDebt: input.costOfDebt, taxAdjustment: input.taxAdjustment });
    const equityCost = nonNegativeRate(input.costOfEquity, "costOfEquity");
    const preferredCost = input.costOfPreferredEquity === undefined ? new QuantiFiDecimal(0) : nonNegativeRate(input.costOfPreferredEquity, "costOfPreferredEquity");
    const weightedDebt = capital.debtWeight.mul(debtCost.afterTaxCost);
    const weightedEquity = capital.equityWeight.mul(equityCost);
    const weightedPreferred = capital.preferredEquityWeight.mul(preferredCost);
    return Object.freeze({
      ...capital,
      costOfDebtAfterTax: debtCost.afterTaxCost,
      costOfEquity: equityCost,
      costOfPreferredEquity: preferredCost,
      weightedDebtCost: weightedDebt,
      weightedEquityCost: weightedEquity,
      weightedPreferredEquityCost: weightedPreferred,
      wacc: weightedDebt.add(weightedEquity).add(weightedPreferred),
      marginalTaxRate: debtCost.marginalTaxRate,
    });
  }

  /**
   * Calculates market-value debt divided by market-value common equity.
   * Formula ID: CORP.LEVERAGE.DEBT_TO_EQUITY. Source: S15.
   * @param input Debt and common equity market values in one currency.
   * @returns Debt-to-equity ratio.
   */
  public static debtToEquity(input: DebtToEquityInput): QuantiFiDecimalInstance {
    assertSameCurrency([input.debt, input.equity]);
    const debt = assertNonNegativeMoney(input.debt, "debt");
    const equity = moneyToDecimal(input.equity);
    if (!equity.gt(0)) throw new QuantiFiError(equity.isZero() ? "DIVISION_BY_ZERO" : "INVALID_ARGUMENT", "equity must be greater than zero.");
    return debt.div(equity);
  }

  /**
   * Calculates market-value debt divided by total debt plus common equity.
   * Formula ID: CORP.LEVERAGE.DEBT_TO_CAPITAL. Source: S15.
   * @param input Debt and common equity market values in one currency.
   * @returns Debt-to-capital ratio.
   */
  public static debtToCapital(input: DebtToCapitalInput): QuantiFiDecimalInstance {
    assertSameCurrency([input.debt, input.equity]);
    const debt = assertNonNegativeMoney(input.debt, "debt");
    const equity = assertNonNegativeMoney(input.equity, "equity");
    const total = debt.add(equity);
    if (total.isZero()) throw new QuantiFiError("DIVISION_BY_ZERO", "Debt plus equity must not be zero.");
    return debt.div(total);
  }

  /**
   * Removes the effect of debt from levered beta using the Hamada-style relation.
   * Formula ID: CORP.BETA.UNLEVER. Source: S15.
   * @param input Levered beta, market debt/equity values, and an explicit tax-rate assumption.
   * @returns Approximate unlevered beta.
   * @remarks This is a simplifying relation; it is not universal for all capital structures.
   */
  public static unleverBeta(input: UnleverBetaInput): QuantiFiDecimalInstance {
    const ratio = CorporateFinance.debtToEquity({ debt: input.debt, equity: input.equity });
    const beta = toDecimal(input.leveredBeta);
    const tax = taxFraction(input.taxRate, "taxRate");
    return beta.div(new QuantiFiDecimal(1).add(new QuantiFiDecimal(1).minus(tax).mul(ratio)));
  }

  /**
   * Adds the effect of debt to unlevered beta using the Hamada-style relation.
   * Formula ID: CORP.BETA.RELEVER. Source: S15.
   * @param input Unlevered beta, market debt/equity values, and an explicit tax-rate assumption.
   * @returns Approximate levered beta.
   * @remarks This is a simplifying relation; it is not universal for all capital structures.
   */
  public static releverBeta(input: ReleverBetaInput): QuantiFiDecimalInstance {
    const ratio = CorporateFinance.debtToEquity({ debt: input.debt, equity: input.equity });
    const beta = toDecimal(input.unleveredBeta);
    const tax = taxFraction(input.taxRate, "taxRate");
    return beta.mul(new QuantiFiDecimal(1).add(new QuantiFiDecimal(1).minus(tax).mul(ratio)));
  }

  /**
   * Calculates NPV for periodic project cash flows, with the first array item at time zero.
   * Formula ID: CORP.CAPITAL_BUDGETING.NPV.PERIODIC. Sources: S02, S15.
   * @param input Same-currency signed cash flows at periods 0..n and a periodic discount rate greater than -100%.
   * @returns Currency-rounded net present value.
   */
  public static projectNetPresentValue(input: ProjectNetPresentValueInput): MajikMoney {
    if (!Array.isArray(input.cashFlows) || input.cashFlows.length < 2) throw new QuantiFiError("EMPTY_COLLECTION", "At least a time-zero cash flow and one future cash flow are required.");
    const currency = assertSameCurrency(input.cashFlows);
    const rate = toDecimal(input.discountRatePerPeriod);
    if (rate.lte(-1)) throw new QuantiFiError("INVALID_ARGUMENT", "discountRatePerPeriod must be greater than -1.");
    const factor = new QuantiFiDecimal(1).add(rate);
    const npv = input.cashFlows.reduce((total, flow, period) => total.add(moneyToDecimal(flow).div(factor.pow(period))), new QuantiFiDecimal(0));
    return decimalToMoney(npv, currency);
  }

  /**
   * Compares explicit pre-tax debt and equity costs, adjusting debt by a supplied scalar tax rate.
   * Formula ID: CORP.FUNDING.DEBT_VS_EQUITY. Source: S15.
   * @param input Debt/equity costs and a caller-supplied tax-rate assumption.
   * @returns After-tax debt cost, equity cost, and their difference; no financing choice is made.
   */
  public static compareDebtAndEquityFunding(input: DebtEquityFundingComparisonInput): DebtEquityFundingComparisonResult {
    const debt = nonNegativeRate(input.costOfDebt, "costOfDebt");
    const equity = nonNegativeRate(input.costOfEquity, "costOfEquity");
    const tax = taxFraction(input.taxRate, "taxRate");
    const afterTaxDebt = debt.mul(new QuantiFiDecimal(1).minus(tax));
    return Object.freeze({
      preTaxCostOfDebt: debt,
      afterTaxCostOfDebt: afterTaxDebt,
      costOfEquity: equity,
      equityCostPremium: equity.minus(afterTaxDebt),
    });
  }

  /** Prevents instances; use the class's static formula methods instead. */
  private constructor() {}
}
