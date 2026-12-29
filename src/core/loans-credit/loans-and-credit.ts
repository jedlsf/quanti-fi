import type { MajikMoney } from "@thezelijah/majik-money";
import type { QuantiFiDecimalInstance } from "../numeric/decimal-context.js";
import { decimalToMoney, moneyToDecimal } from "../numeric/money-adapter.js";
import { QuantiFiError } from "../errors/quanti-fi-error.js";
import { assertMoney, assertSameCurrency } from "../validation/currency.js";
import { assertPeriod } from "../validation/period.js";
import { parseDateOnly } from "../dates/financial-date.js";
import { createCashFlow } from "../cash-flow/cash-flow.js";
import { CashFlowSeries } from "../cash-flow/cash-flow-series.js";
import { TimeValueOfMoney } from "../time-value/time-value-of-money.js";
import {
  periodicToEffectiveAnnual,
  periodicToNominalAnnual,
} from "../rates/rate-conversion.js";
import {
  calculateAmortizationSchedule,
  calculateLoanPayment,
  calculateRemainingBalance,
  sumLoanAmounts,
} from "./amortization.js";
import {
  calculateAccruedInterest,
  calculateDebtServiceCoverage,
  calculateLoanToValue,
  calculateSimplifiedExpectedCreditLoss,
} from "./credit-metrics.js";
import type {
  AccruedInterestInput,
  AmortizationInput,
  AmortizationRow,
  BalloonPaymentInput,
  DebtServiceCoverageInput,
  EffectiveRateInput,
  LoanPaymentInput,
  LoanToValueInput,
  PayoffAmountInput,
  PhilippineBspEirInput,
  PhilippineBspEirResult,
  SimplifiedExpectedCreditLossInput,
  USRegZClosedEndAprInput,
  USRegZAprResult,
} from "./types.js";

/** Unique converged root required for a scalar disclosed rate calculation. */
function uniqueConvergedRate(
  result: ReturnType<typeof TimeValueOfMoney.irr>,
  label: string,
): QuantiFiDecimalInstance {
  if (
    result.status !== "unique-root" ||
    result.roots.length !== 1 ||
    !result.roots[0].converged
  ) {
    throw new QuantiFiError(
      "INVALID_ARGUMENT",
      label +
        " did not produce one converged rate in the configured search interval.",
      {
        status: result.status,
        candidates: result.roots.length,
      },
    );
  }
  return result.roots[0].rate;
}

/**
 * Loan payment, amortization, rate, payoff, and credit metrics.
 *
 * Rates are decimal fractions. Currency-bearing values use MajikMoney; internal
 * calculations use QuantiFi's isolated Decimal context. APR/EIR methods are
 * explicitly jurisdiction-named and do not imply universal regulatory compliance.
 */
export class LoansAndCredit {
  /**
   * Calculates a level payment for a fully amortizing loan.
   * Formula: PMT = L × i / [1 − (1 + i)^−n], with L/n when i = 0.
   * Formula ID: LC.PAYMENT.LEVEL. Sources: S01, S21.
   * @param input Original principal, effective periodic rate, and payment count.
   * @returns Currency-rounded periodic payment.
   */
  public static payment(input: LoanPaymentInput): MajikMoney {
    return calculateLoanPayment(input);
  }

  /**
   * Builds a currency-rounded amortization schedule using opening-balance interest.
   * The final derived installment is adjusted for rounding so a fully amortizing loan
   * closes at zero. A supplied payment remains contractual and any residual is retained.
   * Formula ID: LC.AMORTIZATION.SCHEDULE. Sources: S21, S30.
   * @param input Loan terms and optional contractual payment.
   * @returns Frozen amortization rows.
   */
  public static amortizationSchedule(
    input: AmortizationInput,
  ): readonly AmortizationRow[] {
    return calculateAmortizationSchedule(input);
  }

  /**
   * Sums the rounded interest components from a non-empty amortization schedule.
   * Formula ID: LC.INTEREST.TOTAL.
   * @param rows Amortization rows produced by this domain or an equivalent validated schedule.
   * @returns Total interest in the schedule currency.
   */
  public static totalInterest(rows: readonly AmortizationRow[]): MajikMoney {
    if (rows.length === 0)
      throw new QuantiFiError(
        "EMPTY_COLLECTION",
        "At least one amortization row is required.",
      );
    return sumLoanAmounts(rows.map((row) => row.interest));
  }

  /**
   * Converts an effective periodic rate to an effective annual rate.
   * Formula: EAR = (1 + i)^m − 1. Formula ID: LC.EAR.PERIODIC. Source: S01.
   * @param input Periodic rate and number of periods per year.
   * @returns Effective annual rate as a decimal fraction.
   */
  public static effectiveAnnualRate(
    input: EffectiveRateInput,
  ): QuantiFiDecimalInstance {
    return periodicToEffectiveAnnual(input.periodicRate, input.periodsPerYear);
  }

  /**
   * Converts an effective periodic rate to a nominal annual rate.
   * Formula: nominal annual rate = i × m. Formula ID: LC.NOMINAL.ANNUAL. Source: S01.
   * @param input Effective periodic rate and number of periods per year.
   * @returns Nominal annual rate as a decimal fraction.
   */
  public static nominalAnnualRate(
    input: EffectiveRateInput,
  ): QuantiFiDecimalInstance {
    return periodicToNominalAnnual(input.periodicRate, input.periodsPerYear);
  }

  /**
   * Calculates simple accrued interest on actual dates with a caller-selected day count.
   * Formula: I = P × annualRate × yearFraction. Formula ID: LC.INTEREST.ACCRUED. Source: S21.
   * @param input Principal, annual rate, accrual dates, and day-count convention.
   * @returns Currency-rounded accrued interest.
   */
  public static accruedInterest(input: AccruedInterestInput): MajikMoney {
    return calculateAccruedInterest(input);
  }

  /**
   * Calculates the balance remaining after a stated number of regular payments.
   * Uses the same row-interest rounding policy as amortizationSchedule.
   * Formula ID: LC.BALANCE.REMAINING. Sources: S01, S21.
   * @param input Principal, periodic rate, contractual payment, and elapsed payment count.
   * @returns Currency-rounded outstanding balance.
   */
  public static remainingBalance(input: BalloonPaymentInput): MajikMoney {
    return calculateRemainingBalance(
      input.principal,
      input.periodicRate,
      input.payment,
      input.paymentsMade,
    );
  }

  /**
   * Returns the contractual balance due as a balloon after the supplied payments.
   * Formula ID: LC.BALLOON.PAYMENT. Sources: S01, S21.
   * @param input Principal, periodic rate, contractual payment, and payments already made.
   * @returns Currency-rounded balloon balance.
   */
  public static balloonPayment(input: BalloonPaymentInput): MajikMoney {
    return this.remainingBalance(input);
  }

  /**
   * Adds outstanding balance, separately accrued interest, and caller-supplied fees.
   * Formula ID: LC.PAYOFF.AMOUNT.
   * @param input Settlement components, all in the same currency.
   * @returns Currency-rounded payoff amount.
   */
  public static payoffAmount(input: PayoffAmountInput): MajikMoney {
    const values = [
      input.remainingBalance,
      ...(input.accruedInterest ? [input.accruedInterest] : []),
      ...(input.fees ? [input.fees] : []),
    ];
    assertSameCurrency(values);
    return sumLoanAmounts(values);
  }

  /**
   * Calculates a regular-payment US closed-end Regulation Z APR under Appendix J.
   * This implementation is limited to equally spaced, consecutive periodic payments;
   * the selected actuarial/US Rule label is preserved. It does not model irregular
   * periods, statutory amount-financed determinations, or every credit-product rule.
   * Formula ID: LC.APR.US.REGZ.CLOSED_END. Source: S03.
   * @param input Amount financed, consecutive positive payments, periods per year, and method.
   * @returns Nominal APR and related periodic/effective annual rates.
   */
  public static usRegZClosedEndApr(
    input: USRegZClosedEndAprInput,
  ): USRegZAprResult {
    assertMoney(input.amountFinanced);
    if (!moneyToDecimal(input.amountFinanced).gt(0)) {
      throw new QuantiFiError(
        "INVALID_ARGUMENT",
        "amountFinanced must be greater than zero.",
      );
    }
    assertPeriod(input.periodsPerYear, { allowZero: false });
    if (input.payments.length === 0)
      throw new QuantiFiError(
        "EMPTY_COLLECTION",
        "At least one payment is required.",
      );
    const amounts = [
      input.amountFinanced,
      ...input.payments.map((payment) => payment.amount),
    ];
    const currency = assertSameCurrency(amounts);
    const ordered = [...input.payments].sort((a, b) => a.period - b.period);
    ordered.forEach((payment, index) => {
      assertPeriod(payment.period, { allowZero: false });
      if (payment.period !== index + 1) {
        throw new QuantiFiError(
          "INVALID_PERIOD",
          "Regular US APR payments must occur in consecutive periods beginning at period one.",
        );
      }
      if (!moneyToDecimal(payment.amount).gt(0)) {
        throw new QuantiFiError(
          "INVALID_ARGUMENT",
          "APR payments must be greater than zero.",
        );
      }
    });
    const flows = [
      createCashFlow({
        amount: decimalToMoney(
          moneyToDecimal(input.amountFinanced).neg(),
          currency,
        ),
        timing: { type: "period", period: 0 },
      }),
      ...ordered.map((payment) =>
        createCashFlow({
          amount: payment.amount,
          timing: { type: "period", period: payment.period },
        }),
      ),
    ];
    const root = uniqueConvergedRate(
      TimeValueOfMoney.irr(CashFlowSeries.create(flows), input.searchOptions),
      "US closed-end APR",
    );
    const nominalApr = root.mul(input.periodsPerYear);
    return Object.freeze({
      method: input.method,
      unitPeriodRate: root,
      nominalApr,
      effectiveAnnualRate: periodicToEffectiveAnnual(
        root,
        input.periodsPerYear,
      ),
      jurisdiction: "US",
    });
  }

  /**
   * Calculates Philippine BSP bank EIR from net proceeds and actual dated loan cash flows.
   * This is a dated cash-flow solver and not a generic statutory APR. The applicable
   * BSP rule, bank/product coverage, finance-charge inclusions, and disclosure still
   * require caller/legal verification.
   * Formula ID: LC.EIR.PH.BSP.BANK. Sources: S29, S30, S31.
   * @param input Net proceeds, origination date, actual payments, and day-count basis.
   * @returns Solved effective annual rate with jurisdiction/method metadata.
   */
  public static philippineBspBankEffectiveInterestRate(
    input: PhilippineBspEirInput,
  ): PhilippineBspEirResult {
    assertMoney(input.netProceeds);
    if (!moneyToDecimal(input.netProceeds).gt(0)) {
      throw new QuantiFiError(
        "INVALID_ARGUMENT",
        "netProceeds must be greater than zero.",
      );
    }
    const origin = parseDateOnly(input.originationDate);
    if (input.payments.length === 0)
      throw new QuantiFiError(
        "EMPTY_COLLECTION",
        "At least one dated loan payment is required.",
      );
    const currency = assertSameCurrency([
      input.netProceeds,
      ...input.payments.map((payment) => payment.amount),
    ]);
    const payments = [...input.payments].sort((a, b) =>
      a.date.localeCompare(b.date),
    );
    for (const payment of payments) {
      const date = parseDateOnly(payment.date);
      if (date <= origin)
        throw new QuantiFiError(
          "INVALID_DATE",
          "Loan payments must be dated after origination.",
          { date: payment.date },
        );
      if (!moneyToDecimal(payment.amount).gt(0))
        throw new QuantiFiError(
          "INVALID_ARGUMENT",
          "Loan payments must be greater than zero.",
        );
    }
    const flows = [
      createCashFlow({
        amount: decimalToMoney(
          moneyToDecimal(input.netProceeds).neg(),
          currency,
        ),
        timing: { type: "date", date: origin },
      }),
      ...payments.map((payment) =>
        createCashFlow({
          amount: payment.amount,
          timing: { type: "date", date: parseDateOnly(payment.date) },
        }),
      ),
    ];
    const datedSeries = CashFlowSeries.create(flows);
    const result = TimeValueOfMoney.xirr(
      datedSeries,
      origin,
      input.dayCountConvention,
      input.searchOptions,
    );
    const rate = uniqueConvergedRate(result, "Philippine BSP bank EIR");
    return Object.freeze({
      effectiveAnnualRate: rate,
      jurisdiction: "PH",
      method: "BSP_BANK_EIR",
    });
  }

  /**
   * Calculates loan amount divided by caller-valued collateral.
   * Formula ID: LC.LTV.
   * @param input Loan amount and collateral value in the same currency.
   * @returns Loan-to-value as a decimal ratio.
   */
  public static loanToValue(input: LoanToValueInput): QuantiFiDecimalInstance {
    return calculateLoanToValue(input);
  }

  /**
   * Calculates net operating income divided by debt service for the same period.
   * Formula ID: LC.DSCR.
   * @param input Net operating income and debt service in the same currency.
   * @returns Debt-service coverage as a decimal ratio.
   */
  public static debtServiceCoverageRatio(
    input: DebtServiceCoverageInput,
  ): QuantiFiDecimalInstance {
    return calculateDebtServiceCoverage(input);
  }

  /**
   * Computes the simplified PD × LGD × EAD loss estimate.
   * This is not a complete IFRS 9 expected-credit-loss calculation. Formula ID: LC.CREDIT.EXPECTED_LOSS.SIMPLIFIED. Source: S08.
   * @param input Probability of default, loss given default, and exposure at default.
   * @returns Currency-rounded simplified expected loss.
   */
  public static simplifiedExpectedCreditLoss(
    input: SimplifiedExpectedCreditLossInput,
  ): MajikMoney {
    return calculateSimplifiedExpectedCreditLoss(input);
  }

  /** Prevents instances; use the class's static formula methods instead. */
  private constructor() {}
}
