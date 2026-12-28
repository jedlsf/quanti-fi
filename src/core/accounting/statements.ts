import type { MajikMoney } from "@thezelijah/majik-money";
import {
  QuantiFiDecimal,
  type QuantiFiDecimalInstance,
} from "../numeric/decimal-context.js";
import { decimalToMoney, moneyToDecimal } from "../numeric/money-adapter.js";
import { toDecimal } from "../numeric/decimal-input.js";
import { QuantiFiError } from "../errors/quanti-fi-error.js";
import { assertMoney, assertSameCurrency } from "../validation/currency.js";
import { assertPeriod } from "../validation/period.js";
import { assertPositive } from "../validation/numeric.js";
import type {
  AmortizedCostRollForwardInput,
  AmortizedCostRollForwardResult,
  BalanceSheetInput,
  BalanceSheetResult,
  CashFlowStatementInput,
  CashFlowStatementResult,
  IncomeStatementInput,
  IncomeStatementResult,
  IndirectOperatingCashFlowInput,
  OperatingWorkingCapitalInput,
  PeriodRecognitionInput,
  QuickRatioInput,
  RevenueAccrualInput,
  ExpenseAccrualInput,
  WorkingCapitalInput,
} from "./types.js";

function sum(values: readonly MajikMoney[]): {
  currency: string;
  amount: QuantiFiDecimalInstance;
} {
  if (values.length === 0)
    throw new QuantiFiError(
      "EMPTY_COLLECTION",
      "At least one monetary component is required.",
    );
  const currency = assertSameCurrency(values);
  const amount = values.reduce(
    (total, value) => total.add(moneyToDecimal(value)),
    new QuantiFiDecimal(0),
  );
  return { currency, amount };
}

function subtractMoney(left: MajikMoney, right: MajikMoney): MajikMoney {
  assertSameCurrency([left, right]);
  return decimalToMoney(
    moneyToDecimal(left).minus(moneyToDecimal(right)),
    left.currency.code,
  );
}

function ratio(
  numerator: MajikMoney,
  denominator: MajikMoney,
  field: string,
): QuantiFiDecimalInstance {
  assertSameCurrency([numerator, denominator]);
  const divisor = moneyToDecimal(denominator);
  if (divisor.isZero())
    throw new QuantiFiError("DIVISION_BY_ZERO", field + " must not be zero.");
  if (divisor.lt(0))
    throw new QuantiFiError(
      "INVALID_ARGUMENT",
      field + " must be greater than zero.",
    );
  return moneyToDecimal(numerator).div(divisor);
}

/** Calculates a net working-capital total. */
export function calculateWorkingCapital(
  input: WorkingCapitalInput,
): MajikMoney {
  return subtractMoney(input.currentAssets, input.currentLiabilities);
}

/** Calculates operating working capital after explicitly supplied cash/debt exclusions. */
export function calculateOperatingWorkingCapital(
  input: OperatingWorkingCapitalInput,
): MajikMoney {
  const values = [
    input.currentAssets,
    input.currentLiabilities,
    input.cashAndCashEquivalents,
    input.interestBearingCurrentDebt,
  ];
  const currency = assertSameCurrency(values);
  const operatingAssets = moneyToDecimal(input.currentAssets).minus(
    moneyToDecimal(input.cashAndCashEquivalents),
  );
  const operatingLiabilities = moneyToDecimal(input.currentLiabilities).minus(
    moneyToDecimal(input.interestBearingCurrentDebt),
  );
  return decimalToMoney(operatingAssets.minus(operatingLiabilities), currency);
}

/** Calculates a current ratio. */
export function calculateCurrentRatio(
  currentAssets: MajikMoney,
  currentLiabilities: MajikMoney,
): QuantiFiDecimalInstance {
  return ratio(currentAssets, currentLiabilities, "currentLiabilities");
}

/** Calculates the quick ratio using the selected numerator component policy. */
export function calculateQuickRatio(
  input: QuickRatioInput,
): QuantiFiDecimalInstance {
  const denominator = input.currentLiabilities;
  let numerator: MajikMoney;
  if (input.components.kind === "cash-receivables") {
    const values = [
      input.components.cash,
      input.components.marketableSecurities,
      input.components.receivables,
    ];
    const summed = sum(values);
    assertSameCurrency([denominator, ...values]);
    numerator = decimalToMoney(summed.amount, summed.currency);
  } else {
    const values = [
      input.components.currentAssets,
      input.components.inventory,
      input.components.prepaidExpenses,
    ];
    assertSameCurrency([denominator, ...values]);
    const amount = moneyToDecimal(input.components.currentAssets)
      .minus(moneyToDecimal(input.components.inventory))
      .minus(moneyToDecimal(input.components.prepaidExpenses));
    numerator = decimalToMoney(amount, denominator.currency.code);
  }
  return ratio(numerator, denominator, "currentLiabilities");
}

/** Calculates accrual arithmetic without determining accounting recognition policy. */
export function calculateExpenseAccrual(
  input: ExpenseAccrualInput,
): MajikMoney {
  const result = subtractMoney(input.expenseIncurred, input.amountPaid);
  if (moneyToDecimal(result).lt(0))
    throw new QuantiFiError(
      "INVALID_ARGUMENT",
      "amountPaid must not exceed expenseIncurred for an expense accrual.",
    );
  return result;
}

/** Calculates earned revenue not yet collected. */
export function calculateRevenueAccrual(
  input: RevenueAccrualInput,
): MajikMoney {
  const result = subtractMoney(input.revenueEarned, input.cashReceived);
  if (moneyToDecimal(result).lt(0))
    throw new QuantiFiError(
      "INVALID_ARGUMENT",
      "cashReceived must not exceed revenueEarned for a revenue accrual.",
    );
  return result;
}

/** Calculates a straight-line recognition slice for a prepayment or deferred amount. */
export function calculatePeriodRecognition(
  input: PeriodRecognitionInput,
): MajikMoney {
  assertMoney(input.amount);
  const periods = assertPeriod(input.totalPeriods, { allowZero: false });
  const recognized = assertPeriod(input.periodsRecognized);
  if (recognized > periods)
    throw new QuantiFiError(
      "INVALID_PERIOD",
      "periodsRecognized must not exceed totalPeriods.",
    );
  const amount = moneyToDecimal(input.amount);
  if (amount.lt(0))
    throw new QuantiFiError(
      "INVALID_ARGUMENT",
      "amount must be zero or greater.",
    );
  return decimalToMoney(
    amount.mul(recognized).div(periods),
    input.amount.currency.code,
  );
}

/** Calculates a simplified income statement from caller-classified totals. */
export function calculateIncomeStatement(
  input: IncomeStatementInput,
): IncomeStatementResult {
  const values = [
    input.revenue,
    input.costOfGoodsSold,
    input.operatingExpenses,
    input.otherIncome,
    input.otherExpenses,
    input.interestExpense,
    input.incomeTaxExpense,
  ];
  const currency = assertSameCurrency(values);
  const revenue = moneyToDecimal(input.revenue);
  const cogs = moneyToDecimal(input.costOfGoodsSold);
  const gross = revenue.minus(cogs);
  const operating = gross.minus(moneyToDecimal(input.operatingExpenses));
  const beforeTax = operating
    .add(moneyToDecimal(input.otherIncome))
    .minus(moneyToDecimal(input.otherExpenses))
    .minus(moneyToDecimal(input.interestExpense));
  const net = beforeTax.minus(moneyToDecimal(input.incomeTaxExpense));
  return Object.freeze({
    revenue: decimalToMoney(revenue, currency),
    costOfGoodsSold: decimalToMoney(cogs, currency),
    grossProfit: decimalToMoney(gross, currency),
    operatingExpenses: input.operatingExpenses,
    operatingIncome: decimalToMoney(operating, currency),
    otherIncome: input.otherIncome,
    otherExpenses: input.otherExpenses,
    interestExpense: input.interestExpense,
    incomeBeforeTax: decimalToMoney(beforeTax, currency),
    incomeTaxExpense: input.incomeTaxExpense,
    netIncome: decimalToMoney(net, currency),
  });
}

/** Reconciles assets against liabilities and equity. */
export function calculateBalanceSheet(
  input: BalanceSheetInput,
): BalanceSheetResult {
  const assets = sum(input.assets);
  const liabilities = sum(input.liabilities);
  const equity = sum(input.equity);
  const currency = assertSameCurrency([
    ...input.assets,
    ...input.liabilities,
    ...input.equity,
  ]);
  const difference = liabilities.amount.add(equity.amount).minus(assets.amount);
  const roundedDifference = decimalToMoney(difference, currency);
  return Object.freeze({
    totalAssets: decimalToMoney(assets.amount, currency),
    totalLiabilities: decimalToMoney(liabilities.amount, currency),
    totalEquity: decimalToMoney(equity.amount, currency),
    difference: roundedDifference,
    balanced: moneyToDecimal(roundedDifference).isZero(),
  });
}

/** Calculates an indirect-method operating cash flow arithmetic bridge. */
export function calculateIndirectOperatingCashFlow(
  input: IndirectOperatingCashFlowInput,
): MajikMoney {
  const components = [
    input.netIncome,
    ...input.nonCashExpenses,
    input.changeInOperatingAssets,
    input.changeInOperatingLiabilities,
    input.nonOperatingGains,
    input.nonOperatingLosses,
  ];
  const currency = assertSameCurrency(components);
  const nonCash = input.nonCashExpenses.reduce(
    (total, item) => total.add(moneyToDecimal(item)),
    new QuantiFiDecimal(0),
  );
  const total = moneyToDecimal(input.netIncome)
    .add(nonCash)
    .minus(moneyToDecimal(input.changeInOperatingAssets))
    .add(moneyToDecimal(input.changeInOperatingLiabilities))
    .minus(moneyToDecimal(input.nonOperatingGains))
    .add(moneyToDecimal(input.nonOperatingLosses));
  return decimalToMoney(total, currency);
}

/** Calculates typed cash-flow statement totals from caller-classified amounts. */
export function calculateCashFlowStatement(
  input: CashFlowStatementInput,
): CashFlowStatementResult {
  const all = [
    input.openingCash,
    ...input.operatingCashFlows,
    ...input.investingCashFlows,
    ...input.financingCashFlows,
  ];
  const currency = assertSameCurrency(all);
  const operating = input.operatingCashFlows.reduce(
    (total, item) => total.add(moneyToDecimal(item)),
    new QuantiFiDecimal(0),
  );
  const investing = input.investingCashFlows.reduce(
    (total, item) => total.add(moneyToDecimal(item)),
    new QuantiFiDecimal(0),
  );
  const financing = input.financingCashFlows.reduce(
    (total, item) => total.add(moneyToDecimal(item)),
    new QuantiFiDecimal(0),
  );
  const netChange = operating.add(investing).add(financing);
  return Object.freeze({
    operatingCashFlow: decimalToMoney(operating, currency),
    investingCashFlow: decimalToMoney(investing, currency),
    financingCashFlow: decimalToMoney(financing, currency),
    netChangeInCash: decimalToMoney(netChange, currency),
    openingCash: input.openingCash,
    closingCash: decimalToMoney(
      moneyToDecimal(input.openingCash).add(netChange),
      currency,
    ),
  });
}

/** Calculates basic earnings per share from caller-supplied attributable profit and share count. */
export function calculateBasicEarningsPerShare(
  profitAttributableToOrdinaryHolders: MajikMoney,
  weightedAverageOrdinaryShares: Parameters<typeof toDecimal>[0],
): MajikMoney {
  assertMoney(profitAttributableToOrdinaryHolders);
  const shares = assertPositive(
    weightedAverageOrdinaryShares,
    "weightedAverageOrdinaryShares",
  );
  return decimalToMoney(
    moneyToDecimal(profitAttributableToOrdinaryHolders).div(shares),
    profitAttributableToOrdinaryHolders.currency.code,
  );
}

/** Calculates the simplified effective-interest amortized-cost movement. */
export function calculateAmortizedCostRollForward(
  input: AmortizedCostRollForwardInput,
): AmortizedCostRollForwardResult {
  const currency = assertSameCurrency([
    input.openingAmortizedCost,
    input.cashReceived,
  ]);
  const opening = moneyToDecimal(input.openingAmortizedCost);
  const cashReceived = moneyToDecimal(input.cashReceived);
  if (opening.lt(0) || cashReceived.lt(0))
    throw new QuantiFiError(
      "INVALID_ARGUMENT",
      "Opening amortized cost and cash received must be zero or greater.",
    );
  const rate = toDecimal(input.effectiveInterestRatePerPeriod);
  if (rate.lt(0))
    throw new QuantiFiError(
      "INVALID_ARGUMENT",
      "effectiveInterestRatePerPeriod must be zero or greater.",
    );
  const interest = decimalToMoney(opening.mul(rate), currency);
  const closing = opening.add(moneyToDecimal(interest)).minus(cashReceived);
  if (closing.lt(0))
    throw new QuantiFiError(
      "INVALID_ARGUMENT",
      "cashReceived must not exceed opening amortized cost plus interest income.",
    );
  return Object.freeze({
    openingAmortizedCost: input.openingAmortizedCost,
    interestIncome: interest,
    cashReceived: input.cashReceived,
    closingAmortizedCost: decimalToMoney(closing, currency),
  });
}


/** IAS 2 lower-of-cost-and-net-realisable-value arithmetic; inventory policy remains caller-owned. */
export function calculateLowerOfCostAndNetRealizableValue(input: import("./types.js").LowerOfCostAndNetRealizableValueInput): import("./types.js").LowerOfCostAndNetRealizableValueResult {
  assertSameCurrency([input.inventoryCost, input.netRealizableValue]);
  const cost = moneyToDecimal(input.inventoryCost), nrv = moneyToDecimal(input.netRealizableValue);
  if (cost.lt(0) || nrv.lt(0)) throw new QuantiFiError("INVALID_ARGUMENT", "Inventory cost and net realisable value must be non-negative.");
  const carrying = cost.lte(nrv) ? cost : nrv;
  return Object.freeze({ inventoryCarryingAmount: decimalToMoney(carrying, input.inventoryCost.currency.code), writeDown: decimalToMoney(cost.minus(carrying), input.inventoryCost.currency.code) });
}

/** IAS 36 recoverable amount and impairment loss for a consistently scoped asset/CGU. */
export function calculateImpairmentAssessment(input: import("./types.js").ImpairmentAssessmentInput): import("./types.js").ImpairmentAssessmentResult {
  const values = [input.carryingAmount, input.fairValueLessCostsOfDisposal, input.valueInUse], currency = assertSameCurrency(values), amounts = values.map(moneyToDecimal);
  if (amounts.some((amount) => amount.lt(0))) throw new QuantiFiError("INVALID_ARGUMENT", "Impairment measurement amounts must be non-negative.");
  const recoverable = amounts[1].gte(amounts[2]) ? amounts[1] : amounts[2];
  const loss = amounts[0].gt(recoverable) ? amounts[0].minus(recoverable) : new QuantiFiDecimal(0);
  return Object.freeze({ recoverableAmount: decimalToMoney(recoverable, currency), impairmentLoss: decimalToMoney(loss, currency), carryingAmountAfterImpairment: decimalToMoney(amounts[0].minus(loss), currency) });
}

/** IAS 36 reversal capped at the no-prior-impairment carrying amount; goodwill impairment is not reversed. */
export function calculateImpairmentReversal(input: import("./types.js").ImpairmentReversalInput): import("./types.js").ImpairmentReversalResult {
  const values = [input.currentCarryingAmount, input.recoverableAmount, input.carryingAmountWithoutPriorImpairment], currency = assertSameCurrency(values), amounts = values.map(moneyToDecimal);
  if (amounts.some((amount) => amount.lt(0))) throw new QuantiFiError("INVALID_ARGUMENT", "Impairment reversal amounts must be non-negative.");
  if (input.assetKind !== "goodwill" && input.assetKind !== "other") throw new QuantiFiError("INVALID_ARGUMENT", "assetKind must be 'goodwill' or 'other'.");
  const [current, recoverable, cap] = amounts;
  if (current.gt(cap)) throw new QuantiFiError("INVALID_ARGUMENT", "currentCarryingAmount cannot exceed the no-impairment carrying-value cap.");
  const capped = recoverable.lte(cap) ? recoverable : cap;
  const reversal = input.assetKind === "goodwill" || capped.lte(current) ? new QuantiFiDecimal(0) : capped.minus(current);
  return Object.freeze({ reversalAmount: decimalToMoney(reversal, currency), carryingAmountAfterReversal: decimalToMoney(current.plus(reversal), currency) });
}

/** Measures separate IAS 12 deferred tax balances for differences already assessed as recognizable by the caller. */
export function calculateDeferredTaxBalances(input: import("./types.js").DeferredTaxBalancesInput): import("./types.js").DeferredTaxBalancesResult {
  assertSameCurrency([input.taxableTemporaryDifference, input.recognizedDeductibleTemporaryDifference]);
  const taxable = moneyToDecimal(input.taxableTemporaryDifference), deductible = moneyToDecimal(input.recognizedDeductibleTemporaryDifference), rate = toDecimal(input.expectedApplicableTaxRate);
  if (taxable.lt(0) || deductible.lt(0)) throw new QuantiFiError("INVALID_ARGUMENT", "Temporary differences must be non-negative.");
  if (rate.lt(0) || rate.gt(1)) throw new QuantiFiError("INVALID_ARGUMENT", "expectedApplicableTaxRate must be between zero and one.");
  const currency = input.taxableTemporaryDifference.currency.code;
  return Object.freeze({ deferredTaxAsset: decimalToMoney(deductible.mul(rate), currency), deferredTaxLiability: decimalToMoney(taxable.mul(rate), currency), expectedApplicableTaxRate: rate });
}
