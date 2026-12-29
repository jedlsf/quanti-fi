import type { MajikMoney } from "@thezelijah/majik-money";
import { QuantiFiDecimal, type QuantiFiDecimalInstance } from "../numeric/decimal-context.js";
import { toDecimal } from "../numeric/decimal-input.js";
import type { DecimalInput } from "../numeric/decimal-input.js";
import { decimalToMoney, moneyToDecimal } from "../numeric/money-adapter.js";
import { QuantiFiError } from "../errors/quanti-fi-error.js";
import { assertSameCurrency } from "../validation/currency.js";
import { assertArrayLength, MAX_COLLECTION_LENGTH } from "../validation/resource-limits.js";
import { assertNonNegativeMoney, sumMoney } from "../financial/money-calculations.js";
import type {
  AnnualRecurringContractValueInput, ArrFromMrrInput, AverageRevenuePerAccountInput,
  AverageRevenuePerUserInput, CacPaybackPeriodsInput, CohortRetentionInput,
  CohortRetentionPoint, CohortRetentionResult, CustomerAcquisitionCostInput,
  CustomerChurnInput, DiscountedCohortLifetimeValueInput, GrossRevenueRetentionInput,
  MonthlyRecurringRevenueInput, MonthlyRecurringRevenueResult, MrrBridgeInput,
  MrrBridgeResult, NetRevenueRetentionInput,
  SimpleLifetimeValueInput, SubscriptionRevenueForecastInput,
  SubscriptionRevenueForecastPoint, SubscriptionRevenueForecastResult,
} from "./types.js";

/** Validates a fraction between zero and one, inclusive. */
function boundedRate(value: DecimalInput, field: string): QuantiFiDecimalInstance {
  const rate = toDecimal(value);
  if (rate.lt(0) || rate.gt(1)) throw new QuantiFiError("INVALID_ARGUMENT", field + " must be between zero and one.", { field, value: rate.toString() });
  return rate;
}

/** Validates a positive Decimal denominator. */
function positive(
  value: DecimalInput,
  field: string,
  zeroCode: "DIVISION_BY_ZERO" | "INVALID_ARGUMENT" = "DIVISION_BY_ZERO",
): QuantiFiDecimalInstance {
  const result = toDecimal(value);
  if (!result.gt(0)) {
    const code = result.isZero() ? zeroCode : "INVALID_ARGUMENT";
    throw new QuantiFiError(code, field + " must be greater than zero.", { field });
  }
  return result;
}

/** Sums non-negative same-currency money values without intermediate rounding. */
function sumValues(values: readonly MajikMoney[], field: string): { readonly currency: string; readonly amount: QuantiFiDecimalInstance } {
  assertArrayLength(values, field, MAX_COLLECTION_LENGTH);
  const total = sumMoney(values, field);
  for (const [index, value] of values.entries()) assertNonNegativeMoney(value, field + "[" + index + "]");
  return total;
}

/** Calculates one MRR bridge and rejects a negative ending balance. */
function bridge(input: MrrBridgeInput): MrrBridgeResult {
  const values = [input.startingMrr, input.newMrr, input.expansionMrr, input.reactivationMrr, input.contractionMrr, input.churnedMrr];
  const currency = assertSameCurrency(values);
  for (const [index, value] of values.entries()) assertNonNegativeMoney(value, "mrrBridge[" + index + "]");
  const ending = moneyToDecimal(input.startingMrr)
    .add(moneyToDecimal(input.newMrr))
    .add(moneyToDecimal(input.expansionMrr))
    .add(moneyToDecimal(input.reactivationMrr))
    .minus(moneyToDecimal(input.contractionMrr))
    .minus(moneyToDecimal(input.churnedMrr));
  if (ending.lt(0)) throw new QuantiFiError("INVALID_ARGUMENT", "MRR bridge cannot produce a negative ending MRR.");
  return Object.freeze({ ...input, endingMrr: decimalToMoney(ending, currency) });
}

/** SaaS subscription revenue, customer retention, acquisition, and lifetime-value metrics. */
export class SaaSEconomics {
  /**
   * Normalizes caller-selected active recurring items to monthly recurring revenue.
   * Formula ID: SAAS.MRR.NORMALIZED. Source: S25.
   * @param input Recurring contract amounts, billing intervals in months, and an explicit gross/net discount basis.
   * @returns Monthly recurring revenue and the declared amount basis.
   * @remarks Inputs are already classified: taxes, one-time fees, and variable usage charges are excluded unless the caller intentionally included them.
   */
  public static monthlyRecurringRevenue(input: MonthlyRecurringRevenueInput): MonthlyRecurringRevenueResult {
    assertArrayLength(input.items, "recurring items", MAX_COLLECTION_LENGTH);
    if (input.items.length === 0) throw new QuantiFiError("EMPTY_COLLECTION", "At least one active recurring item is required.");
    if (input.basis !== "net-of-recurring-discounts" && input.basis !== "pre-discount-recurring") throw new QuantiFiError("INVALID_ARGUMENT", "An explicit SaaS recurring revenue basis is required.");
    const values = input.items.map((item) => item.recurringAmount);
    const currency = assertSameCurrency(values);
    let mrr = new QuantiFiDecimal(0);
    for (const [index, item] of input.items.entries()) {
      const amount = assertNonNegativeMoney(item.recurringAmount, "items[" + index + "].recurringAmount");
      const interval = positive(item.billingIntervalMonths, "items[" + index + "].billingIntervalMonths", "INVALID_ARGUMENT");
      mrr = mrr.add(amount.div(interval));
    }
    return Object.freeze({ mrr: decimalToMoney(mrr, currency), basis: input.basis, itemCount: input.items.length });
  }

  /**
   * Annualizes monthly recurring revenue as a run-rate measure (12 × MRR).
   * Formula ID: SAAS.ARR.RUN_RATE. Source: S25.
   * @param input Monthly recurring revenue.
   * @returns Annualized recurring revenue run rate, not annual contract value.
   */
  public static arrFromMrr(input: ArrFromMrrInput): MajikMoney {
    const mrr = assertNonNegativeMoney(input.mrr, "mrr");
    return decimalToMoney(mrr.mul(12), input.mrr.currency.code);
  }

  /**
   * Sums annual recurring contract amounts without converting MRR or monthly contracts.
   * Formula ID: SAAS.ARR.CONTRACT_VALUE. Source: S25.
   * @param input Annual contract values already normalized to a 12-month contract amount.
   * @returns Annual recurring contract value, kept distinct from run-rate ARR.
   */
  public static annualRecurringContractValue(input: AnnualRecurringContractValueInput): MajikMoney {
    const total = sumValues(input.annualContractAmounts, "annualContractAmounts");
    return decimalToMoney(total.amount, total.currency);
  }

  /**
   * Reconciles new, expansion, reactivation, contraction, and churned MRR movements.
   * Formula ID: SAAS.MRR.BRIDGE. Source: S25.
   * @param input Opening MRR and non-negative movement components.
   * @returns Ending MRR with the original movement components.
   */
  public static mrrBridge(input: MrrBridgeInput): MrrBridgeResult {
    return bridge(input);
  }

  /**
   * Forecasts MRR sequentially from explicit period movement assumptions.
   * Formula ID: SAAS.MRR.FORECAST. Source: S25.
   * @param input Opening MRR and chronologically indexed movement periods.
   * @returns MRR at each period end and the final run-rate balance.
   */
  public static subscriptionRevenueForecast(input: SubscriptionRevenueForecastInput): SubscriptionRevenueForecastResult {
    assertArrayLength(input.periods, "MRR forecast periods", MAX_COLLECTION_LENGTH);
    if (input.periods.length === 0) throw new QuantiFiError("EMPTY_COLLECTION", "At least one MRR forecast period is required.");
    assertNonNegativeMoney(input.startingMrr, "startingMrr");
    let balance = input.startingMrr;
    let previous = 0;
    const points: SubscriptionRevenueForecastPoint[] = [];
    for (const period of input.periods) {
      if (!Number.isSafeInteger(period.period) || period.period <= previous) throw new QuantiFiError("INVALID_PERIOD", "MRR forecast periods must be positive and strictly increasing.", { period: period.period });
      previous = period.period;
      const calculated = bridge({
        startingMrr: balance,
        newMrr: period.newMrr,
        expansionMrr: period.expansionMrr,
        reactivationMrr: period.reactivationMrr,
        contractionMrr: period.contractionMrr,
        churnedMrr: period.churnedMrr,
      });
      const movement = moneyToDecimal(calculated.endingMrr).minus(moneyToDecimal(balance));
      points.push(Object.freeze({
        period: period.period,
        startingMrr: balance,
        endingMrr: calculated.endingMrr,
        netMrrMovement: decimalToMoney(movement, balance.currency.code),
      }));
      balance = calculated.endingMrr;
    }
    return Object.freeze({ points: Object.freeze(points), endingMrr: balance });
  }

  /**
   * Calculates average monthly recurring revenue per active paying account.
   * Formula ID: SAAS.ARPA.MONTHLY. Source: S25.
   * @param input Monthly recurring revenue and active account count.
   * @returns Average monthly revenue per account.
   */
  public static averageRevenuePerAccount(input: AverageRevenuePerAccountInput): MajikMoney {
    const mrr = assertNonNegativeMoney(input.mrr, "mrr");
    const accounts = positive(input.activeAccounts, "activeAccounts");
    return decimalToMoney(mrr.div(accounts), input.mrr.currency.code);
  }

  /**
   * Calculates average monthly recurring revenue per active user.
   * Formula ID: SAAS.ARPU.MONTHLY. Source: S25.
   * @param input Monthly recurring revenue and active user count.
   * @returns Average monthly revenue per user.
   */
  public static averageRevenuePerUser(input: AverageRevenuePerUserInput): MajikMoney {
    const mrr = assertNonNegativeMoney(input.mrr, "mrr");
    const users = positive(input.activeUsers, "activeUsers");
    return decimalToMoney(mrr.div(users), input.mrr.currency.code);
  }

  /**
   * Calculates logo/customer churn from a fixed opening customer cohort.
   * Formula ID: SAAS.CHURN.LOGO. Source: S25.
   * @param input Customers lost during the selected period and opening customer count.
   * @returns Lost customers divided by opening customers for the same period.
   */
  public static customerChurnRate(input: CustomerChurnInput): QuantiFiDecimalInstance {
    const opening = positive(input.openingCustomers, "openingCustomers");
    const lost = toDecimal(input.lostCustomers);
    if (lost.lt(0) || lost.gt(opening)) throw new QuantiFiError("INVALID_ARGUMENT", "lostCustomers must be between zero and openingCustomers.");
    return lost.div(opening);
  }

  /**
   * Calculates gross MRR churn (contraction plus churned MRR) over opening-cohort MRR.
   * Formula ID: SAAS.CHURN.GROSS_MRR. Source: S25.
   * @param input Opening-cohort MRR and contraction/churned amounts.
   * @returns Gross revenue churn fraction for the selected period.
   */
  public static grossRevenueChurnRate(input: GrossRevenueRetentionInput): QuantiFiDecimalInstance {
    const base = positive(moneyToDecimal(input.openingCohortMrr), "openingCohortMrr");
    const contraction = assertNonNegativeMoney(input.contractionMrr, "contractionMrr");
    const churned = assertNonNegativeMoney(input.churnedMrr, "churnedMrr");
    assertSameCurrency([input.openingCohortMrr, input.contractionMrr, input.churnedMrr]);
    const lost = contraction.add(churned);
    if (lost.gt(base)) throw new QuantiFiError("INVALID_ARGUMENT", "Contraction plus churned MRR cannot exceed opening-cohort MRR.");
    return lost.div(base);
  }

  /**
   * Calculates gross revenue retention for the opening customer cohort, excluding expansion.
   * Formula ID: SAAS.RETENTION.GRR. Source: S25.
   * @param input Opening-cohort MRR, contraction, and churned MRR.
   * @returns GRR as a fraction; new customers and expansion are excluded.
   */
  public static grossRevenueRetention(input: GrossRevenueRetentionInput): QuantiFiDecimalInstance {
    const churn = SaaSEconomics.grossRevenueChurnRate(input);
    return new QuantiFiDecimal(1).minus(churn);
  }

  /**
   * Calculates net revenue retention including expansion and reactivation from the opening cohort.
   * Formula ID: SAAS.RETENTION.NRR. Source: S25.
   * @param input Opening cohort MRR and its expansion, reactivation, contraction, and churn.
   * @returns NRR as a fraction; it may exceed one when retained cohort revenue expands.
   */
  public static netRevenueRetention(input: NetRevenueRetentionInput): QuantiFiDecimalInstance {
    const base = positive(moneyToDecimal(input.openingCohortMrr), "openingCohortMrr");
    assertSameCurrency([input.openingCohortMrr, input.expansionMrr, input.reactivationMrr, input.contractionMrr, input.churnedMrr]);
    const expansion = assertNonNegativeMoney(input.expansionMrr, "expansionMrr");
    const reactivation = assertNonNegativeMoney(input.reactivationMrr, "reactivationMrr");
    const contraction = assertNonNegativeMoney(input.contractionMrr, "contractionMrr");
    const churned = assertNonNegativeMoney(input.churnedMrr, "churnedMrr");
    const ending = base.add(expansion).add(reactivation).minus(contraction).minus(churned);
    if (ending.lt(0)) throw new QuantiFiError("INVALID_ARGUMENT", "Net retention movements cannot produce negative opening-cohort MRR.");
    return ending.div(base);
  }

  /**
   * Calculates retention for each observation of a fixed acquired customer cohort.
   * Formula ID: SAAS.COHORT.RETENTION.LOGO. Source: S25.
   * @param input Opening cohort size and active-customer counts by period.
   * @returns Retention ratios with period indexes; no new customers are added to the cohort.
   */
  public static cohortRetention(input: CohortRetentionInput): CohortRetentionResult {
    const size = positive(input.cohortSize, "cohortSize");
    assertArrayLength(input.periods, "cohort retention periods", MAX_COLLECTION_LENGTH);
    if (input.periods.length === 0) throw new QuantiFiError("EMPTY_COLLECTION", "At least one cohort observation is required.");
    let previous = 0;
    const points: CohortRetentionPoint[] = input.periods.map((item) => {
      if (!Number.isSafeInteger(item.period) || item.period <= previous) throw new QuantiFiError("INVALID_PERIOD", "Cohort periods must be positive and strictly increasing.");
      previous = item.period;
      const active = toDecimal(item.activeCustomers);
      if (active.lt(0) || active.gt(size)) throw new QuantiFiError("INVALID_ARGUMENT", "activeCustomers must be between zero and cohortSize.");
      return Object.freeze({ period: item.period, activeCustomers: active, retentionRate: active.div(size) });
    });
    return Object.freeze({ cohortSize: size, points: Object.freeze(points) });
  }

  /**
   * Calculates blended or channel-specific CAC from an explicitly selected cost pool.
   * Formula ID: SAAS.CAC.BLENDED. Source: S25.
   * @param input Acquisition costs allocated to the same period/channel and newly acquired customer count.
   * @returns Currency-rounded acquisition cost per new customer.
   */
  public static customerAcquisitionCost(input: CustomerAcquisitionCostInput): MajikMoney {
    const total = sumValues(input.acquisitionCosts, "acquisitionCosts");
    const acquired = positive(input.newCustomersAcquired, "newCustomersAcquired");
    return decimalToMoney(total.amount.div(acquired), total.currency);
  }

  /**
   * Calculates the steady-state LTV approximation ARPA × gross margin ÷ periodic logo churn.
   * Formula ID: SAAS.LTV.CHURN_RATIO. Source: S25.
   * @param input Monthly ARPA, gross margin fraction, and monthly customer churn fraction.
   * @returns Approximate lifetime gross contribution per customer.
   * @remarks Assumes stable ARPA/margin and constant churn hazard; it is not a discounted cohort model.
   */
  public static simpleLifetimeValue(input: SimpleLifetimeValueInput): MajikMoney {
    const arpa = assertNonNegativeMoney(input.monthlyAverageRevenuePerAccount, "monthlyAverageRevenuePerAccount");
    const margin = boundedRate(input.grossMargin, "grossMargin");
    const churn = positive(input.monthlyCustomerChurnRate, "monthlyCustomerChurnRate");
    if (churn.gt(1)) throw new QuantiFiError("INVALID_ARGUMENT", "monthlyCustomerChurnRate cannot exceed one.");
    return decimalToMoney(arpa.mul(margin).div(churn), input.monthlyAverageRevenuePerAccount.currency.code);
  }

  /**
   * Calculates discounted cohort LTV from per-active-customer contribution, survival, and discount inputs.
   * Formula ID: SAAS.LTV.COHORT_DISCOUNTED. Source: S25.
   * @param input Contribution per active customer, period survival fractions, and a periodic discount rate.
   * @returns Sum of survival-weighted discounted contribution per acquired customer.
   */
  public static discountedCohortLifetimeValue(input: DiscountedCohortLifetimeValueInput): MajikMoney {
    assertArrayLength(input.periods, "cohort contribution periods", MAX_COLLECTION_LENGTH);
    if (input.periods.length === 0) throw new QuantiFiError("EMPTY_COLLECTION", "At least one cohort contribution period is required.");
    const discount = toDecimal(input.discountRatePerPeriod);
    if (discount.lt(0)) throw new QuantiFiError("INVALID_ARGUMENT", "discountRatePerPeriod must be zero or greater.");
    const currency = assertSameCurrency(input.periods.map((period) => period.contributionPerActiveCustomer));
    let previousPeriod = 0;
    let previousSurvival = new QuantiFiDecimal(1);
    let total = new QuantiFiDecimal(0);
    for (const [index, period] of input.periods.entries()) {
      if (!Number.isSafeInteger(period.period) || period.period <= previousPeriod) throw new QuantiFiError("INVALID_PERIOD", "Cohort contribution periods must be positive and strictly increasing.");
      previousPeriod = period.period;
      const survival = boundedRate(period.survivalRate, "periods[" + index + "].survivalRate");
      if (survival.gt(previousSurvival)) throw new QuantiFiError("INVALID_ARGUMENT", "Cohort survival rates must not increase over time.");
      previousSurvival = survival;
      const contribution = assertNonNegativeMoney(period.contributionPerActiveCustomer, "periods[" + index + "].contributionPerActiveCustomer");
      total = total.add(contribution.mul(survival).div(new QuantiFiDecimal(1).add(discount).pow(period.period)));
    }
    return decimalToMoney(total, currency);
  }

  /**
   * Calculates customer acquisition payback using gross contribution per customer per period.
   * Formula ID: SAAS.CAC.PAYBACK. Source: S25.
   * @param input CAC and periodic contribution margin per acquired customer.
   * @returns Number of periods required to recover CAC.
   */
  public static cacPaybackPeriods(input: CacPaybackPeriodsInput): QuantiFiDecimalInstance {
    assertSameCurrency([input.customerAcquisitionCost, input.contributionPerCustomerPerPeriod]);
    const cac = positive(moneyToDecimal(input.customerAcquisitionCost), "customerAcquisitionCost");
    const contribution = positive(moneyToDecimal(input.contributionPerCustomerPerPeriod), "contributionPerCustomerPerPeriod");
    return cac.div(contribution);
  }

  /** Prevents instances; use the class's static formula methods instead. */
  private constructor() {}
}
