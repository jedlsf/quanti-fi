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
| CFO / Finance Director | BusinessFinance, CorporateFinance, StartupFinance, SaaSEconomics, TimeValueOfMoney, LoansAndCredit, Valuation, RiskManagement, CostAccounting | Integrated budgeting and three-statement forecasting, treasury/FX/liquidity, management reporting, capital allocation and planning scenarios (working-capital cycle and period-driver forecast formulas now available) |
| Accountant / Controller | Accounting, CostAccounting, Tax, LoansAndCredit, FixedIncome | Journal/ledger and close workflow, lease accounting, foreign-currency translation, consolidation, deferred-tax recognition/offsetting and standards-specific reporting (selected inventory, impairment and deferred-tax measurement arithmetic now available) |
| Investment Analyst | Valuation, EquityMarkets, FixedIncome, Derivatives, Investment, CorporateFinance, RiskManagement | Credit analysis/spreads, security/event adjustments, detailed statement-quality analysis and specialist instrument coverage (DuPont, P/B, P/S, EV/EBITDA and EV/revenue arithmetic plus single-period Brinson-Fachler attribution now available) |
| Quantitative Finance | Numeric, Statistics, Probability, LinearAlgebra, Solvers, QuantitativeAnalysis, PortfolioManagement, Derivatives, RiskManagement | Time-series estimation/forecasting, robust statistical inference, stochastic volatility/jump models, parameter calibration, conditional/independence backtesting, stability diagnostics and advanced constrained optimization (rolling statistics, autocorrelation, EWMA and unconditional VaR coverage diagnostics now available) |
| Investor / Portfolio Manager | Investment, PortfolioManagement, Valuation, EquityMarkets, FixedIncome, Derivatives, RiskManagement | Multi-period and long/short performance attribution, investment-policy constraints, liability-driven investing, multi-asset allocation, liquidity/concentration models and standardized performance reporting (single-period Brinson-Fachler attribution now available) |
| Startup Entrepreneur | StartupFinance, SaaSEconomics, BusinessFinance, Pricing, CostAccounting, Accounting, CorporateFinance | Integrated projections, scenario-based hiring/cash plans, financing instruments (SAFEs/convertibles/options), cohort cash economics, tax/accounting edge cases and management reporting (working-capital day drivers now available) |

## Reusable foundations shared by all profiles

| Foundation | Current baseline | Phase 9 change | Follow-on work |
|---|---|---|---|
| Numeric precision | Isolated Decimal, decimal input normalization, MajikMoney adapters | Public `/numeric` entrypoint | Precision budgets, interval/error bounds, additional numeric domains |
| Units and dimensions | No general physical quantity model | SI base dimensions, unit definitions, conversions, affine-temperature handling and quantity operations | Broader units catalogue, derived systems and domain-specific measurement |
| Statistics | Mean, median, variance, standard deviation, quantile, covariance, correlation | Sums/extrema, means, MAD, skewness, kurtosis, z-score | Robust statistics, inference, estimation, richer time-series models and forecasting |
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


## Phase 11 selected additions and maturity interpretation

The Phase 11 audit retains the 18 existing financial-domain façades and adds formula methods to their existing owners. The following formula families now have named public methods, formula-catalogue entries, source references and focused tests:

| Domain | Added formula families | Main professional workflow supported |
|---|---|---|
| Accounting | IAS 2 lower of cost and NRV; IAS 36 recoverable amount and capped reversal; IAS 12 separate DTA/DTL measurement | Selected inventory, impairment and deferred-tax measurement arithmetic |
| CostAccounting | FIFO issue costing; periodic weighted-average issue costing | Reproducible inventory cost-flow calculations |
| BusinessFinance | DSO/DIO/DPO and cash-conversion cycle; period-driver working-capital forecast | Liquidity and operating-cycle planning |
| Investment | Three-factor DuPont ROE decomposition | Financial-statement and return-driver analysis |
| EquityMarkets | P/B and P/S | Equity trading-multiple calculations |
| Valuation | EV/EBITDA and EV/revenue | Enterprise-value trading multiples |
| PortfolioManagement | Single-period Brinson-Fachler attribution | Allocation, selection and interaction analysis |
| QuantitativeAnalysis | Rolling statistics and lagged autocorrelation | Basic time-series diagnostics |
| RiskManagement | EWMA volatility and Kupiec unconditional-coverage VaR backtest | Volatility estimation and exception-frequency diagnostics |

Maturity marks in the domain baseline are intentionally unchanged. The additions close selected formula gaps, not entire professional workflows. Test files are authored, but execution, typecheck, package build and packed-package verification remain open; formulas are not marked Validated on source presence alone.

### Explicit Phase 11 deferrals

- Lease accounting, foreign-currency translation, consolidation, journal/ledger/period-close and complete standards-specific financial reporting remain accounting-engine responsibilities.
- Deferred-tax recognition probability, tax-loss/credit carryforwards, uncertain tax positions, rate changes and offsetting require detailed jurisdictional and policy inputs.
- Integrated budgeting and three-statement scenarios require typed model composition, dependency management and cash-flow workflow support beyond the period-level working-capital formulas.
- Full IFRS 9 expected credit loss and detailed credit-spread/issuer-risk models require validated PD/LGD/EAD data and methodology.
- Multi-period, geometric, currency and long/short attribution remain deferred beyond the explicit single-period Brinson-Fachler contract.
- Stochastic-volatility/jump models, parameter calibration, advanced constrained optimization and conditional/independence VaR backtesting require separately validated numerical methods.
- The older proposal for StochasticCalculus and FundManagement empty domain scaffolds is deferred from Phase 11. StochasticCalculus needs a validated process/SDE method contract beyond the current QuantitativeAnalysis GBM simulation; FundManagement needs defined NAV/unitization and contractual fee mechanics before a dedicated subpath is justified.

The matrix remains a planning and evidence tool. It is not a certification, implementation-readiness score or statement of legal/regulatory compliance.
