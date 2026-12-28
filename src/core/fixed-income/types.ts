import type { MajikMoney } from "@thezelijah/majik-money";
import type { DateOnly, DayCountConvention } from "../types/financial.js";
import type { DecimalInput } from "../numeric/decimal-input.js";
import type { QuantiFiDecimalInstance } from "../numeric/decimal-context.js";

/** One caller-supplied bond cash flow, normally coupon plus any principal repayment. */
export interface BondCashFlow {
  /** Contractual payment date. */
  readonly paymentDate: DateOnly;
  /** Positive holder receipt in the bond currency. */
  readonly amount: MajikMoney;
}

/** Explicit accrual interval for a coupon period. */
export interface CouponPeriod {
  readonly accrualStartDate: DateOnly;
  readonly accrualEndDate: DateOnly;
  readonly paymentDate: DateOnly;
  /** Optional principal repayment made on this payment date. */
  readonly principalRepayment?: MajikMoney;
}

/** Inputs used to generate coupon and principal cash flows from caller-supplied periods. */
export interface GenerateBondCashFlowsInput {
  readonly notional: MajikMoney;
  readonly annualCouponRate: DecimalInput;
  readonly dayCountConvention: DayCountConvention;
  readonly periods: readonly CouponPeriod[];
}

/** Explicit convention inputs shared by bond pricing and risk measures. */
export interface BondValuationConventions {
  readonly settlementDate: DateOnly;
  readonly dayCountConvention: DayCountConvention;
  /** Nominal compounding frequency per year; 1 = annual, 2 = semiannual. */
  readonly compoundingFrequency: number;
}

/** Bond present-value inputs using positive dated holder cash flows. */
export interface BondPriceInput extends BondValuationConventions {
  readonly cashFlows: readonly BondCashFlow[];
  /** Nominal annual yield compounded at compoundingFrequency. */
  readonly yieldRate: DecimalInput;
}

/** Coupon accrual from the previous coupon date to settlement. */
export interface CouponAccrualInput {
  readonly notional: MajikMoney;
  readonly annualCouponRate: DecimalInput;
  readonly accrualStartDate: DateOnly;
  readonly settlementDate: DateOnly;
  readonly dayCountConvention: DayCountConvention;
}

/** Current yield uses a caller-supplied annual coupon cash amount and market price. */
export interface CurrentYieldInput {
  readonly annualCouponPayment: MajikMoney;
  readonly marketPrice: MajikMoney;
}

/** Yield solver controls. Bounds are nominal annual yields using the selected frequency. */
export interface BondYieldSolveOptions {
  readonly lowerYield?: DecimalInput;
  readonly upperYield?: DecimalInput;
  readonly tolerance?: DecimalInput;
  readonly maxIterations?: number;
}

/** Target quote and dated flows for solving a bond's yield. */
export interface BondYieldInput extends BondValuationConventions {
  readonly cashFlows: readonly BondCashFlow[];
  readonly marketPrice: MajikMoney;
  readonly priceBasis: "clean" | "dirty";
  /** Required for a clean quote so it can be converted to dirty settlement value. */
  readonly accruedInterest?: MajikMoney;
  readonly solver?: BondYieldSolveOptions;
}

/** Bond yield result with pricing residual and convergence diagnostics. */
export interface BondYieldResult {
  readonly yield: QuantiFiDecimalInstance;
  readonly modelDirtyPrice: MajikMoney;
  readonly targetDirtyPrice: MajikMoney;
  /** Currency-rounded model dirty price less target dirty price. */
  readonly residual: MajikMoney;
  /** Exact, unrounded model dirty price less target dirty price. */
  readonly residualUnrounded: QuantiFiDecimalInstance;
  readonly converged: boolean;
  readonly iterations: number;
  readonly lowerBound: QuantiFiDecimalInstance;
  readonly upperBound: QuantiFiDecimalInstance;
}

/** One alternate redemption schedule used by yield-to-worst. */
export interface BondRedemptionScenario {
  readonly label: string;
  /** Include all coupons and redemption proceeds through this call/maturity date. */
  readonly cashFlows: readonly BondCashFlow[];
}

/** YTW solves each supplied redemption scenario independently. */
export interface YieldToWorstInput extends Omit<BondYieldInput, "cashFlows"> {
  readonly scenarios: readonly BondRedemptionScenario[];
}

/** One solved yield scenario. */
export interface BondYieldScenarioResult {
  readonly label: string;
  readonly result: BondYieldResult;
}

/** Lowest converged yield among the supplied redemption scenarios. */
export interface YieldToWorstResult {
  readonly selectedLabel: string;
  readonly yieldToWorst: QuantiFiDecimalInstance;
  readonly scenarios: readonly BondYieldScenarioResult[];
}

/** Bond price sensitivity using a single settlement/cash-flow schedule. */
export interface BondRiskInput extends BondValuationConventions {
  readonly cashFlows: readonly BondCashFlow[];
  readonly yieldRate: DecimalInput;
}

/** Price, Macaulay duration, modified duration, and analytical convexity. */
export interface BondRiskResult {
  readonly dirtyPrice: MajikMoney;
  readonly macaulayDurationYears: QuantiFiDecimalInstance;
  readonly modifiedDurationYears: QuantiFiDecimalInstance;
  readonly convexityYearsSquared: QuantiFiDecimalInstance;
  /** First-order DV01 for a one-basis-point increase in nominal annual yield. */
  readonly dv01: MajikMoney;
}

/** One positive-maturity node on a caller-provided discount curve. */
export interface DiscountCurveNode {
  readonly timeYears: DecimalInput;
  readonly discountFactor: DecimalInput;
}

/** Interpolation used between observed curve nodes. */
export type DiscountCurveInterpolation =
  | "linear-zero-rate"
  | "linear-discount-factor"
  | "log-linear-discount-factor";

/** Caller-supplied curve; no market-data bootstrapping is inferred. */
export interface DiscountCurve {
  readonly referenceDate: DateOnly;
  readonly interpolation: DiscountCurveInterpolation;
  readonly nodes: readonly Readonly<{
    timeYears: QuantiFiDecimalInstance;
    discountFactor: QuantiFiDecimalInstance;
  }>[];
}

/** Inputs used to validate and create an immutable discount curve. */
export interface CreateDiscountCurveInput {
  readonly referenceDate: DateOnly;
  readonly interpolation: DiscountCurveInterpolation;
  readonly nodes: readonly DiscountCurveNode[];
}

/** Dated discount-curve query. */
export interface DiscountCurveQuery {
  readonly curve: DiscountCurve;
  readonly date: DateOnly;
  readonly dayCountConvention: DayCountConvention;
}

/** Continuous forward rate over a positive interval on one curve. */
export interface ForwardRateInput {
  readonly curve: DiscountCurve;
  readonly startTimeYears: DecimalInput;
  readonly endTimeYears: DecimalInput;
}

/** Converts a discount factor to an annualized continuously compounded zero rate. */
export interface ZeroRateInput {
  readonly discountFactor: DecimalInput;
  readonly timeYears: DecimalInput;
}

/** Difference between a bond's market price and par, with explicit sign convention. */
export interface BondDiscountPremiumInput {
  readonly marketPrice: MajikMoney;
  readonly parValue: MajikMoney;
}

/** Signed discount/premium relative to par; positive is premium, negative is discount. */
export interface BondDiscountPremiumResult {
  readonly amount: MajikMoney;
  readonly percentageOfPar: QuantiFiDecimalInstance;
}
