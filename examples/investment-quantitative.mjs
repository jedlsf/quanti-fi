import {
  FixedIncome,
  PortfolioManagement,
  RiskManagement,
  Valuation,
} from "@thezelijah/quanti-fi";
import { MajikMoney } from "@thezelijah/majik-money";

const money = (amount) => MajikMoney.fromMajor(amount, "PHP");

const dcf = Valuation.discountedCashFlowToFirm({
  forecastCashFlows: [
    money("150000"),
    money("180000"),
    money("210000"),
  ],
  terminalValue: money("2500000"),
  waccPerPeriod: "0.10",
});

const bondCashFlows = FixedIncome.generateBondCashFlows({
  notional: money("10000"),
  annualCouponRate: "0.05",
  dayCountConvention: "ACT/365F",
  periods: [
    {
      accrualStartDate: "2026-01-01",
      accrualEndDate: "2027-01-01",
      paymentDate: "2027-01-01",
    },
    {
      accrualStartDate: "2027-01-01",
      accrualEndDate: "2028-01-01",
      paymentDate: "2028-01-01",
      principalRepayment: money("10000"),
    },
  ],
});

const bondDirtyPrice = FixedIncome.dirtyPrice({
  settlementDate: "2026-01-01",
  dayCountConvention: "ACT/365F",
  compoundingFrequency: 1,
  cashFlows: bondCashFlows,
  yieldRate: "0.05",
});

const portfolioRisk = {
  weights: ["0.6", "0.4"],
  covarianceMatrix: [
    ["0.04", "0.006"],
    ["0.006", "0.01"],
  ],
};
const portfolioVolatility = PortfolioManagement.portfolioVolatility(portfolioRisk);

const valueAtRisk = RiskManagement.parametricNormalValueAtRisk({
  meanLoss: money("100"),
  standardDeviationLoss: money("20"),
  confidenceLevel: "0.95",
});

const drawdown = RiskManagement.maximumDrawdown({
  wealthValues: [
    money("1000"),
    money("1200"),
    money("1100"),
    money("900"),
    money("1050"),
  ],
});

console.log("Investment/quantitative consumer example", {
  dcfEnterpriseValue: dcf.enterpriseValue.toMajorDecimal().toString(),
  bondCashFlowCount: bondCashFlows.length,
  bondDirtyPrice: bondDirtyPrice.toMajorDecimal().toString(),
  portfolioVolatility: portfolioVolatility.toString(),
  parametricVaR: valueAtRisk.valueAtRisk.toMajorDecimal().toString(),
  maximumDrawdown: drawdown.drawdownAmount.toMajorDecimal().toString(),
});
