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
import * as Numeric from "./core/numeric/index.js";
import * as Statistics from "./core/statistics/index.js";
import * as Probability from "./core/probability/index.js";
import * as LinearAlgebra from "./core/linear-algebra/index.js";
import * as Solvers from "./core/solvers/index.js";
import * as Units from "./core/units/index.js";
import * as Calculus from "./core/calculus/index.js";
import * as Interpolation from "./core/interpolation/index.js";
import * as Optimization from "./core/optimization/index.js";
import * as Curves from "./core/curves/index.js";
import * as Dates from "./core/dates/index.js";
import * as Rates from "./core/rates/index.js";
import * as CashFlow from "./core/cash-flow/index.js";
import * as Modeling from "./core/modeling/index.js";
import * as Arithmetic from "./core/arithmetic/index.js";
import * as Algebra from "./core/algebra/index.js";
import * as Combinatorics from "./core/combinatorics/index.js";
import * as NumberTheory from "./core/number-theory/index.js";
import * as Geometry from "./core/geometry/index.js";
import * as Trigonometry from "./core/trigonometry/index.js";
import * as Catalog from "./core/catalog/index.js";
/**
 * Static entry point for QuantiFi's financial domains and reusable mathematical foundations.
 *
 * Each readonly member references a documented public namespace. Use the domain or foundation
 * classes directly when you prefer named imports instead of this combined façade.
 */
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
  /** Readonly namespace of the isolated Decimal context and monetary adapters. */
  public static readonly Numeric = Numeric;
  /** Readonly namespace of reusable descriptive and inferential statistics. */
  public static readonly Statistics = Statistics;
  /** Readonly namespace of probability distributions and quantiles. */
  public static readonly Probability = Probability;
  /** Readonly namespace of vector and matrix operations. */
  public static readonly LinearAlgebra = LinearAlgebra;
  /** Readonly namespace of root-finding algorithms. */
  public static readonly Solvers = Solvers;
  /** Readonly namespace of physical units and dimensional analysis. */
  public static readonly Units = Units;
  /** Readonly namespace of numerical differentiation and integration. */
  public static readonly Calculus = Calculus;
  /** Readonly namespace of interpolation methods. */
  public static readonly Interpolation = Interpolation;
  /** Readonly namespace of bounded numerical optimization. */
  public static readonly Optimization = Optimization;
  /** Readonly namespace of generic scalar curves. */
  public static readonly Curves = Curves;
  /** Readonly namespace of date-only and day-count primitives. */
  public static readonly Dates = Dates;
  /** Readonly namespace of compounding and rate conversions. */
  public static readonly Rates = Rates;
  /** Readonly namespace of signed cash-flow construction and series. */
  public static readonly CashFlow = CashFlow;
  /** Readonly namespace of reusable assumptions, forecasts and scenarios. */
  public static readonly Modeling = Modeling;
  /** Readonly namespace of real arithmetic and elementary functions. */
  public static readonly Arithmetic = Arithmetic;
  /** Readonly namespace of real algebra and polynomial operations. */
  public static readonly Algebra = Algebra;
  /** Readonly namespace of exact integer permutations and combinations. */
  public static readonly Combinatorics = Combinatorics;
  /** Readonly namespace of divisibility, modular arithmetic and sequences. */
  public static readonly NumberTheory = NumberTheory;
  /** Readonly namespace of planar and solid Euclidean geometry. */
  public static readonly Geometry = Geometry;
  /** Readonly namespace of trigonometric functions and triangle relations. */
  public static readonly Trigonometry = Trigonometry;
  /** Read-only shared tax façade reference. */
  public static readonly Tax = Tax;
  /** Read-only immutable profile placeholder reference. */
  public static readonly TaxProfile = TaxProfile;
  /** Read-only immutable context placeholder reference. */
  public static readonly TaxContext = TaxContext;
  /** Read-only namespace of formula catalogue metadata and lookup functions. */
  public static readonly Catalog = Catalog;
  /** Prevents instances; access the calculation namespaces through the class itself. */
  private constructor() {}
}
