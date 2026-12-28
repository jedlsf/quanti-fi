import type { MajikMoney } from "@thezelijah/majik-money";
import type { QuantiFiDecimalInstance } from "../numeric/decimal-context.js";
import { decimalToMoney, moneyToDecimal } from "../numeric/money-adapter.js";
import { toDecimal } from "../numeric/decimal-input.js";
import { QuantiFiError } from "../errors/quanti-fi-error.js";
import { assertMoney, assertSameCurrency } from "../validation/currency.js";
import type {
  AccruedInterestInput,
  DebtServiceCoverageInput,
  LoanToValueInput,
  SimplifiedExpectedCreditLossInput,
} from "./types.js";
import { yearFraction } from "../dates/day-count.js";
import { parseDateOnly } from "../dates/financial-date.js";

/**
 * Calculates simple accrued interest over an explicit date interval.
 * @param input Principal, annual rate, dates, and day-count convention.
 * @returns Currency-rounded simple interest.
 */
export function calculateAccruedInterest(
  input: AccruedInterestInput,
): MajikMoney {
  assertMoney(input.principal);
  const principal = moneyToDecimal(input.principal);
  const rate = toDecimal(input.annualRate);
  if (rate.lt(0))
    throw new QuantiFiError(
      "INVALID_ARGUMENT",
      "annualRate must be zero or greater.",
    );
  const start = parseDateOnly(input.startDate);
  const end = parseDateOnly(input.endDate);
  if (end < start)
    throw new QuantiFiError(
      "INVALID_ARGUMENT",
      "endDate must not precede startDate.",
    );
  const fraction = yearFraction(start, end, input.dayCountConvention);
  return decimalToMoney(
    principal.mul(rate).mul(fraction),
    input.principal.currency.code,
  );
}

/** Calculates loan-to-value from matching currency amounts. */
export function calculateLoanToValue(
  input: LoanToValueInput,
): QuantiFiDecimalInstance {
  assertSameCurrency([input.loanAmount, input.collateralValue]);
  const denominator = moneyToDecimal(input.collateralValue);
  if (!denominator.gt(0))
    throw new QuantiFiError(
      "DIVISION_BY_ZERO",
      "collateralValue must be greater than zero.",
    );
  return moneyToDecimal(input.loanAmount).div(denominator);
}

/** Calculates net operating income divided by debt service. */
export function calculateDebtServiceCoverage(
  input: DebtServiceCoverageInput,
): QuantiFiDecimalInstance {
  assertSameCurrency([input.netOperatingIncome, input.debtService]);
  const denominator = moneyToDecimal(input.debtService);
  if (!denominator.gt(0))
    throw new QuantiFiError(
      "DIVISION_BY_ZERO",
      "debtService must be greater than zero.",
    );
  return moneyToDecimal(input.netOperatingIncome).div(denominator);
}

/**
 * Calculates the simplified PD × LGD × EAD expected-loss approximation.
 * This is not a complete IFRS 9 expected-credit-loss model.
 * @param input Probability of default, loss given default, and exposure at default.
 * @returns Currency-rounded simplified expected loss.
 */
export function calculateSimplifiedExpectedCreditLoss(
  input: SimplifiedExpectedCreditLossInput,
): MajikMoney {
  assertMoney(input.exposureAtDefault);
  const pd = toDecimal(input.probabilityOfDefault);
  const lgd = toDecimal(input.lossGivenDefault);
  if (pd.lt(0) || pd.gt(1) || lgd.lt(0) || lgd.gt(1)) {
    throw new QuantiFiError(
      "INVALID_ARGUMENT",
      "Probability of default and loss given default must be between zero and one.",
    );
  }
  const exposure = moneyToDecimal(input.exposureAtDefault);
  if (exposure.lt(0))
    throw new QuantiFiError(
      "INVALID_ARGUMENT",
      "exposureAtDefault must be zero or greater.",
    );
  return decimalToMoney(
    exposure.mul(pd).mul(lgd),
    input.exposureAtDefault.currency.code,
  );
}
