import type { MajikMoney } from "@thezelijah/majik-money";
import type { DecimalInput } from "../numeric/decimal-input.js";
import type { DayCountConvention } from "../types/financial.js";
import type { IrrOptions } from "../time-value/time-value-types.js";

/** Inputs for a fully amortizing, level-payment loan. */
export interface LoanPaymentInput {
  /** Original principal advanced to the borrower. */
  readonly principal: MajikMoney;
  /** Effective interest rate for each payment period, expressed as a decimal fraction. */
  readonly periodicRate: DecimalInput;
  /** Number of level payment periods; must be a positive safe integer. */
  readonly numberOfPayments: number;
}

/** Inputs for a periodic loan amortization schedule. */
export interface AmortizationInput extends LoanPaymentInput {
  /** Optional contractual level payment. When omitted, QuantiFi derives the fully amortizing payment. */
  readonly payment?: MajikMoney;
}

/** One immutable row in a loan amortization schedule. */
export interface AmortizationRow {
  /** One-based payment period. */
  readonly period: number;
  /** Balance immediately before the period's interest accrues. */
  readonly openingBalance: MajikMoney;
  /** Amount paid in the period, including interest and principal. */
  readonly payment: MajikMoney;
  /** Period interest, rounded at the currency boundary. */
  readonly interest: MajikMoney;
  /** Principal repaid in the period. */
  readonly principal: MajikMoney;
  /** Balance immediately after the payment. */
  readonly closingBalance: MajikMoney;
}

/** Inputs for converting an effective periodic rate to an effective annual rate. */
export interface EffectiveRateInput {
  /** Effective rate per payment period as a decimal fraction. */
  readonly periodicRate: DecimalInput;
  /** Number of payment periods in one year. */
  readonly periodsPerYear: number;
}

/** Inputs for computing the balance due at a future balloon or payoff date. */
export interface BalloonPaymentInput {
  /** Original loan principal. */
  readonly principal: MajikMoney;
  /** Effective interest rate per payment period. */
  readonly periodicRate: DecimalInput;
  /** Contractual payment made at the end of each elapsed period. */
  readonly payment: MajikMoney;
  /** Number of payments already made; zero returns the original principal. */
  readonly paymentsMade: number;
}

/** Inputs for summing the amounts required to settle a loan. */
export interface PayoffAmountInput {
  /** Outstanding principal balance at the payoff date. */
  readonly remainingBalance: MajikMoney;
  /** Interest accrued but not included in the outstanding balance. */
  readonly accruedInterest?: MajikMoney;
  /** Explicit caller-supplied fees payable at settlement. */
  readonly fees?: MajikMoney;
}

/** Inputs for interest accrued over an explicit date interval. */
export interface AccruedInterestInput {
  /** Principal on which interest accrues. */
  readonly principal: MajikMoney;
  /** Annual rate as a decimal fraction. */
  readonly annualRate: DecimalInput;
  /** Inclusive accrual start date in YYYY-MM-DD form. */
  readonly startDate: string;
  /** Accrual end date in YYYY-MM-DD form. */
  readonly endDate: string;
  /** Explicit year-fraction basis. */
  readonly dayCountConvention: DayCountConvention;
}

/** A positive scheduled payment at a one-based regular period. */
export interface PeriodLoanPayment {
  /** One-based period in which payment is due. */
  readonly period: number;
  /** Positive payment amount. All payments must share a currency. */
  readonly amount: MajikMoney;
}

/** Selects the named US closed-end APR method. */
export type USRegZAprMethod = "actuarial" | "us-rule";

/** Inputs for the regular-period US closed-end Regulation Z APR calculation. */
export interface USRegZClosedEndAprInput {
  /** Amount financed, after the finance-charge treatment has been determined by the caller. */
  readonly amountFinanced: MajikMoney;
  /** Positive payments at every consecutive period from one through the final period. */
  readonly payments: readonly PeriodLoanPayment[];
  /** Number of contractual payment periods in one year. */
  readonly periodsPerYear: number;
  /** Named Appendix J method. For regular equal intervals, the two methods produce the same unit-period rate. */
  readonly method: USRegZAprMethod;
  /** Optional bounded root search controls. */
  readonly searchOptions?: IrrOptions;
}

/** Result from a named US closed-end APR calculation. */
export interface USRegZAprResult {
  /** Explicitly selected Appendix J method name. */
  readonly method: USRegZAprMethod;
  /** Periodic unit rate solved from the regular transaction cash flows. */
  readonly unitPeriodRate: import("../numeric/decimal-context.js").QuantiFiDecimalInstance;
  /** Nominal annual APR: unit-period rate multiplied by periods per year. */
  readonly nominalApr: import("../numeric/decimal-context.js").QuantiFiDecimalInstance;
  /** Equivalent effective annual rate; distinct from the disclosed nominal APR. */
  readonly effectiveAnnualRate: import("../numeric/decimal-context.js").QuantiFiDecimalInstance;
  /** Jurisdiction represented by this method. */
  readonly jurisdiction: "US";
}

/** A positive dated loan payment. */
export interface DatedLoanPayment {
  /** Contractual payment date in YYYY-MM-DD form. */
  readonly date: string;
  /** Positive payment amount. */
  readonly amount: MajikMoney;
}

/** Inputs for a Philippine BSP bank effective-interest-rate calculation. */
export interface PhilippineBspEirInput {
  /** Net amount advanced to the borrower after included fees/charges. */
  readonly netProceeds: MajikMoney;
  /** Date on which net proceeds are advanced. */
  readonly originationDate: string;
  /** Actual dated contractual payments, including included finance charges. */
  readonly payments: readonly DatedLoanPayment[];
  /** Explicit day-count convention used to annualize elapsed time. */
  readonly dayCountConvention: DayCountConvention;
  /** Optional bounded root search controls. */
  readonly searchOptions?: IrrOptions;
}

/** Result from the explicitly scoped Philippine BSP bank EIR cash-flow calculation. */
export interface PhilippineBspEirResult {
  /** Solved effective annual rate from net proceeds and dated cash flows. */
  readonly effectiveAnnualRate: import("../numeric/decimal-context.js").QuantiFiDecimalInstance;
  /** Jurisdiction represented by this method. */
  readonly jurisdiction: "PH";
  /** Identifies this as the BSP bank effective-interest-rate convention. */
  readonly method: "BSP_BANK_EIR";
}

/** Inputs for loan-to-value. */
export interface LoanToValueInput {
  /** Loan balance or amount advanced. */
  readonly loanAmount: MajikMoney;
  /** Caller-valued collateral amount. */
  readonly collateralValue: MajikMoney;
}

/** Inputs for a debt-service coverage ratio. */
export interface DebtServiceCoverageInput {
  /** Net operating income for the selected measurement period. */
  readonly netOperatingIncome: MajikMoney;
  /** Debt principal and interest service for the same period. */
  readonly debtService: MajikMoney;
}

/** Inputs for the simplified PD × LGD × EAD expected-loss approximation. */
export interface SimplifiedExpectedCreditLossInput {
  /** Probability of default as a decimal fraction from zero through one. */
  readonly probabilityOfDefault: DecimalInput;
  /** Loss given default as a decimal fraction from zero through one. */
  readonly lossGivenDefault: DecimalInput;
  /** Exposure at default. */
  readonly exposureAtDefault: MajikMoney;
}
