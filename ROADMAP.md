# QuantiFi Roadmap

This is the canonical root roadmap for QuantiFi as the universal mathematical/root SDK. It sequences reusable foundations, general formula families, professional/industry formula domains, and consuming-engine integration. It is a delivery order, not a reduction of the formula scope in docs/FORMULA_CATALOG.md.

## Phase 0 — Repository and package foundation

- [x] Establish the TypeScript ESM package @thezelijah/quanti-fi.
- [x] Establish strict compiler settings, Vitest, build scripts, and package verification.
- [x] Establish QuantiFi root façade and root/domain barrel conventions.
- [x] Establish shared error, input, result, validation, and numeric contracts.
- [x] Declare direct runtime dependencies on Majik Money and Decimal.js.
- [x] Confirm money conversion and precision boundaries with Majik Money 2.2.x.
- [x] Add the initial formula coverage and documentation process.
- [x] Create placeholder classes and public barrels for all 18 formula domains.
- [x] Add cross-cutting tax and utils public subpath scaffolds.
- [x] Add root CHECKLIST.md, ROADMAP.md, MASTERPLAN.md, and the pull-request template.
- [x] Generate and track package-lock.json.

**Exit criteria:** Package metadata, source entrypoints, shared contracts, and test/package-verification configuration are implemented. Run npm run check and packed-package verification before treating the phase as fully validated.

## Phase 1 — Shared mathematical kernel and utilities

- [x] Decimal input normalization and isolated Decimal context.
- [x] MajikMoney-to-Decimal and Decimal-to-MajikMoney adapters.
- [x] Shared validation and typed errors.
- [x] Rate/period primitives and compounding conventions.
- [x] Date-only handling and foundational day-count utilities.
- [x] Cash-flow series, aggregation, and timeline primitives.
- [x] Root solvers and convergence diagnostics.
- [x] Statistical, probability, and linear-algebra foundations.
- [x] Shared modelling primitives for periods, assumptions, forecasts, and scenarios.
- [x] Typed src/core/utils/index.ts builders, parsers, inspectors, migrations, and upgrades.
- [x] Add focused unit and boundary tests for every implemented shared primitive.

**Exit criteria:** The shared source modules and focused tests are in place. The full npm validation sequence and packed-package check still need to run; no domain should duplicate these shared algorithms.

## Phase 1.5 — Tax profiles, contexts, and shared tax engine

- [x] Implement the dedicated src/core/tax/ module and public Tax, TaxProfile, and TaxContext APIs.
- [x] Define immutable, versioned, caller-owned tax profiles with optional jurisdiction and source metadata.
- [x] Add defensive profile snapshots and copy-on-write rule/metadata updates.
- [x] Define reusable immutable calculation contexts with explicit default effective-date handling and no implicit clock, locale, or location lookup.
- [x] Implement deterministic rule resolution by stable rule ID and effective date; reject duplicate versions, overlapping windows, ambiguous matches, unmatched dates, and missing required dates.
- [x] Implement percentage and progressive marginal rules using QuantiFi's isolated Decimal context and MajikMoney currency boundaries.
- [x] Keep treatment metadata separate from price inclusivity and from formula-specific handling of taxable bases/results.
- [x] Expose the module through @thezelijah/quanti-fi/tax, named root exports, and QuantiFi.Tax.
- [x] Add focused tests for profile immutability, context reuse, date resolution, overrides, progressive brackets, zero/negative bases, and currency validation.
- [ ] Run npm run check and packed-package verification in a clean environment before treating Phase 1.5 as validated.

**Later domain integration (not a Phase 1.5 engine blocker):**
- [x] Integrate explicit TaxApplication into tax-aware Pricing methods, with additive treatment required for tax-added price components.
- [ ] Integrate explicit TaxApplication into supported CorporateFinance and Valuation methods as those domains are implemented.
- [ ] Add tax support only to additional formulas with an explicit taxable base and documented treatment; do not add meaningless tax parameters to unrelated methods.

**Phase 1.5 implementation exit criteria:** A caller can create one immutable profile/context and reuse it across independent tax calculations; each calculation selects exactly one rule; rule selection is deterministic; no global tax state, implicit statutory defaults, clock, location, or automatic all-rules application exists. The final repository validation command remains a release gate.

## Phase 2 — Basic finance and time value of money

Domains: BasicFinance and TimeValueOfMoney.

- [x] Implement percentage amounts/change, ratios, profit margin, and absolute/relative growth.
- [x] Implement simple/compound growth, CAGR, discount factors, inflation adjustment, and exact Fisher real/nominal rates.
- [x] Expose nominal/effective/periodic/continuous rate conversions through the BasicFinance façade.
- [x] Implement single-cash-flow PV/FV, ordinary and due annuities, deferred annuity PV, perpetuities, growing annuities/perpetuities, and continuous compounding.
- [x] Implement periodic NPV and dated XNPV with explicit date/day-count conventions.
- [x] Implement bounded IRR/XIRR candidate scanning with root diagnostics and explicit multiple/no-root/non-convergence statuses.
- [x] Implement MIRR with explicit finance and reinvestment rates.
- [x] Preserve MajikMoney currency outputs and isolated Decimal intermediates; include period zero and explicit signed cash-flow conventions.
- [x] Add focused reference/boundary tests, public API coverage, formula IDs, and JSDoc.
- [ ] Execute focused Phase 2 tests and the full npm run check.
- [ ] Verify /basic-finance, /time-value, root, and declaration exports from the packed package.

**Implementation status:** Phase 2 formula source, tests, JSDoc, and formula-catalogue records are present. This does not mean the test suite or package build has been validated.

**Exit criteria:** Periodic and date-based cash-flow timing is explicit; currency outputs preserve intermediate precision; solver failures and multiple-root behavior are tested successfully; and the full clean-environment validation and packed-package verification pass.

## Phase 3 — Loans, credit, and accounting mathematics

Domains: LoansAndCredit and Accounting.

- [x] Implement level-payment calculations, zero-rate behavior, and explicit regular-period amortization schedules.
- [x] Reconcile opening balance, rounded interest, payment, principal reduction, closing balance, total principal, total interest, and contractual balloon balances.
- [x] Implement remaining balance, payoff totals, and actual-date simple accrued interest with explicit day-count.
- [x] Keep nominal annual rate and effective annual rate distinct.
- [x] Add separately named US closed-end Regulation Z regular-payment APR and Philippine BSP bank EIR cash-flow calculations; preserve jurisdiction/method metadata and documented limits.
- [x] Add LTV, DSCR, and a clearly labelled simplified PD × LGD × EAD loss estimate (not a full IFRS 9 ECL model).
- [x] Implement straight-line, declining-balance, double-declining, sum-of-years-digits, and units-of-production depreciation.
- [x] Implement finite-life intangible amortization; indefinite-life assets are not amortized by this arithmetic helper.
- [x] Implement expense/revenue accrual arithmetic, straight-line prepayment/deferred recognition slices, net and operating working capital, current/quick ratios, and basic EPS.
- [x] Implement typed income statement arithmetic, balance-sheet equation reconciliation, indirect operating cash-flow arithmetic, cash-flow statement totals, and a simplified amortized-cost roll-forward.
- [x] Add public types, complete method JSDoc, stable formula IDs/source references, domain exports, focused tests, and public API coverage.
- [ ] Execute the focused LoansAndCredit and Accounting test files; resolve all failures.
- [ ] Run the full npm run check and packed-package verification for both domain entrypoints.

**Rounding and timing contract:** Interest is rounded at each amortization-row currency boundary. Derived level-payment schedules adjust the final installment to clear the rounded balance; caller-supplied contractual payments remain unchanged and any residual is exposed as a balloon. Dated interest requires explicit dates and day-count. No irregular-period US APR schedule or inferred accounting recognition convention is provided.

**Regulatory/accounting boundary:** US Regulation Z APR and Philippine BSP bank EIR remain separate jurisdiction-labelled methods with limited explicit inputs. The Philippine EIR method solves the caller-supplied dated cash flows and does not decide regulatory coverage or finance-charge inclusions. Statement and accrual methods are arithmetic over caller-classified inputs and do not certify IFRS/PFRS/US GAAP compliance.

**Exit criteria:** schedules reconcile to principal and interest totals under documented rounding rules; dates and accrual conventions are explicit; jurisdiction-specific rates remain distinct; accounting results are reproducible from typed caller inputs; focused tests, full validation, and packed-package checks pass.

## Phase 4 — Business finance, pricing, and cost accounting

Domains: BusinessFinance, Pricing, and CostAccounting.

### BusinessFinance
- [x] Revenue and expense totals.
- [x] Gross, operating, and net profit plus distinct gross/operating/net margins.
- [x] Contribution amount, contribution margin ratio, and contribution per unit.
- [x] Break-even units/revenue, target-profit units, degree of operating leverage, revenue growth, and expense ratios.
- [x] Explicit after-tax profit using the shared Tax engine, caller-selected taxable base, and TaxApplication.

### Pricing
- [x] Cost-plus pricing and markup/margin conversions; never conflate markup on cost with margin on selling price.
- [x] Target gross-margin and target contribution-margin prices.
- [x] Single and sequential stacked discounts.
- [x] Explicit tax-exclusive components and reconciled tax-inclusive decomposition.
- [x] All-units and graduated tier/volume pricing.
- [x] Point and midpoint/arc price elasticity with signed results.
- [x] Linear-demand revenue maximum and assumption-driven value-based pricing.

### CostAccounting
- [x] Periodic COGS and explicit direct/indirect plus fixed/variable/mixed classifications.
- [x] Variable/mixed cost calculations and single-product cost-volume-profit analysis.
- [x] Proportional overhead allocation with currency-rounding reconciliation.
- [x] Absorption costing and activity-based costing from explicit cost pools and drivers.
- [x] Standard costing, favorable/unfavorable variance, batch/unit costing, and allocated service/product unit cost.

### API, tests, and documentation
- [x] Add public input/result types, stable formula IDs, JSDoc, existing domain subpath exports, and root API coverage.
- [x] Add focused reference/boundary tests for the three domains.
- [x] Update the formula catalogue, checklist, masterplan, README, design, and implementation plan.
- [ ] Execute focused Phase 4 tests and resolve all failures.
- [ ] Run npm run check and packed-package verification for root and all three Phase 4 subpaths.

**Implementation status:** Phase 4 formula implementations and focused test files are present. The test suites, full check sequence, and packed-package verification have not been executed in this session.

**Tax boundary:** Tax-sensitive pricing and after-tax profit require explicit TaxApplication and caller-selected taxable bases. Tax-added price components require an explicitly additive tax treatment. The tax engine does not infer taxability, rates, jurisdiction, inclusivity, or reporting treatment.

**Costing boundary:** Classification, relevant range, allocation bases, activity drivers, and standard-cost assumptions are caller-owned. The calculations do not select inventory policy or certify financial-reporting compliance.

**Exit criteria:** Markup and margin remain distinct; sequential discounts, tax components, contribution/CVP, overhead, ABC, and per-unit costs reconcile using shared MajikMoney/Decimal primitives; focused tests, full validation, and packed-package checks pass.

## Phase 5 — Startup finance, SaaS economics, and corporate finance

Domains: StartupFinance, SaaSEconomics, and CorporateFinance.

### StartupFinance
- [x] Calculate gross, net, and average cash burn from caller-selected cash inflows/outflows.
- [x] Provide constant-burn runway with explicit reserve and no-burn/cash-generative statuses.
- [x] Build period cash forecasts with opening/closing balances, reserve shortfall, minimum projected cash, and maximum cumulative funding need.
- [x] Calculate time-varying runway from a supplied forecast horizon.
- [x] Calculate pre-/post-money funding-round ownership and a simple pro forma cap table from fully diluted shares.
- [ ] Extend dilution for SAFE/convertible/option-pool instruments only in a separately specified scope.

### SaaSEconomics
- [x] Normalize explicitly classified recurring items to MRR from billing intervals in months.
- [x] Separate annualized run-rate ARR from annual recurring contract value.
- [x] Reconcile new, expansion, reactivation, contraction, and churned MRR; forecast MRR by period.
- [x] Calculate ARPA/ARPU, customer churn, gross MRR churn, GRR, NRR, and fixed-cohort retention.
- [x] Calculate CAC, simplified churn-ratio LTV, discounted cohort LTV, and CAC payback from contribution margin.
- [ ] Add additional named SaaS metric profiles and usage-based/contracted revenue variants only when separately defined.

### CorporateFinance
- [x] Calculate CAPM cost of equity and explicitly supplied after-tax debt cost.
- [x] Calculate debt/equity/preferred-equity weights from market values and WACC.
- [x] Calculate debt-to-equity and debt-to-capital ratios plus Hamada-style beta transformations.
- [x] Calculate periodic project NPV with explicit period-zero cash flow and rate per period.
- [x] Compare debt and equity component costs without choosing a financing structure.
- [ ] Add jurisdiction-specific statutory and instrument-level tax deductibility only with separately researched formula variants.

### API, tests, and documentation
- [x] Add typed input/result contracts, JSDoc, stable formula IDs, and existing root/domain exports.
- [x] Add focused tests for all three domains and public root/barrel API coverage.
- [x] Update the formula catalogue, project checklist, masterplan, README, and Phase 5 design/plan documents.
- [ ] Execute focused Phase 5 tests and resolve failures.
- [ ] Run npm run check.
- [ ] Verify root and all three Phase 5 subpaths from the packed package.

**Implementation status:** Phase 5 source contracts, static formula façades, and focused test files are present. No Phase 5 test, typecheck, build, or packed-package command was executed in this implementation session; all verification gates remain open.

**Definition boundaries:** Startup periods and burn composition are caller-defined. Constant-burn runway is an approximation and reports no finite runway when burn is zero or negative. Forecast runway and funding requirement use supplied period-end cash balances and a caller-selected reserve. Initial dilution assumes a simple priced common-equity round; it does not convert SAFEs, notes, warrants, options, or preferences.

**SaaS boundary:** MRR inputs are pre-classified recurring contract amounts normalized by billing interval in months. Tax, one-time fees, credits, delinquency, usage and contract value are not inferred. ARR run rate means 12 × MRR, not annual contract value. GRR excludes expansion; NRR includes only explicit expansion/reactivation and can exceed 100%. CAC attribution, cohort dates and cost pools are caller-owned. Simple LTV is a steady-state churn-ratio approximation; discounted cohort LTV is separate.

**Corporate-finance boundary:** CAPM basis and beta estimation are caller-owned. WACC weights use market values. After-tax debt cost requires explicit no-tax, scalar tax-rate, or TaxApplication inputs; taxability, deductibility and statutory rates are not inferred. Hamada beta is a simplifying assumption-driven method. Project NPV uses caller-supplied periodic cash flows and rates.

**Exit criteria:** Burn and reserve forecasts reconcile period-by-period; round ownership conserves total ownership; SaaS revenue movement/retention metrics reconcile under explicit definitions; WACC weights sum to one with consistent tax assumptions; focused tests, full validation and packed-package exports pass.

## Phase 6 — Investment, equity markets, and valuation

Domains: Investment, EquityMarkets, and Valuation.

Deliver investment and risk-adjusted returns, stock/dividend/volatility metrics, multiples, DCF, FCFF/FCFE, DDM, comparables, and terminal value.

**Implementation status:** Phase 6 domain façades, typed formulas, JSDoc, focused test files, and root/domain API assertions are present on the Phase 6 feature branch. Test execution, full typecheck/build, and packed-package verification remain pending.

- [x] Implement Investment return calculations and risk-adjusted performance ratios.
- [x] Implement EquityMarkets capitalization, price/dividend/EPS/multiple, volatility, and beta metrics.
- [x] Implement Valuation NOPAT, FCFF/FCFE, terminal values, DCF, DDM, comparables, EV-to-equity bridge, and per-share arithmetic.
- [x] Preserve MajikMoney, isolated Decimal precision, explicit TaxApplication, date/day-count, and period conventions.
- [x] Add focused domain tests and root/domain public API coverage.
- [ ] Execute focused Investment, EquityMarkets, Valuation, and public API tests.
- [ ] Run npm run check from a clean dependency-installed checkout.
- [ ] Verify root, /investment, /equity-markets, and /valuation from the packed package.

**Exit criteria:** enterprise/equity value boundaries, cash-flow definitions, valuation dates, discount rates, and terminal assumptions are explicit. Phase 6 is merge-ready only after focused tests, full checks, and packed-package verification pass.

## Phase 7 — Fixed income and derivatives

Domains: FixedIncome and Derivatives.

**Implementation status:** FixedIncome and Derivatives now have typed public contracts, formula implementations, method-level JSDoc, domain barrels, focused reference/boundary tests, and root/façade API coverage. Typecheck, test execution, build, and packed-package verification remain pending.

### FixedIncome
- [x] Generate coupon/principal flows from explicit coupon periods, day-count convention, and optional principal repayments.
- [x] Calculate coupon accrual/accrued interest, current yield, signed discount/premium, and clean/dirty bond prices.
- [x] Solve YTM and caller-supplied YTC schedules with explicit quote basis and convergence/residual diagnostics.
- [x] Evaluate caller-supplied redemption scenarios and select the lowest converged yield-to-worst.
- [x] Calculate Macaulay/modified duration, analytical convexity, and first-order DV01.
- [x] Create caller-supplied discount curves with linear-zero, linear-DF, and log-linear-DF interpolation; calculate dated discount factors, zero rates, and forward rates.
- [x] Reuse shared DateOnly, yearFraction, Decimal, currency, and bisection primitives.

### Derivatives
- [x] Calculate forward and deterministic-rate futures prices with continuous carry or explicit known discrete distributions, plus long/short expiry payoffs.
- [x] Separate option intrinsic and time value from a supplied market premium.
- [x] Implement European Black-Scholes-Merton price, d1/d2, delta, gamma, theta, vega, and rho.
- [x] Solve bounded BSM implied volatility with model repricing residual and convergence diagnostics.
- [x] Implement seeded risk-neutral Monte Carlo European-option pricing with reproducible paths, antithetic variates, and a standard-error estimate.
- [x] Implement European/American Cox-Ross-Rubinstein binomial pricing with bounded step count.
- [x] Calculate European put-call-parity residuals and caller-scheduled fixed/floating swap-leg PVs and par swap rate.
- [x] Add focused domain and root/façade public API tests.
- [x] Update formula catalogue, research implementation notes, README, masterplan, design, and implementation plan.
- [ ] Execute focused FixedIncome, Derivatives, and public API test files; resolve failures.
- [ ] Run npm run check from a clean dependency-installed checkout.
- [ ] Verify root, /fixed-income, and /derivatives from the packed package.

**Convention boundaries:** Coupon schedules, settlement dates, day counts, compounding, clean/dirty quote basis, yield bounds, curve nodes/interpolation, market quotes, volatility, dividends, exercise style, swap fixings, accrual fractions, discount factors, and scenario schedules are explicit inputs. QuantiFi does not infer a market calendar, holiday adjustment, stub schedule, market data, curve bootstrap, volatility surface, collateral framework, or execution quote.

**Exit criteria:** day-count, compounding, settlement, curve, and instrument conventions are selectable and covered by independent reference and invariant tests. Phase 7 is merge-ready only after focused tests, full checks, and packed-package verification pass.

## Phase 8 — Quantitative analysis, portfolio management, and risk

Domains: QuantitativeAnalysis, PortfolioManagement, and RiskManagement.

### QuantitativeAnalysis
- [x] Add Bernoulli/lognormal density methods and share the existing binomial, Poisson, and approximate normal distribution primitives.
- [x] Add a bounded standard-normal quantile that reuses the shared CDF and bisection solver.
- [x] Add seeded xorshift32 uniform and Box-Muller normal sequences; document that this is simulation randomness, not cryptographic randomness.
- [x] Add Monte Carlo estimator diagnostics and seeded geometric Brownian motion terminal simulations with optional antithetic paths.
- [x] Add column-pivoted modified Gram-Schmidt QR ordinary least squares, rank checks, residuals, and fit statistics.
- [x] Add trapezoidal integration for tabulated observations and bounded golden-section scalar minimization.

### PortfolioManagement
- [x] Add weighted/expected portfolio returns and sample/population covariance and correlation matrices.
- [x] Add variance, volatility, tracking error, beta, diversification ratio, and component/marginal risk contributions.
- [x] Add fully invested box-constrained minimum-variance allocation with projected-gradient convergence diagnostics.
- [x] Add a sampled mean-variance utility frontier at explicit risk-aversion levels.

### RiskManagement
- [x] Add historical, normal-parametric, and simulation-based VaR with explicit estimator labels and currency-aware values.
- [x] Add empirical quantile-integral expected shortfall with fractional boundary observation mass.
- [x] Add maximum drawdown, target downside deviation, one-factor sensitivity, linear stress tests, and named scenario analysis.

### API, tests, and documentation
- [x] Add typed public contracts, stable formula IDs, source references, complete method JSDoc, and domain barrels.
- [x] Add focused reference, boundary, invariant, determinism, and root/domain API tests.
- [x] Update the formula catalogue, research notes, README, masterplan, checklist, design, and implementation plan.
- [ ] Run focused tests and public API tests; resolve failures.
- [ ] Run the full npm run check sequence.
- [ ] Verify root and all three Phase 8 subpaths from the packed artifact.

**Convention boundaries:** Return observations are aligned by caller; covariance estimator and sample periodicity are explicit. Portfolio weight bounds must admit a fully invested solution. The frontier is a deterministic sample of constrained mean-variance utility optima at supplied risk-aversion levels, not an exhaustive target-return frontier. GBM is a model assumption; path evolution uses binary64 and deterministic non-cryptographic PRNG draws. OLS rejects rank-deficient designs. VaR method and loss currency are explicit; simulation VaR consumes caller-generated monetary losses. Expected shortfall uses the quantile-integral discrete-tail definition. Stress tests are first-order linear calculations using caller-owned exposures and shocks; nonlinear valuation, market data, Basel capital treatment, and risk aggregation are not inferred.

**Exit criteria:** numerical methods document approximation/seed/convergence behavior; portfolio constraints and covariance invariants are tested; VaR and expected shortfall use distinct, labelled estimators and aligned conventions; full validation and packed-subpath checks pass.

## Phase 9 — Universal mathematical foundations

**Architecture goal:** QuantiFi is the universal/root mathematical and calculation SDK for the Majikah ecosystem. The current 18 financial domains remain a first professional formula collection built on reusable foundations. Higher-level industry engines consume QuantiFi; QuantiFi does not depend on those engines.

### Architecture and public API
- [x] Define the layered architecture: numeric primitives → universal mathematical foundations → reusable formula families → professional/industry formula domains → separate industry engines.
- [x] Define four maturity levels: Foundational, Operational, Analytical, and Advanced/Specialized.
- [x] Publish explicit foundation subpaths for numeric, statistics, probability, linear algebra, solvers, units, calculus, interpolation, optimization, curves, dates, rates, cash-flow, and modeling.
- [x] Expose readonly foundation namespaces through the QuantiFi static namespace.
- [x] Preserve the current financial domain classes, methods, root exports, MajikMoney boundary, and Decimal context.

### Universal mathematical foundations
- [x] Add immutable SI unit definitions, dimensions, physical quantities, conversion, compatible addition/subtraction, and compound-unit arithmetic.
- [x] Add Decimal-based five-point numerical first/second derivatives.
- [x] Add numerical trapezoidal and Simpson 1/3 integration for scalar functions and tabulated samples.
- [x] Add linear and log-linear interpolation with explicit error/linear/flat extrapolation policies.
- [x] Activate the generic immutable Curve abstraction over shared interpolation primitives.
- [x] Add reusable bounded golden-section minimization/maximization with final bracket and convergence diagnostics.
- [x] Move Bernoulli/lognormal and standard-normal quantile calculations into shared probability functions; retain QuantitativeAnalysis wrappers.
- [x] Move the reusable tabulated trapezoid and bounded minimizer implementations into shared calculus/optimization modules; retain QuantitativeAnalysis wrappers.
- [x] Expand descriptive statistics with extrema, sum/range, geometric/harmonic means, mean absolute deviation, skewness, excess kurtosis, and z-score.
- [x] Expand probability with uniform/exponential density/CDF and binomial/Poisson cumulative probability.
- [x] Expand vector/matrix foundations with vector operations/norms, matrix arithmetic/trace/rank, and positive-definite Cholesky decomposition.
- [x] Add focused tests for each new reusable foundation and compatibility wrappers.

### Documentation and formula governance
- [x] Add the universal mathematical SDK architecture document and professional coverage matrix.
- [x] Add Phase 9 design and implementation plan.
- [x] Update the formula catalogue, research notes, README, MASTERPLAN, ROADMAP, and CHECKLIST.
- [ ] Execute all focused Phase 9 test files and public API tests; resolve failures.
- [ ] Run `npm run check` from a clean dependency-installed checkout.
- [ ] Verify all explicit foundation subpaths, declarations, root exports, and QuantiFi namespaces from the packed artifact.
- [ ] Perform whole-branch review before merge.

**Modeling and numerical boundaries:** QuantiFi Decimal remains the shared scalar engine. MajikMoney remains the only currency abstraction; physical dimensions are not currency. Unit conversion is explicit, affine temperature units cannot be composed multiplicatively, calculus and interpolation are numerical approximations, Simpson integration requires even intervals, and optimization assumes a unimodal objective on an explicit bounded interval. The generic Curve does not perform curve calibration or market-data retrieval. The Cholesky routine requires a symmetric positive-definite matrix. The generic API does not imply that every physical unit, probability distribution, mathematical formula, or industry specialty is already implemented.

**Exit criteria:** foundation subpaths and root namespaces are explicit and package-verified; numerical conventions and failure behavior are documented; tests pass against analytic/reference values; existing financial-domain signatures remain compatible.

## Phase 10 — General mathematical formula catalogue expansion

- [x] Add shared real arithmetic: absolute value, real powers, square/nth roots, exponentials, natural/common/arbitrary-base logarithms and documented decimal rounding.
- [x] Add algebra: degenerate-aware linear equations, real quadratic equations with stable root calculation, and polynomial evaluation/addition/subtraction/multiplication.
- [x] Add exact combinatorics: factorial, nPr, nCr, ordered/unordered selection with repetition, bounded work and bigint results.
- [x] Preserve the existing `Probability.combinations` export by delegating it to the canonical Combinatorics implementation.
- [x] Add number theory: signed remainder, Euclidean modulo, bigint GCD/LCM, divisibility, modular exponentiation/congruence, arithmetic and geometric sequences.
- [x] Add common planar/solid geometry and planar coordinate formulas with dimension/unit conventions and geometric-domain validation.
- [x] Add trigonometric/inverse trigonometric functions, explicit radians/degrees, atan2, law of cosines and included-angle triangle area.
- [x] Extend the existing `/rates` namespace with generic unit rate and average rate of change; preserve Phase 9 nominal/effective/periodic/continuous conversions and compounding without duplicating them.
- [x] Evaluate graph/network and tensor/vector-calculus candidates; defer them because no bounded, cross-industry core contract was justified for this phase. Revisit with concrete consumer requirements.
- [x] Add stable catalogue IDs, authoritative mathematical references, focused boundary/reference tests, root namespaces and six explicit package subpaths.
- [ ] Execute focused Phase 10 tests and public API/package tests; resolve all failures.
- [ ] Run `npm run typecheck`, `npm test`, `npm run build`, and `npm run verify:package`.
- [ ] Verify runtime and declaration imports from the packed package and complete whole-branch review.

**Implementation status:** Six reusable mathematical families, tests, documentation, package exports and namespace references are authored on the feature branch. Validation and packed-package checks have not been executed in this implementation environment and remain merge gates.

**Exit criteria:** each selected family has a documented definition, explicit input/output conventions, source references, typed domain validation, tests and a justified shared-layer location. Phase 10 is not a claim to provide complex arithmetic, symbolic computation, arbitrary graph algorithms, tensor calculus or a comprehensive mathematics system.

## Phase 11 — Professional and industry formula-domain completion

- [x] Audit all 18 existing financial domains against the professional coverage matrix, formula catalogue, research guide and four maturity levels.
- [x] Prioritize gaps by real workflow coverage across CFO, Accountant/Controller, Investment Analyst, Quantitative Finance, Investor/Portfolio Manager and Startup Entrepreneur profiles.
- [x] Add explicitly scoped IAS 2/12/36 measurement arithmetic and IAS 2 inventory-costing formulas; defer lease, foreign-currency, consolidation and complete reporting policies to accounting engines.
- [x] Add reusable cash-conversion-cycle and period-level working-capital forecast drivers; defer integrated liquidity, budgeting and three-statement models to the modelling/finance layer.
- [x] Add DuPont, selected equity/enterprise multiples and single-period Brinson-Fachler attribution; defer broader credit and multi-period attribution methods.
- [x] Add rolling statistics, autocorrelation, EWMA volatility and unconditional VaR coverage diagnostics; defer model calibration, advanced optimization and conditional/independence backtesting pending validated methods.
- [x] Research and scope further industry formula families only where they are reusable and belong in the shared calculation SDK.

**Implementation status:** Selected formula gaps are implemented in their existing domain façades, with formula IDs, source references, focused tests and catalogue entries. Remaining work is validation; no legal, accounting-standard or regulatory compliance claim is made.

**Deferred domain-boundary proposal:** The older pre-Phase 2 proposal for empty StochasticCalculus and FundManagement facades remains a separate, unchecked design task. It is not part of Phase 11: StochasticCalculus needs validated process/SDE contracts beyond the existing GBM simulation, while FundManagement needs a concrete NAV, unitization and contractual-fee model. No empty domains or additional package subpaths are introduced by this phase.

**Exit criteria:** selected professional formula gaps are explicitly implemented or deferred with rationale; the coverage matrix is supported by formula-level catalogue entries and tests. This is not a claim of legal, accounting-standard or regulatory compliance.

## Phase 12 — Cross-domain models and industry-engine integration

- [x] Build reusable finance/accounting, commerce/product/service, subscription/SaaS and investment/quantitative consumer examples from existing shared primitives and domain formulas.
- [x] Add end-to-end integration tests for startup runway, SaaS forecasts, pricing/cost, loan amortization, FCFF DCF, dated bond cash flows and portfolio risk.
- [x] Demonstrate consumer-side imports through the public QuantiFi package entrypoint without adding consumer-engine dependencies to QuantiFi.
- [x] Add an architecture guard that rejects downstream Majik Product, Majik Service and Majik Subscription packages in QuantiFi dependency sections or source imports.
- [x] Add compile-time and runtime integration coverage using the published MajikMoney dependency (lockfile resolution: 2.2.0).

**Implementation status:** consumer examples, integration tests, dependency-direction guard, and documentation are authored. Run `npm run check` from a clean dependency-installed checkout to execute them before merge.

**Exit criteria:** runnable examples demonstrate cross-domain composition; end-to-end tests cover the seven named workflows; the public QuantiFi import surface and MajikMoney contract are used by consumers; dependency direction is automatically guarded.

## Phase 13 — Validation, documentation and release readiness

- [ ] Run focused tests for each foundation and professional domain.
- [ ] Run complete typecheck, Vitest, build and package verification from a clean install.
- [ ] Verify every explicit package subpath from the packed tarball, including runtime and declaration imports.
- [ ] Complete API reference, migration, conventions, numerical-accuracy notes and examples.
- [ ] Review dependency compatibility, licensing, supported Node.js versions and package metadata.
- [ ] Perform final whole-package code and architecture review.

**Exit criteria:** all included formulas have catalogue IDs, source references, JSDoc and appropriate reference/boundary/invariant tests; full validation and packed-package imports pass; release limitations are explicit.

## Formula research and evidence gate

- [ ] Maintain a source register for general mathematical references, numerical analysis, statistics, probability, units and domain-specific professional formulas.
- [ ] Separate primary standards/specifications from secondary explanatory material and community examples.
- [ ] Approve formula variants, variables, units, estimator conventions, numerical accuracy and jurisdiction/standard assumptions before implementation.
- [ ] Require independent reference values, invariants and stable catalogue IDs for implemented formulas.
- [ ] Record explicit non-goals and deferrals when a formula has multiple valid conventions or requires external policy/data.

**Exit criteria:** formula research and conventions are reviewable; no implementation relies on a formula name alone or hides an assumption.

## Cross-phase release gates

A formula or domain cannot move to complete until the formula catalogue entry, JSDoc, tests, public export, and package verification are all satisfied. A green typecheck alone is not completion.

The initial implementation should prioritize reliable financial foundations and useful business-finance coverage. Advanced models must build on the same shared contracts rather than introducing separate money, rate, cash-flow, date, or numerical conventions. CHECKLIST.md tracks completion; MASTERPLAN.md is the high-level architecture and scope authority.
