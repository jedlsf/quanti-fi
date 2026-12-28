import type { MajikMoney } from "@thezelijah/majik-money";
import type { DecimalInput } from "../numeric/decimal-input.js";

/** Named recurring-revenue amount basis; amounts are pre-normalized by the caller. */
export type SaaSRevenueBasis = "net-of-recurring-discounts" | "pre-discount-recurring";

/** One active recurring contract line to normalize into monthly recurring revenue. */
export interface SaaSRecurringItemInput {
  readonly recurringAmount: MajikMoney;
  /** Billing interval expressed in months; e.g. 1 monthly, 3 quarterly, 12 annually. */
  readonly billingIntervalMonths: DecimalInput;
}

/** Inputs for monthly recurring revenue normalization. */
export interface MonthlyRecurringRevenueInput {
  readonly items: readonly SaaSRecurringItemInput[];
  /** Declares whether supplied amounts are net of recurring discounts or pre-discount. */
  readonly basis: SaaSRevenueBasis;
}

/** Normalized monthly recurring revenue with its declared amount basis. */
export interface MonthlyRecurringRevenueResult {
  readonly mrr: MajikMoney;
  readonly basis: SaaSRevenueBasis;
  readonly itemCount: number;
}

/** Inputs for annualized run-rate ARR. */
export interface ArrFromMrrInput {
  readonly mrr: MajikMoney;
}

/** Inputs for annual recurring contract value, distinct from annualized MRR. */
export interface AnnualRecurringContractValueInput {
  readonly annualContractAmounts: readonly MajikMoney[];
}

/** Inputs for one period's MRR movement bridge. All movement values are non-negative. */
export interface MrrBridgeInput {
  readonly startingMrr: MajikMoney;
  readonly newMrr: MajikMoney;
  readonly expansionMrr: MajikMoney;
  readonly reactivationMrr: MajikMoney;
  readonly contractionMrr: MajikMoney;
  readonly churnedMrr: MajikMoney;
}

/** Reconciled starting-to-ending monthly recurring revenue bridge. */
export interface MrrBridgeResult extends MrrBridgeInput {
  readonly endingMrr: MajikMoney;
}

/** One forecast period's MRR movement. */
export interface SubscriptionRevenueForecastPeriodInput {
  readonly period: number;
  readonly newMrr: MajikMoney;
  readonly expansionMrr: MajikMoney;
  readonly reactivationMrr: MajikMoney;
  readonly contractionMrr: MajikMoney;
  readonly churnedMrr: MajikMoney;
}

/** Inputs for a sequential MRR forecast from an opening balance. */
export interface SubscriptionRevenueForecastInput {
  readonly startingMrr: MajikMoney;
  readonly periods: readonly SubscriptionRevenueForecastPeriodInput[];
}

/** One sequential MRR forecast point. */
export interface SubscriptionRevenueForecastPoint {
  readonly period: number;
  readonly startingMrr: MajikMoney;
  readonly endingMrr: MajikMoney;
  readonly netMrrMovement: MajikMoney;
}

/** Reconciled MRR forecast, period by period. */
export interface SubscriptionRevenueForecastResult {
  readonly points: readonly SubscriptionRevenueForecastPoint[];
  readonly endingMrr: MajikMoney;
}

/** Inputs for average revenue per active account. */
export interface AverageRevenuePerAccountInput {
  readonly mrr: MajikMoney;
  readonly activeAccounts: DecimalInput;
}

/** Inputs for average revenue per active user. */
export interface AverageRevenuePerUserInput {
  readonly mrr: MajikMoney;
  readonly activeUsers: DecimalInput;
}

/** Inputs for customer/logo churn during one explicitly selected measurement period. */
export interface CustomerChurnInput {
  readonly openingCustomers: DecimalInput;
  readonly lostCustomers: DecimalInput;
}

/** Inputs for gross MRR churn rate and gross revenue retention. */
export interface GrossRevenueRetentionInput {
  readonly openingCohortMrr: MajikMoney;
  readonly contractionMrr: MajikMoney;
  readonly churnedMrr: MajikMoney;
}

/** Inputs for net revenue retention including expansion and reactivation of the opening cohort. */
export interface NetRevenueRetentionInput extends GrossRevenueRetentionInput {
  readonly expansionMrr: MajikMoney;
  readonly reactivationMrr: MajikMoney;
}

/** One observation of a customer cohort in a stated period. */
export interface CohortRetentionPeriodInput {
  readonly period: number;
  readonly activeCustomers: DecimalInput;
}

/** Inputs for customer retention from a fixed opening cohort. */
export interface CohortRetentionInput {
  readonly cohortSize: DecimalInput;
  readonly periods: readonly CohortRetentionPeriodInput[];
}

/** Retention result for one cohort period. */
export interface CohortRetentionPoint {
  readonly period: number;
  readonly activeCustomers: import("../numeric/decimal-context.js").QuantiFiDecimalInstance;
  readonly retentionRate: import("../numeric/decimal-context.js").QuantiFiDecimalInstance;
}

/** Customer retention series for one fixed cohort. */
export interface CohortRetentionResult {
  readonly cohortSize: import("../numeric/decimal-context.js").QuantiFiDecimalInstance;
  readonly points: readonly CohortRetentionPoint[];
}

/** Inputs for blended or channel-specific customer acquisition cost. */
export interface CustomerAcquisitionCostInput {
  readonly acquisitionCosts: readonly MajikMoney[];
  readonly newCustomersAcquired: DecimalInput;
}

/** Inputs for the steady-state churn-ratio lifetime value approximation. */
export interface SimpleLifetimeValueInput {
  readonly monthlyAverageRevenuePerAccount: MajikMoney;
  readonly grossMargin: DecimalInput;
  readonly monthlyCustomerChurnRate: DecimalInput;
}

/** One discounted contribution observation for an acquired cohort. */
export interface DiscountedCohortContributionInput {
  readonly period: number;
  /** Gross contribution per active customer in this period, before survival weighting. */
  readonly contributionPerActiveCustomer: MajikMoney;
  /** Fraction of the initial cohort expected to remain active in this period. */
  readonly survivalRate: DecimalInput;
}

/** Inputs for discounted cohort lifetime value. */
export interface DiscountedCohortLifetimeValueInput {
  readonly periods: readonly DiscountedCohortContributionInput[];
  /** Discount rate per period as a decimal fraction, e.g. 0.01 for 1% per month. */
  readonly discountRatePerPeriod: DecimalInput;
}

/** Inputs for CAC payback in periods using gross contribution per customer. */
export interface CacPaybackPeriodsInput {
  readonly customerAcquisitionCost: MajikMoney;
  readonly contributionPerCustomerPerPeriod: MajikMoney;
}
