import type { FormulaDomainDescriptor } from "./types.js";

/**
 * Canonical financial domains, mathematical foundations, and cross-cutting
 * capabilities exposed by QuantiFi. Formula counts are calculated from the
 * generated catalogue at runtime; this file owns taxonomy, not formula data.
 */
const DOMAIN_DEFINITIONS: readonly FormulaDomainDescriptor[] = [
  { id: "basic-finance", name: "Basic Finance", category: "financial", importPath: "@thezelijah/quanti-fi/basic-finance", summary: "Foundational percentages, ratios, margins, growth, inflation adjustments, and rate conversions." },
  { id: "time-value", name: "Time Value of Money", category: "financial", importPath: "@thezelijah/quanti-fi/time-value", summary: "Present and future value, annuities, perpetuities, NPV, IRR, XNPV, XIRR, and cash-flow discounting." },
  { id: "loans-credit", name: "Loans and Credit", category: "financial", importPath: "@thezelijah/quanti-fi/loans-credit", summary: "Loan payments, amortization, payoff, rate conversions, lending metrics, and credit-loss calculations." },
  { id: "accounting", name: "Accounting", category: "financial", importPath: "@thezelijah/quanti-fi/accounting", summary: "Depreciation, accruals, financial statements, liquidity, inventory measurements, impairment, and deferred-tax arithmetic." },
  { id: "business-finance", name: "Business Finance", category: "financial", importPath: "@thezelijah/quanti-fi/business-finance", summary: "Revenue, profitability, contribution margins, break-even, operating leverage, and working-capital calculations." },
  { id: "pricing", name: "Pricing", category: "financial", importPath: "@thezelijah/quanti-fi/pricing", summary: "Cost-plus pricing, target margins, discounts, tax components, tiered prices, elasticity, and value-based pricing." },
  { id: "cost-accounting", name: "Cost Accounting", category: "financial", importPath: "@thezelijah/quanti-fi/cost-accounting", summary: "COGS, cost classification, cost-volume-profit, overhead allocation, absorption costing, activity-based costing, and inventory costing." },
  { id: "startup-finance", name: "Startup Finance", category: "financial", importPath: "@thezelijah/quanti-fi/startup-finance", summary: "Burn, runway, cash-flow forecasts, funding requirements, dilution, and cap-table arithmetic." },
  { id: "saas-economics", name: "SaaS Economics", category: "financial", importPath: "@thezelijah/quanti-fi/saas-economics", summary: "Recurring revenue, churn, retention, cohorts, CAC, LTV, and subscription unit economics." },
  { id: "corporate-finance", name: "Corporate Finance", category: "financial", importPath: "@thezelijah/quanti-fi/corporate-finance", summary: "Cost of capital, CAPM, WACC, leverage, capital structure, and project capital budgeting." },
  { id: "valuation", name: "Valuation", category: "financial", importPath: "@thezelijah/quanti-fi/valuation", summary: "DCF, FCFF, FCFE, dividend discounting, terminal value, enterprise/equity bridges, and valuation multiples." },
  { id: "investment", name: "Investment", category: "financial", importPath: "@thezelijah/quanti-fi/investment", summary: "Investment returns, return attribution, capital efficiency, and risk-adjusted performance ratios." },
  { id: "equity-markets", name: "Equity Markets", category: "financial", importPath: "@thezelijah/quanti-fi/equity-markets", summary: "Equity prices, returns, dividends, EPS, valuation multiples, volatility, and beta." },
  { id: "fixed-income", name: "Fixed Income", category: "financial", importPath: "@thezelijah/quanti-fi/fixed-income", summary: "Bond cash flows, accrued interest, clean/dirty prices, yields, discount curves, duration, and convexity." },
  { id: "derivatives", name: "Derivatives", category: "financial", importPath: "@thezelijah/quanti-fi/derivatives", summary: "Forward/futures pricing, option valuation and Greeks, implied volatility, binomial/Monte Carlo pricing, and swaps." },
  { id: "portfolio-management", name: "Portfolio Management", category: "financial", importPath: "@thezelijah/quanti-fi/portfolio-management", summary: "Portfolio returns, covariance, volatility, diversification, risk contributions, attribution, and allocation optimization." },
  { id: "quantitative-analysis", name: "Quantitative Analysis", category: "financial", importPath: "@thezelijah/quanti-fi/quantitative-analysis", summary: "Probability models, seeded simulation, GBM, Monte Carlo estimation, regression, time-series statistics, and numerical methods." },
  { id: "risk-management", name: "Risk Management", category: "financial", importPath: "@thezelijah/quanti-fi/risk-management", summary: "VaR, expected shortfall, drawdown, downside risk, sensitivity, stress testing, EWMA volatility, and backtesting." },
  { id: "numeric", name: "Numeric", category: "shared-foundation", importPath: "@thezelijah/quanti-fi/numeric", summary: "Isolated Decimal context, decimal input normalization, precision policy, and MajikMoney adapters." },
  { id: "statistics", name: "Statistics", category: "mathematical", importPath: "@thezelijah/quanti-fi/statistics", summary: "Descriptive statistics, dispersion, moments, covariance, correlation, and standardized observations." },
  { id: "probability", name: "Probability", category: "mathematical", importPath: "@thezelijah/quanti-fi/probability", summary: "Probability mass, density, cumulative distributions, and quantile functions." },
  { id: "linear-algebra", name: "Linear Algebra", category: "mathematical", importPath: "@thezelijah/quanti-fi/linear-algebra", summary: "Decimal-based vector and matrix operations, rank, and positive-definite matrix factorization." },
  { id: "solvers", name: "Solvers", category: "mathematical", importPath: "@thezelijah/quanti-fi/solvers", summary: "Bounded scalar root-finding algorithms with explicit convergence controls and diagnostics." },
  { id: "units", name: "Units", category: "mathematical", importPath: "@thezelijah/quanti-fi/units", summary: "SI dimensions, explicit unit definitions, quantities, conversions, and dimensional arithmetic." },
  { id: "calculus", name: "Calculus", category: "mathematical", importPath: "@thezelijah/quanti-fi/calculus", summary: "Numerical differentiation and integration for scalar functions and ordered observations." },
  { id: "interpolation", name: "Interpolation", category: "mathematical", importPath: "@thezelijah/quanti-fi/interpolation", summary: "Linear and log-linear interpolation over explicitly ordered observations." },
  { id: "optimization", name: "Optimization", category: "mathematical", importPath: "@thezelijah/quanti-fi/optimization", summary: "Bounded scalar minimization and maximization for explicitly supplied unimodal objectives." },
  { id: "curves", name: "Curves", category: "shared-foundation", importPath: "@thezelijah/quanti-fi/curves", summary: "Immutable scalar curves with explicit interpolation and extrapolation policies." },
  { id: "dates", name: "Dates", category: "shared-foundation", importPath: "@thezelijah/quanti-fi/dates", summary: "Date-only arithmetic and financial year-fraction calculations under explicit day-count conventions." },
  { id: "rates", name: "Rates", category: "shared-foundation", importPath: "@thezelijah/quanti-fi/rates", summary: "Unit rates, average rates of change, and nominal/effective/periodic/continuous compounding conversions." },
  { id: "cash-flow", name: "Cash Flow", category: "shared-foundation", importPath: "@thezelijah/quanti-fi/cash-flow", summary: "Validated signed cash-flow records and immutable period-based or date-based cash-flow series." },
  { id: "modeling", name: "Modeling", category: "shared-foundation", importPath: "@thezelijah/quanti-fi/modeling", summary: "Immutable periods, assumptions, forecasts, scenario models, and sensitivity foundations." },
  { id: "arithmetic", name: "Arithmetic", category: "mathematical", importPath: "@thezelijah/quanti-fi/arithmetic", summary: "Real scalar arithmetic, powers, roots, logarithms, exponentials, and explicit rounding." },
  { id: "algebra", name: "Algebra", category: "mathematical", importPath: "@thezelijah/quanti-fi/algebra", summary: "Linear/quadratic equation solving and polynomial evaluation and arithmetic." },
  { id: "combinatorics", name: "Combinatorics", category: "mathematical", importPath: "@thezelijah/quanti-fi/combinatorics", summary: "Exact factorial, permutation, and combination counts using bounded BigInt computation." },
  { id: "number-theory", name: "Number Theory", category: "mathematical", importPath: "@thezelijah/quanti-fi/number-theory", summary: "Remainder, Euclidean modulo, divisibility, GCD/LCM, modular arithmetic, and integer sequences." },
  { id: "geometry", name: "Geometry", category: "mathematical", importPath: "@thezelijah/quanti-fi/geometry", summary: "Planar and solid Euclidean geometry, coordinate calculations, and trigonometric geometry." },
  { id: "trigonometry", name: "Trigonometry", category: "mathematical", importPath: "@thezelijah/quanti-fi/trigonometry", summary: "Angle conversion, real trigonometric and inverse functions, and triangle relationships." },
  { id: "tax", name: "Tax", category: "cross-cutting", importPath: "@thezelijah/quanti-fi/tax", summary: "Caller-defined tax profiles, versioned rules, calculation contexts, and explicit tax applications." }
];

export const FORMULA_DOMAINS: readonly FormulaDomainDescriptor[] = Object.freeze(
  DOMAIN_DEFINITIONS.map((domain) => Object.freeze(domain)),
);

/** Finds taxonomy metadata by its stable domain identifier. */
export function getFormulaDomainDefinition(domainId: string): FormulaDomainDescriptor | undefined {
  return FORMULA_DOMAINS.find((domain) => domain.id === domainId);
}
