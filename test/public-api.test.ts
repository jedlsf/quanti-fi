import { describe, expect, it } from "vitest";
import { getFormulaCatalog, getFormulaDescriptor } from "../src/core/catalog/index.js";
import { BasicFinance as BasicFinanceDomain } from "../src/core/basic-finance/index.js";
import { TimeValueOfMoney as TimeValueOfMoneyDomain } from "../src/core/time-value/index.js";
import { LoansAndCredit as LoansAndCreditDomain } from "../src/core/loans-credit/index.js";
import { Accounting as AccountingDomain } from "../src/core/accounting/index.js";
import { BusinessFinance as BusinessFinanceDomain } from "../src/core/business-finance/index.js";
import { Pricing as PricingDomain } from "../src/core/pricing/index.js";
import { CostAccounting as CostAccountingDomain } from "../src/core/cost-accounting/index.js";
import { StartupFinance as StartupFinanceDomain } from "../src/core/startup-finance/index.js";
import { SaaSEconomics as SaaSEconomicsDomain } from "../src/core/saas-economics/index.js";
import { CorporateFinance as CorporateFinanceDomain } from "../src/core/corporate-finance/index.js";
import { Investment as InvestmentDomain } from "../src/core/investment/index.js";
import { EquityMarkets as EquityMarketsDomain } from "../src/core/equity-markets/index.js";
import { Valuation as ValuationDomain } from "../src/core/valuation/index.js";
import { FixedIncome as FixedIncomeDomain } from "../src/core/fixed-income/index.js";
import { Derivatives as DerivativesDomain } from "../src/core/derivatives/index.js";
import { PortfolioManagement as PortfolioManagementDomain } from "../src/core/portfolio-management/index.js";
import { QuantitativeAnalysis as QuantitativeAnalysisDomain } from "../src/core/quantitative-analysis/index.js";
import { RiskManagement as RiskManagementDomain } from "../src/core/risk-management/index.js";
import {
  QuantiFi, BasicFinance, TimeValueOfMoney, LoansAndCredit, Accounting,
  BusinessFinance, Pricing, CostAccounting, StartupFinance, SaaSEconomics,
  CorporateFinance, Valuation, Investment, EquityMarkets, FixedIncome,
  Derivatives, PortfolioManagement, QuantitativeAnalysis, RiskManagement,
  Tax, TaxProfile, TaxContext, SI_UNITS, Curve, createUnit, createQuantity, convertQuantity,
  differentiate, differentiateSecond, integrateSimpson, linearInterpolate, logLinearInterpolate,
  minimizeBounded, maximizeBounded, geometricMean, sampleExcessKurtosis, normalQuantile,
  matrixRank, choleskyDecomposition, absoluteValue, power, naturalLogarithm,
  solveQuadraticEquation, factorial, permutations, euclideanModulo, greatestCommonDivisor,
  circleArea, distance2D, degreesToRadians, sine, nominalToEffectiveAnnual, unitRate, averageRateOfChange,
} from "../src/index.js";

describe("QuantiFi package public API", () => {
  it("exports all planned domain facades and the cross-cutting tax API from root", () => {
    const values = [
      BasicFinance, TimeValueOfMoney, LoansAndCredit, Accounting, BusinessFinance,
      Pricing, CostAccounting, StartupFinance, SaaSEconomics, CorporateFinance,
      Valuation, Investment, EquityMarkets, FixedIncome, Derivatives,
      PortfolioManagement, QuantitativeAnalysis, RiskManagement, Tax, TaxProfile, TaxContext,
    ];
    expect(values.every((value) => typeof value === "function")).toBe(true);
  });

  it("exposes reusable mathematical foundations through the root API and QuantiFi namespace", () => {
    const namespaces = [
      QuantiFi.Numeric, QuantiFi.Statistics, QuantiFi.Probability, QuantiFi.LinearAlgebra,
      QuantiFi.Solvers, QuantiFi.Units, QuantiFi.Calculus, QuantiFi.Interpolation,
      QuantiFi.Optimization, QuantiFi.Curves, QuantiFi.Dates, QuantiFi.Rates,
      QuantiFi.CashFlow, QuantiFi.Modeling,
    ];
    expect(namespaces.every((value) => typeof value === "object")).toBe(true);
    expect(QuantiFi.Units.createUnit).toBe(createUnit);
    expect(QuantiFi.Units.SI_UNITS).toBe(SI_UNITS);
    expect(QuantiFi.Curves.Curve).toBe(Curve);
    expect(createUnit).toBeTypeOf("function");
    expect(createQuantity).toBeTypeOf("function");
    expect(convertQuantity).toBeTypeOf("function");
    expect(differentiate).toBeTypeOf("function");
    expect(differentiateSecond).toBeTypeOf("function");
    expect(integrateSimpson).toBeTypeOf("function");
    expect(linearInterpolate).toBeTypeOf("function");
    expect(logLinearInterpolate).toBeTypeOf("function");
    expect(minimizeBounded).toBeTypeOf("function");
    expect(maximizeBounded).toBeTypeOf("function");
    expect(geometricMean).toBeTypeOf("function");
    expect(sampleExcessKurtosis).toBeTypeOf("function");
    expect(normalQuantile).toBeTypeOf("function");
    expect(matrixRank).toBeTypeOf("function");
    expect(choleskyDecomposition).toBeTypeOf("function");
  });

  it("exposes Phase 10 formula families through root exports and QuantiFi namespaces", () => {
    const namespaces = [
      QuantiFi.Arithmetic, QuantiFi.Algebra, QuantiFi.Combinatorics,
      QuantiFi.NumberTheory, QuantiFi.Geometry, QuantiFi.Trigonometry,
    ];
    expect(namespaces.every((value) => typeof value === "object")).toBe(true);
    expect(QuantiFi.Arithmetic.absoluteValue).toBe(absoluteValue);
    expect(QuantiFi.Algebra.solveQuadraticEquation).toBe(solveQuadraticEquation);
    expect(QuantiFi.Combinatorics.factorial).toBe(factorial);
    expect(QuantiFi.Combinatorics.combinations).toBe(QuantiFi.Probability.combinations);
    expect(QuantiFi.NumberTheory.euclideanModulo).toBe(euclideanModulo);
    expect(QuantiFi.Geometry.circleArea).toBe(circleArea);
    expect(QuantiFi.Trigonometry.sine).toBe(sine);
    expect(power).toBeTypeOf("function");
    expect(naturalLogarithm).toBeTypeOf("function");
    expect(permutations).toBeTypeOf("function");
    expect(greatestCommonDivisor).toBeTypeOf("function");
    expect(distance2D).toBeTypeOf("function");
    expect(degreesToRadians).toBeTypeOf("function");
    expect(nominalToEffectiveAnnual).toBeTypeOf("function");
    expect(QuantiFi.Rates.unitRate).toBe(unitRate);
    expect(QuantiFi.Rates.averageRateOfChange).toBe(averageRateOfChange);
  });

  it("exposes identical domain class references through QuantiFi", () => {
    expect(QuantiFi.BasicFinance).toBe(BasicFinance);
    expect(QuantiFi.TimeValueOfMoney).toBe(TimeValueOfMoney);
    expect(QuantiFi.LoansAndCredit).toBe(LoansAndCredit);
    expect(QuantiFi.Accounting).toBe(Accounting);
    expect(QuantiFi.BusinessFinance).toBe(BusinessFinance);
    expect(QuantiFi.Pricing).toBe(Pricing);
    expect(QuantiFi.CostAccounting).toBe(CostAccounting);
    expect(QuantiFi.StartupFinance).toBe(StartupFinance);
    expect(QuantiFi.SaaSEconomics).toBe(SaaSEconomics);
    expect(QuantiFi.CorporateFinance).toBe(CorporateFinance);
    expect(QuantiFi.Valuation).toBe(Valuation);
    expect(QuantiFi.Investment).toBe(Investment);
    expect(QuantiFi.EquityMarkets).toBe(EquityMarkets);
    expect(QuantiFi.FixedIncome).toBe(FixedIncome);
    expect(QuantiFi.Derivatives).toBe(Derivatives);
    expect(QuantiFi.PortfolioManagement).toBe(PortfolioManagement);
    expect(QuantiFi.QuantitativeAnalysis).toBe(QuantitativeAnalysis);
    expect(QuantiFi.RiskManagement).toBe(RiskManagement);
    expect(QuantiFi.Tax).toBe(Tax);
    expect(QuantiFi.TaxProfile).toBe(TaxProfile);
    expect(QuantiFi.TaxContext).toBe(TaxContext);
  });

  it("exposes the matching domain barrel class references", () => {
    expect(BasicFinanceDomain).toBe(BasicFinance);
    expect(TimeValueOfMoneyDomain).toBe(TimeValueOfMoney);
    expect(LoansAndCreditDomain).toBe(LoansAndCredit);
    expect(AccountingDomain).toBe(Accounting);
    expect(BusinessFinanceDomain).toBe(BusinessFinance);
    expect(PricingDomain).toBe(Pricing);
    expect(CostAccountingDomain).toBe(CostAccounting);
    expect(StartupFinanceDomain).toBe(StartupFinance);
    expect(SaaSEconomicsDomain).toBe(SaaSEconomics);
    expect(CorporateFinanceDomain).toBe(CorporateFinance);
    expect(InvestmentDomain).toBe(Investment);
    expect(EquityMarketsDomain).toBe(EquityMarkets);
    expect(ValuationDomain).toBe(Valuation);
    expect(FixedIncomeDomain).toBe(FixedIncome);
    expect(DerivativesDomain).toBe(Derivatives);
  });

  it("exposes the implemented BasicFinance and TimeValueOfMoney formula methods", () => {
    expect(BasicFinance.percentageOf).toBeTypeOf("function");
    expect(BasicFinance.percentageChange).toBeTypeOf("function");
    expect(BasicFinance.compoundGrowth).toBeTypeOf("function");
    expect(BasicFinance.cagr).toBeTypeOf("function");
    expect(BasicFinance.nominalToEffectiveAnnual).toBeTypeOf("function");
    expect(TimeValueOfMoney.presentValue).toBeTypeOf("function");
    expect(TimeValueOfMoney.netPresentValue).toBeTypeOf("function");
    expect(TimeValueOfMoney.xnpv).toBeTypeOf("function");
    expect(TimeValueOfMoney.irr).toBeTypeOf("function");
    expect(TimeValueOfMoney.xirr).toBeTypeOf("function");
    expect(TimeValueOfMoney.mirr).toBeTypeOf("function");
  });

  it("exposes implemented Phase 3, Phase 4, and Phase 5 formulas from the root façade", () => {
    expect(LoansAndCredit.payment).toBeTypeOf("function");
    expect(LoansAndCredit.amortizationSchedule).toBeTypeOf("function");
    expect(LoansAndCredit.usRegZClosedEndApr).toBeTypeOf("function");
    expect(Accounting.straightLineDepreciation).toBeTypeOf("function");
    expect(Accounting.incomeStatement).toBeTypeOf("function");
    expect(Accounting.balanceSheet).toBeTypeOf("function");
    expect(BusinessFinance.grossProfit).toBeTypeOf("function");
    expect(BusinessFinance.breakEvenUnits).toBeTypeOf("function");
    expect(BusinessFinance.afterTaxProfit).toBeTypeOf("function");
    expect(Pricing.costPlusPrice).toBeTypeOf("function");
    expect(Pricing.taxInclusiveComponents).toBeTypeOf("function");
    expect(Pricing.volumePrice).toBeTypeOf("function");
    expect(CostAccounting.costOfGoodsSold).toBeTypeOf("function");
    expect(CostAccounting.activityBasedCosting).toBeTypeOf("function");
    expect(CostAccounting.absorptionCosting).toBeTypeOf("function");
    expect(StartupFinance.grossBurn).toBeTypeOf("function");
    expect(StartupFinance.cashFlowForecast).toBeTypeOf("function");
    expect(StartupFinance.fundingRequirement).toBeTypeOf("function");
    expect(StartupFinance.proFormaCapTable).toBeTypeOf("function");
    expect(SaaSEconomics.monthlyRecurringRevenue).toBeTypeOf("function");
    expect(SaaSEconomics.grossRevenueRetention).toBeTypeOf("function");
    expect(SaaSEconomics.discountedCohortLifetimeValue).toBeTypeOf("function");
    expect(SaaSEconomics.cacPaybackPeriods).toBeTypeOf("function");
    expect(CorporateFinance.capmCostOfEquity).toBeTypeOf("function");
    expect(CorporateFinance.weightedAverageCostOfCapital).toBeTypeOf("function");
    expect(CorporateFinance.unleverBeta).toBeTypeOf("function");
    expect(CorporateFinance.projectNetPresentValue).toBeTypeOf("function");
  });
  it("exposes implemented Phase 6 investment, equity-market, and valuation formulas", () => {
    expect(Investment.compoundAnnualGrowthRate).toBeTypeOf("function");
    expect(Investment.holdingPeriodReturn).toBeTypeOf("function");
    expect(Investment.timeWeightedReturn).toBeTypeOf("function");
    expect(Investment.moneyWeightedReturn).toBeTypeOf("function");
    expect(Investment.sharpeRatio).toBeTypeOf("function");
    expect(Investment.treynorRatio).toBeTypeOf("function");
    expect(Investment.informationRatio).toBeTypeOf("function");
    expect(Investment.sortinoRatio).toBeTypeOf("function");
    expect(EquityMarkets.marketCapitalization).toBeTypeOf("function");
    expect(EquityMarkets.basicEarningsPerShare).toBeTypeOf("function");
    expect(EquityMarkets.priceToEarnings).toBeTypeOf("function");
    expect(EquityMarkets.dividendYield).toBeTypeOf("function");
    expect(EquityMarkets.historicalVolatility).toBeTypeOf("function");
    expect(EquityMarkets.historicalBeta).toBeTypeOf("function");
    expect(Valuation.freeCashFlowToFirm).toBeTypeOf("function");
    expect(Valuation.freeCashFlowToEquity).toBeTypeOf("function");
    expect(Valuation.discountedCashFlowToFirm).toBeTypeOf("function");
    expect(Valuation.discountedCashFlowToEquity).toBeTypeOf("function");
    expect(Valuation.dividendDiscountModel).toBeTypeOf("function");
    expect(Valuation.gordonGrowthTerminalValue).toBeTypeOf("function");
    expect(Valuation.impliedEnterpriseValueFromMultiple).toBeTypeOf("function");
    expect(Valuation.enterpriseToEquityValue).toBeTypeOf("function");
  });
  it("exposes the implemented Phase 8 domain barrels and quantitative, portfolio, and risk methods", () => {
    expect(PortfolioManagementDomain).toBe(PortfolioManagement);
    expect(QuantitativeAnalysisDomain).toBe(QuantitativeAnalysis);
    expect(RiskManagementDomain).toBe(RiskManagement);
    expect(PortfolioManagement.portfolioReturnSeries).toBeTypeOf("function");
    expect(PortfolioManagement.expectedPortfolioReturn).toBeTypeOf("function");
    expect(PortfolioManagement.covarianceMatrix).toBeTypeOf("function");
    expect(PortfolioManagement.portfolioVariance).toBeTypeOf("function");
    expect(PortfolioManagement.minimumVariancePortfolio).toBeTypeOf("function");
    expect(PortfolioManagement.meanVarianceFrontier).toBeTypeOf("function");
    expect(QuantitativeAnalysis.normalQuantile).toBeTypeOf("function");
    expect(QuantitativeAnalysis.geometricBrownianMotion).toBeTypeOf("function");
    expect(QuantitativeAnalysis.monteCarloEstimate).toBeTypeOf("function");
    expect(QuantitativeAnalysis.ordinaryLeastSquares).toBeTypeOf("function");
    expect(QuantitativeAnalysis.minimizeScalar).toBeTypeOf("function");
    expect(RiskManagement.historicalValueAtRisk).toBeTypeOf("function");
    expect(RiskManagement.parametricNormalValueAtRisk).toBeTypeOf("function");
    expect(RiskManagement.expectedShortfall).toBeTypeOf("function");
    expect(RiskManagement.maximumDrawdown).toBeTypeOf("function");
    expect(RiskManagement.stressTest).toBeTypeOf("function");
    expect(RiskManagement.scenarioAnalysis).toBeTypeOf("function");
  });
  it("exposes the implemented Phase 7 fixed-income and derivatives methods", () => {
    expect(FixedIncome.couponInterest).toBeTypeOf("function");
    expect(FixedIncome.generateBondCashFlows).toBeTypeOf("function");
    expect(FixedIncome.dirtyPrice).toBeTypeOf("function");
    expect(FixedIncome.cleanPrice).toBeTypeOf("function");
    expect(FixedIncome.yieldToMaturity).toBeTypeOf("function");
    expect(FixedIncome.yieldToCall).toBeTypeOf("function");
    expect(FixedIncome.yieldToWorst).toBeTypeOf("function");
    expect(FixedIncome.riskMeasures).toBeTypeOf("function");
    expect(FixedIncome.createDiscountCurve).toBeTypeOf("function");
    expect(FixedIncome.forwardRate).toBeTypeOf("function");
    expect(Derivatives.forwardPrice).toBeTypeOf("function");
    expect(Derivatives.futuresPrice).toBeTypeOf("function");
    expect(Derivatives.blackScholesMerton).toBeTypeOf("function");
    expect(Derivatives.blackScholesMertonGreeks).toBeTypeOf("function");
    expect(Derivatives.impliedVolatility).toBeTypeOf("function");
    expect(Derivatives.monteCarloOptionPrice).toBeTypeOf("function");
    expect(Derivatives.binomialOptionPrice).toBeTypeOf("function");
    expect(Derivatives.putCallParityResidual).toBeTypeOf("function");
    expect(Derivatives.fixedSwapLeg).toBeTypeOf("function");
    expect(Derivatives.floatingSwapLeg).toBeTypeOf("function");
    expect(Derivatives.parSwapRate).toBeTypeOf("function");
  });
  it("exposes the machine-readable formula catalogue through root and QuantiFi façades", () => {
    expect(getFormulaCatalog().length).toBeGreaterThan(300);
    expect(getFormulaDescriptor("BF.CAGR")?.id).toBe("BF.CAGR");
    expect(QuantiFi.Catalog.getFormulaCatalog).toBe(getFormulaCatalog);
    expect(QuantiFi.Catalog.getFormulaDescriptor).toBe(getFormulaDescriptor);
  });
});
