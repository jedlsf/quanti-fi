# QuantiFi Professional Coverage Matrix

**Purpose:** Initial coverage baseline for formula planning. This is not a certification, product-readiness score or claim of regulatory compliance.

## Maturity indicators

- **● Present:** representative methods exist in the current public API.
- **◐ Partial:** a useful subset exists, but material formula families or conventions remain missing.
- **○ Gap:** no meaningful implementation is present or coverage is only an empty scaffold.

The matrix evaluates the current codebase and catalogue, not hypothetical future work. Formula-by-formula authority remains `docs/FORMULA_CATALOG.md`.

## Domain maturity baseline

| Domain / formula family | Foundational | Operational | Analytical | Advanced / specialized | Main users |
|---|:---:|:---:|:---:|:---:|---|
| BasicFinance | ● | ● | ◐ | ◐ | CFO, Accountant, Analyst, Investor, Startup |
| TimeValueOfMoney | ● | ● | ◐ | ◐ | CFO, Accountant, Analyst, Quant, Investor |
| LoansAndCredit | ● | ● | ◐ | ◐ | CFO, Accountant, Analyst, Investor, Startup |
| Accounting | ● | ◐ | ◐ | ○ | CFO, Accountant, Analyst |
| BusinessFinance | ● | ● | ◐ | ○ | CFO, Startup |
| Pricing | ● | ● | ◐ | ◐ | CFO, Accountant, Startup |
| CostAccounting | ● | ● | ◐ | ◐ | CFO, Accountant, Startup |
| StartupFinance | ● | ● | ◐ | ◐ | CFO, Investor, Startup |
| SaaSEconomics | ● | ● | ◐ | ◐ | CFO, Investor, Startup |
| CorporateFinance | ● | ● | ◐ | ◐ | CFO, Analyst, Investor, Startup |
| Valuation | ● | ● | ◐ | ◐ | CFO, Analyst, Investor |
| Investment | ● | ● | ◐ | ◐ | Analyst, Quant, Investor |
| EquityMarkets | ● | ◐ | ◐ | ◐ | Analyst, Quant, Investor |
| FixedIncome | ● | ● | ◐ | ◐ | Analyst, Quant, Investor |
| Derivatives | ● | ◐ | ◐ | ◐ | Analyst, Quant, Investor |
| PortfolioManagement | ● | ● | ◐ | ◐ | Analyst, Quant, Investor |
| QuantitativeAnalysis | ● | ● | ◐ | ◐ | Analyst, Quant, Investor |
| RiskManagement | ● | ● | ◐ | ◐ | CFO, Analyst, Quant, Investor |

**Interpretation:** Foundational and selected operational methods are the strongest current areas. Analytical and advanced/specialized coverage remains uneven. A checked formula-domain row in `CHECKLIST.md` means its present scoped implementation is in the repository; it does not mean the whole professional discipline is complete.

## Professional workflow coverage

| Professional profile | Current direct formula support | Important gaps to prioritize in later phases |
|---|---|---|
| CFO / Finance Director | BusinessFinance, CorporateFinance, StartupFinance, SaaSEconomics, TimeValueOfMoney, LoansAndCredit, Valuation, RiskManagement, CostAccounting | Integrated budgeting and three-statement forecasting, working-capital forecasts, treasury/FX/liquidity, management reporting, capital allocation and planning scenarios |
| Accountant / Controller | Accounting, CostAccounting, Tax, LoansAndCredit, FixedIncome | Journal/ledger and close workflow, inventory costing policies, lease accounting, impairment, deferred tax, foreign currency translation, consolidation and standards-specific reporting |
| Investment Analyst | Valuation, EquityMarkets, FixedIncome, Derivatives, Investment, CorporateFinance, RiskManagement | Broader financial statement analysis, relative-valuation multiples, credit analysis/spreads, security/event adjustments, attribution and specialist instrument coverage |
| Quantitative Finance | Numeric, Statistics, Probability, LinearAlgebra, Solvers, QuantitativeAnalysis, PortfolioManagement, Derivatives, RiskManagement | Time-series estimation/forecasting, robust statistical inference, stochastic volatility/jump models, model calibration, backtesting, stability diagnostics and advanced constrained optimization |
| Investor / Portfolio Manager | Investment, PortfolioManagement, Valuation, EquityMarkets, FixedIncome, Derivatives, RiskManagement | Performance attribution, investment-policy constraints, liability-driven investing, multi-asset allocation, liquidity/concentration models and standardized performance reporting |
| Startup Entrepreneur | StartupFinance, SaaSEconomics, BusinessFinance, Pricing, CostAccounting, Accounting, CorporateFinance | Integrated projections, scenario-based hiring/cash plans, financing instruments (SAFEs/convertibles/options), cohort cash economics, tax/accounting edge cases and management reporting |

## Reusable foundations shared by all profiles

| Foundation | Current baseline | Phase 9 change | Follow-on work |
|---|---|---|---|
| Numeric precision | Isolated Decimal, decimal input normalization, MajikMoney adapters | Public `/numeric` entrypoint | Precision budgets, interval/error bounds, additional numeric domains |
| Units and dimensions | No general physical quantity model | SI base dimensions, unit definitions, conversions, affine-temperature handling and quantity operations | Broader units catalogue, derived systems and domain-specific measurement |
| Statistics | Mean, median, variance, standard deviation, quantile, covariance, correlation | Sums/extrema, means, MAD, skewness, kurtosis, z-score | Robust statistics, inference, estimation, time series |
| Probability | Binomial/Poisson PMF, normal density/CDF | Bernoulli/lognormal density, uniform/exponential, binomial/Poisson CDF, normal quantile | Additional distributions, parameter estimation, goodness-of-fit, tails and dependence |
| Linear algebra | Matrix arithmetic basics, determinant, inverse and linear-system solve | Vector operations, norms, matrix rank, Cholesky | QR/SVD/eigenvalue decompositions, sparse/tensor methods, conditioning |
| Calculus | Tabulated trapezoid inside QuantitativeAnalysis | Shared differentiation, trapezoid and Simpson integration | Adaptive quadrature, additional finite differences, automatic differentiation |
| Interpolation / curves | FixedIncome-specific discount curve | Generic linear/log-linear interpolation and Curve | Splines, monotone interpolation, calibration/bootstrapping where justified |
| Solvers / optimization | Bisection; portfolio-specific optimization | Public solver and generic bounded scalar optimization APIs | Multivariate nonlinear optimization, constraints, global methods |
| Dates / time | DateOnly and financial day counts | Explicit public `/dates` foundation path | Business calendars, schedules and broader temporal types |
| Modeling | Assumptions, forecasts, scenarios | Public `/modeling` foundation path | Typed dependency graphs and integrated model composition |

## How to use this matrix

1. Identify a real workflow and the formula outputs it needs.
2. Find each formula in the catalogue and record the source, assumptions, unit, convention and test gap.
3. Decide whether the missing capability belongs in a universal foundation, reusable formula family, existing domain or separate industry engine.
4. Prioritize by reuse across more than one industry engine and by professional workflow impact.
5. Add an explicit formula-level design and independent reference tests before implementation.

The matrix should be updated only when the catalogue and public API demonstrate the change. Do not promote a maturity mark from source presence alone; verify tests and packed exports separately.
