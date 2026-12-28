import { describe, expect, it } from "vitest";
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

describe("QuantiFi package foundation", () => {
  it("exports every planned domain placeholder and cross-cutting tax API from root", () => {
    const values = [
      BasicFinance, TimeValueOfMoney, LoansAndCredit, Accounting, BusinessFinance,
      Pricing, CostAccounting, StartupFinance, SaaSEconomics, CorporateFinance,
      Valuation, Investment, EquityMarkets, FixedIncome, Derivatives,
      PortfolioManagement, QuantitativeAnalysis, RiskManagement, Tax, TaxProfile, TaxContext,
    ];
    expect(values.every((value) => typeof value === "function")).toBe(true);
  });

  it("exposes identical class references through QuantiFi", () => {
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

  it("exposes the implemented tax API while leaving formula domain facades as placeholders", () => {
    expect(Tax.calculate).toBeTypeOf("function");
    expect(TaxProfile.create).toBeTypeOf("function");
    expect(TaxContext.create).toBeTypeOf("function");
    expect(Object.getOwnPropertyNames(BasicFinance)).toEqual(["length", "name", "prototype"]);
  });
});