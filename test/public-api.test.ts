import { describe, expect, it } from "vitest";
import { BasicFinance as BasicFinanceDomain } from "../src/core/basic-finance/index.js";
import { TimeValueOfMoney as TimeValueOfMoneyDomain } from "../src/core/time-value/index.js";
import { LoansAndCredit as LoansAndCreditDomain } from "../src/core/loans-credit/index.js";
import { Accounting as AccountingDomain } from "../src/core/accounting/index.js";
import {
  QuantiFi,
  BasicFinance,
  TimeValueOfMoney,
  LoansAndCredit,
  Accounting,
  BusinessFinance,
  Pricing,
  CostAccounting,
  StartupFinance,
  SaaSEconomics,
  CorporateFinance,
  Valuation,
  Investment,
  EquityMarkets,
  FixedIncome,
  Derivatives,
  PortfolioManagement,
  QuantitativeAnalysis,
  RiskManagement,
  Tax,
  TaxProfile,
  TaxContext,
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

  it("exposes the matching BasicFinance and TimeValueOfMoney domain barrels", () => {
    expect(BasicFinanceDomain).toBe(BasicFinance);
    expect(TimeValueOfMoneyDomain).toBe(TimeValueOfMoney);
    expect(LoansAndCreditDomain).toBe(LoansAndCredit);
    expect(AccountingDomain).toBe(Accounting);
  });

  it("exposes the implemented BasicFinance formula methods", () => {
    expect(BasicFinance.percentageOf).toBeTypeOf("function");
    expect(BasicFinance.percentageChange).toBeTypeOf("function");
    expect(BasicFinance.compoundGrowth).toBeTypeOf("function");
    expect(BasicFinance.cagr).toBeTypeOf("function");
    expect(BasicFinance.nominalToEffectiveAnnual).toBeTypeOf("function");
  });

  it("exposes the implemented TimeValueOfMoney formula methods and root diagnostics", () => {
    expect(TimeValueOfMoney.presentValue).toBeTypeOf("function");
    expect(TimeValueOfMoney.netPresentValue).toBeTypeOf("function");
    expect(TimeValueOfMoney.xnpv).toBeTypeOf("function");
    expect(TimeValueOfMoney.irr).toBeTypeOf("function");
    expect(TimeValueOfMoney.xirr).toBeTypeOf("function");
    expect(TimeValueOfMoney.mirr).toBeTypeOf("function");
  });

  it("exposes implemented Phase 3 APIs while leaving later formula domains as placeholders", () => {
    expect(Tax.calculate).toBeTypeOf("function");
    expect(TaxProfile.create).toBeTypeOf("function");
    expect(TaxContext.create).toBeTypeOf("function");
    expect(LoansAndCredit.payment).toBeTypeOf("function");
    expect(LoansAndCredit.amortizationSchedule).toBeTypeOf("function");
    expect(LoansAndCredit.usRegZClosedEndApr).toBeTypeOf("function");
    expect(Accounting.straightLineDepreciation).toBeTypeOf("function");
    expect(Accounting.incomeStatement).toBeTypeOf("function");
    expect(Accounting.balanceSheet).toBeTypeOf("function");
    expect(Object.getOwnPropertyNames(BusinessFinance)).toEqual(["length", "name", "prototype"]);
  });
});
