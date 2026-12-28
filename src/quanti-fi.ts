/** Static namespace exposing domain façades without mutable calculation state. */
import { BasicFinance } from "./core/basic-finance/index.js";
import { TimeValueOfMoney } from "./core/time-value/index.js";
import { LoansAndCredit } from "./core/loans-credit/index.js";
import { Accounting } from "./core/accounting/index.js";
import { BusinessFinance } from "./core/business-finance/index.js";
import { Pricing } from "./core/pricing/index.js";
import { CostAccounting } from "./core/cost-accounting/index.js";
import { StartupFinance } from "./core/startup-finance/index.js";
import { SaaSEconomics } from "./core/saas-economics/index.js";
import { CorporateFinance } from "./core/corporate-finance/index.js";
import { Valuation } from "./core/valuation/index.js";
import { Investment } from "./core/investment/index.js";
import { EquityMarkets } from "./core/equity-markets/index.js";
import { FixedIncome } from "./core/fixed-income/index.js";
import { Derivatives } from "./core/derivatives/index.js";
import { PortfolioManagement } from "./core/portfolio-management/index.js";
import { QuantitativeAnalysis } from "./core/quantitative-analysis/index.js";
import { RiskManagement } from "./core/risk-management/index.js";
import { Tax, TaxContext, TaxProfile } from "./core/tax/index.js";
export class QuantiFi {
  /** Read-only BasicFinance domain façade reference. */
  public static readonly BasicFinance = BasicFinance;
  /** Read-only TimeValueOfMoney domain façade reference. */
  public static readonly TimeValueOfMoney = TimeValueOfMoney;
  /** Read-only LoansAndCredit domain façade reference. */
  public static readonly LoansAndCredit = LoansAndCredit;
  /** Read-only Accounting domain façade reference. */
  public static readonly Accounting = Accounting;
  /** Read-only BusinessFinance domain façade reference. */
  public static readonly BusinessFinance = BusinessFinance;
  /** Read-only Pricing domain façade reference. */
  public static readonly Pricing = Pricing;
  /** Read-only CostAccounting domain façade reference. */
  public static readonly CostAccounting = CostAccounting;
  /** Read-only StartupFinance domain façade reference. */
  public static readonly StartupFinance = StartupFinance;
  /** Read-only SaaSEconomics domain façade reference. */
  public static readonly SaaSEconomics = SaaSEconomics;
  /** Read-only CorporateFinance domain façade reference. */
  public static readonly CorporateFinance = CorporateFinance;
  /** Read-only Valuation domain façade reference. */
  public static readonly Valuation = Valuation;
  /** Read-only Investment domain façade reference. */
  public static readonly Investment = Investment;
  /** Read-only EquityMarkets domain façade reference. */
  public static readonly EquityMarkets = EquityMarkets;
  /** Read-only FixedIncome domain façade reference. */
  public static readonly FixedIncome = FixedIncome;
  /** Read-only Derivatives domain façade reference. */
  public static readonly Derivatives = Derivatives;
  /** Read-only PortfolioManagement domain façade reference. */
  public static readonly PortfolioManagement = PortfolioManagement;
  /** Read-only QuantitativeAnalysis domain façade reference. */
  public static readonly QuantitativeAnalysis = QuantitativeAnalysis;
  /** Read-only RiskManagement domain façade reference. */
  public static readonly RiskManagement = RiskManagement;
  /** Read-only shared tax façade reference. */
  public static readonly Tax = Tax;
  /** Read-only immutable profile placeholder reference. */
  public static readonly TaxProfile = TaxProfile;
  /** Read-only immutable context placeholder reference. */
  public static readonly TaxContext = TaxContext;
  private constructor() {}
}
