import {
  Accounting,
  CostAccounting,
  LoansAndCredit,
  StartupFinance,
} from "@thezelijah/quanti-fi";
import { MajikMoney } from "@thezelijah/majik-money";

const money = (amount) => MajikMoney.fromMajor(amount, "PHP");

const costOfGoodsSold = CostAccounting.costOfGoodsSold({
  openingInventory: money("10000"),
  purchases: money("50000"),
  purchaseReturns: money("2000"),
  freightIn: money("1000"),
  closingInventory: money("9000"),
});

const incomeStatement = Accounting.incomeStatement({
  revenue: money("120000"),
  costOfGoodsSold,
  operatingExpenses: money("40000"),
  otherIncome: money("500"),
  otherExpenses: money("250"),
  interestExpense: money("1000"),
  incomeTaxExpense: money("5000"),
});

const balanceSheet = Accounting.balanceSheet({
  assets: [money("180000"), money("45000")],
  liabilities: [money("90000")],
  equity: [money("135000")],
});

const cashFlowStatement = Accounting.cashFlowStatement({
  openingCash: money("20000"),
  operatingCashFlows: [money("15000"), money("-5000")],
  investingCashFlows: [money("-2000")],
  financingCashFlows: [money("5000")],
});

const loanSchedule = LoansAndCredit.amortizationSchedule({
  principal: money("120000"),
  periodicRate: "0.01",
  numberOfPayments: 12,
});

const runway = StartupFinance.timeVaryingRunway({
  startingCash: money("100000"),
  minimumCashReserve: money("20000"),
  periods: Array.from({ length: 9 }, (_, index) => ({
    period: index + 1,
    cashInflows: [money("10000")],
    cashOutflows: [money("20000")],
  })),
});

console.log("Finance/accounting consumer example", {
  costOfGoodsSold: costOfGoodsSold.toMajorDecimal().toString(),
  netIncome: incomeStatement.netIncome.toMajorDecimal().toString(),
  balanceSheetBalanced: balanceSheet.balanced,
  closingCash: cashFlowStatement.closingCash.toMajorDecimal().toString(),
  loanPayments: loanSchedule.length,
  totalLoanInterest: LoansAndCredit.totalInterest(loanSchedule).toMajorDecimal().toString(),
  runwayPeriods: runway.runwayPeriods,
  firstReserveBreachPeriod: runway.firstReserveBreachPeriod,
  additionalFundingRequired: runway.forecast.requiredFunding.toMajorDecimal().toString(),
});
