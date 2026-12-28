# QuantiFi Formula Coverage Catalogue

This catalogue defines the initial functional scope. Every item begins as **Planned**. A formula moves to **Implemented** only when its implementation, JSDoc, tests, and public export are complete; it moves to **Validated** after reference and invariant tests have been reviewed.

Tax profiles and tax calculation contexts are a shared capability under `src/core/tax/`, exposed through `@thezelijah/quanti-fi/tax`. The initial engine supports caller-defined percentage and progressive marginal rules with explicit version/date selection. They are not a nineteenth formula domain. Domain formulas opt in only where tax is relevant and must identify the selected rule, taxable base, treatment, and pricing basis explicitly.

**Status key:** Planned · In progress · Implemented · Validated · Deferred

| Domain | Class | Formula and model coverage |
|---|---|---|
| Basic financial mathematics | BasicFinance | Percentages; percentage change; ratios; margins as ratios; absolute and relative growth; simple and compound growth; CAGR; nominal/effective rate conversion; discount factors; inflation adjustment; real vs. nominal values and rates. |
| Time value of money | TimeValueOfMoney | Present value; future value; single cash-flow discounting; NPV/XNPV; IRR/XIRR; MIRR; ordinary annuities; annuities due; deferred annuities; perpetuities; growing annuities/perpetuities; continuous compounding; uneven cash-flow valuation. |
| Loans and credit | LoansAndCredit | Payment amount; principal/interest split; amortization schedules; total interest; APR and EAR; nominal/effective rate conversion; accrued interest; balloon payment; early payoff; remaining balance; loan-to-value; debt-service coverage; credit/default probability inputs and loss metrics where supported by explicit assumptions. |
| Accounting mathematics | Accounting | Straight-line, declining-balance, double-declining-balance, sum-of-years-digits, and units-of-production depreciation; intangible amortization; accrual and deferral calculations; prepayments; working capital; current/quick ratios; income statement, balance sheet, and cash-flow statement calculations from typed inputs. |
| Business finance | BusinessFinance | Revenue and expense totals; gross, operating, and net profit; gross/operating/net margins; contribution margin; contribution per unit; break-even volume and revenue; target-profit volume; operating leverage; revenue growth and expense ratios. |
| Pricing | Pricing | Cost-plus pricing; markup vs. margin conversion; target gross-margin price; target contribution price; discounts and stacked discounts; tax-inclusive/exclusive price components using an explicit TaxApplication and caller-defined rule; tier/volume pricing; price elasticity; revenue-maximization inputs; value-based pricing models with explicit reference value and value-capture assumptions. |
| Cost accounting | CostAccounting | COGS; direct/indirect cost classification; fixed/variable/mixed costs; cost-volume-profit; overhead allocation; absorption costing; activity-based costing; standard costing; cost variance; unit and batch costing; allocated cost per service/product unit. |
| Startup finance | StartupFinance | Gross and net burn; historical and projected burn; cash runway; time-varying runway; cash-flow forecast; cash shortfall; funding requirement; minimum cash reserve; funding-round sizing; pre-/post-money valuation inputs; ownership dilution; share issuance and cap-table scenarios. |
| SaaS economics | SaaSEconomics | MRR and ARR; new/expansion/contraction/churned MRR; ARR bridge; ARPA/ARPU; customer and revenue churn; gross and net revenue retention; CAC; LTV variants; gross-margin-adjusted LTV; CAC payback; cohort retention; expansion revenue; subscription revenue forecasts. |
| Corporate finance | CorporateFinance | CAPM; cost of equity; after-tax cost of debt; WACC with an explicit selected tax rule or caller-supplied tax assumption; capital structure weights; leverage; unlevered/beta relevering; capital budgeting; project cash flows; hurdle rates; debt/equity funding comparisons. |
| Valuation | Valuation | DCF; FCFF; FCFE; NOPAT and tax-adjusted cash-flow variants with explicit taxable bases and selected tax assumptions; DDM; enterprise value; equity value; terminal value by Gordon growth and exit multiple; discount-period conventions; comparable-company analysis; trading and transaction multiples; sensitivity tables; scenario valuations. |
| Investment mathematics | Investment | ROI; ROIC; ROE; ROA; holding-period return; annualized return; CAGR; time-weighted return; money-weighted return; dividend return; risk-adjusted returns (Sharpe, Sortino, Treynor, Information ratio, and Jensen's alpha); realized/unrealized return; investment gain/loss; return attribution. |
| Equity markets | EquityMarkets | Share price/market capitalization relationships; EPS; diluted EPS inputs; dividend per share; dividend yield; earnings yield; P/E; P/B; P/S; EV/EBITDA; beta; historical price and return volatility; equity return; split-adjusted price/holding metrics when adjustment inputs are explicit. |
| Bonds and fixed income | FixedIncome | Coupon cash flows; bond price; clean and dirty price; accrued interest; current yield; YTM; YTC; yield-to-worst inputs; discount/premium; duration (Macaulay and modified); convexity; cash-flow schedule; day-count accrual; spot/forward rates; discount and yield curves. |
| Derivatives | Derivatives | Forward and futures payoff/pricing; carry; option payoff; put/call intrinsic and time value; Black-Scholes-Merton European options; Greeks (delta, gamma, theta, vega, rho); put-call parity; implied volatility; swaps and swap cash flows; binomial/tree pricing and numerical methods in later milestones. |
| Portfolio management | PortfolioManagement | Portfolio weights; weighted return; expected return; variance; volatility; covariance; correlation; diversification; tracking error; beta; Sharpe and Sortino ratios; drawdown; risk contribution; efficient frontier; mean-variance and constrained allocation. |
| Quantitative analysis | QuantitativeAnalysis | Descriptive statistics; probability distributions; random variables; sampling; seeded random-number generation; stochastic processes; Monte Carlo simulation; regression; covariance and matrix operations; numerical integration; root finding; optimization and calibration. |
| Risk management | RiskManagement | Historical, parametric, and simulation-based VaR; expected shortfall/CVaR; drawdown; volatility and downside risk; duration/convexity sensitivities; one-factor and multi-factor sensitivity; scenario analysis; stress testing; risk contribution and exposure summaries. |

## Shared modelling capabilities

The following are cross-cutting primitives under src/core/modeling, not duplicate versions of each domain's formulas:

- Period and timeline construction.
- Assumptions and input snapshots.
- Base, upside, downside, and custom scenarios.
- Forecast series and cash-flow projections.
- Sensitivity grids and parameter shocks.
- Model composition and dependency validation.
- Consistent result metadata and calculation diagnostics.

## Cross-cutting Tax capability

The Tax module supplies reusable rules and tax calculations; it does not decide which tax applies to a formula. The following integration points are planned and must remain explicit:

| Domain | Planned tax-aware use | Boundary |
|---|---|---|
| Pricing | Tax-inclusive/exclusive price decomposition and tax-added price | The price basis and selected rule are explicit; inclusive handling is not inferred from a rate alone. |
| Business finance | After-tax profit and net-income calculations | Revenue, deductible costs, taxable base, and tax treatment remain explicit inputs. |
| Startup finance | Tax-related cash-flow assumptions in forecasts | Only caller-provided tax amounts/rules enter projections; do not infer company tax liability. |
| Corporate finance | After-tax cost of debt, WACC tax shield, and tax-sensitive leverage assumptions | Interest deductibility and the applicable marginal/effective rate are explicit assumptions. |
| Valuation | NOPAT, tax-adjusted FCFF, and supported FCFE variants | Tax is applied to the named taxable base; FCFF/FCFE definitions and discount-rate pairing remain explicit. |
| Investment, equity, fixed income, and derivatives | Optional after-tax return, dividend/withholding, yield, or payoff variants | Implement only as separately named or configured formulas with explicit cash-flow, holding-period, and jurisdiction assumptions. |
| Accounting | Explicit tax expense arithmetic where supported | This does not implement deferred-tax accounting or claim IFRS/PFRS/US GAAP compliance. |
| SaaS economics | Gross collection vs. recognized revenue distinctions | Sales/VAT collected on behalf of a taxing authority must not silently be treated as recognized revenue. |
| Loans and credit | Tax/fee treatment only when a named calculation requires it | Do not conflate tax with finance charges or silently include/exclude it from APR/EIR; jurisdictional disclosure methods remain separate. |

Tax-free behavior remains the default when a formula has no tax application. Each tax-aware method must document the taxable base, rule selection, rate basis, calculation date, and how its result affects the formula. A profile's other rules are never auto-applied.

## Formula implementation record

For each public formula, track:

| Field | Required record |
|---|---|
| Identifier | Stable formula identifier, e.g. TVM.NPV.PERIODIC. |
| API | Public class and static method. |
| Definition | Formula and variable definitions in JSDoc. |
| Units | Currency, decimal fraction, years, periods, shares, or other units. |
| Convention | Compounding frequency, cash-flow timing, day count, return definition, or accounting basis. |
| Assumptions | Conditions under which the formula is valid. |
| Precision | Decimal or binary64 path, tolerances, and rounding boundary. |
| Tests | Normal, boundary, error, reference, and invariant test identifiers. |
| Status | Planned, in progress, implemented, validated, or deferred. |

## Important distinctions to preserve

- Margin and markup are not interchangeable.
- APR, nominal annual rate, effective annual rate, and periodic rates are distinct.
- NPV and XNPV use different time models; IRR and XIRR must be distinct.
- Multiple or no IRR roots must be surfaced, not silently hidden.
- Gross margin, contribution margin, operating margin, and net margin are distinct.
- Gross churn, customer/logo churn, net revenue retention, and gross revenue retention are distinct.
- Enterprise value and equity value are distinct.
- Bond clean price and dirty price are distinct.
- Coupon rate, current yield, YTM, YTC, and forward rates are distinct.
- Return volatility and price volatility are not interchangeable without explicit definitions.
- VaR and expected shortfall are different risk measures.
- A value-based pricing model is assumption-driven; there is no single universal value-based pricing formula.
- Default probability, loss given default, and exposure at default are separate credit-risk inputs/metrics.

## Completion policy

No domain is complete because a class exists or a method returns a plausible number. Every public method must be linked to an identifier in this catalogue and have:
1. A documented formula and financial convention.
2. Explicitly typed inputs and outputs.
3. Input validation and deterministic error behavior.
4. Unit and boundary tests.
5. At least one independently checked reference example where applicable.
6. Export coverage from both the domain barrel and package subpath.


## Research traceability

The formula scope is supported by the [QuantiFi Financial Formula Research](./research/FORMULA_RESEARCH.md) and [Source Register](./research/SOURCE_REGISTER.md). Every implementation should cite the relevant source IDs in public JSDoc and link tests to the formula identifier and selected convention.

| Domain | Research source IDs |
|---|---|
| Basic financial mathematics | S01, S15 |
| Time value of money | S01, S02 |
| Loans and credit | S03, S08, S21, S29, S30, S31 |
| Accounting mathematics | S04–S11 |
| Business finance | S06, S07, S09, S12 |
| Pricing | S12, S13, S14 |
| Cost accounting | S06, S14 |
| Startup finance | S09, S27, S28 |
| SaaS economics | S07, S25 |
| Corporate finance | S15, S16, S33 |
| Valuation | S15, S16 |
| Investment mathematics | S01, S17, S33–S36, S39 |
| Equity markets | S11, S15, S16, S23, S33, S39 |
| Bonds and fixed income | S20, S21, S22, S41 |
| Derivatives | S19, S20, S21, S37, S40, S41 |
| Portfolio management | S17, S18, S32–S36, S39 |
| Quantitative analysis | S18, S23, S24, S32, S38–S41 |
| Risk management | S23, S24, S26, S35, S36, S38, S39 |

Research tiers and applicability are documented in the source register. Practitioner sources (especially SaaS and startup operating metrics) are methodologies, not universal standards. Regulatory source IDs must not be used outside their stated jurisdiction.
