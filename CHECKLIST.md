# QuantiFi Project Checklist

The Masterplan defines architecture and boundaries; ROADMAP.md defines delivery order; docs/FORMULA_CATALOG.md is the formula-level coverage register.

## Repository and package foundation — Phase 0

- [x] Establish public package identity @thezelijah/quanti-fi.
- [x] Initialize ESM package.json and explicit export map.
- [x] Add strict TypeScript, build, typecheck, Vitest, and package-verification configuration.
- [x] Create root and shared-core source barrels.
- [x] Create placeholder class and index.ts for all 18 formula domains.
- [x] Create cross-cutting tax and utility entrypoint scaffolds.
- [x] Add QuantiFi static façade and root named exports.
- [x] Add root project controls and pull-request template.
- [x] Generate and commit package-lock.json.
- [x] Implement shared error, input, result, numeric, currency, and validation contracts.
- [ ] Run npm run check in a clean environment with dependencies installed.
- [ ] Verify every export from the packed package before publication.

## Shared mathematical kernel — Phase 1

- [x] Decimal normalization and isolated 100-significant-digit Decimal context.
- [x] MajikMoney-to-Decimal and Decimal-to-MajikMoney adapters using major-unit strings.
- [x] Typed errors and common numeric, period, and currency validation.
- [x] Date-only handling and ACT/360, ACT/365F, ACT/ACT-ISDA, 30/360 US, and 30E/360 day-count primitives.
- [x] Signed cash-flow construction, aggregation, and timeline utilities, including explicit period zero.
- [x] Nominal/effective/periodic/continuous rate conversion helpers.
- [x] Bisection root solver and convergence diagnostics.
- [x] Statistical primitives: mean, median, quantile, variance, standard deviation, covariance, and correlation.
- [x] Probability primitives: binomial and Poisson mass, normal density, and approximate normal CDF.
- [x] Decimal-based linear-algebra primitives: matrix validation, identity, transpose, multiplication, determinant, inverse, and linear-system solving.
- [x] Financial periods, caller-owned assumptions, forecasts, and scenario composition.
- [x] Typed versioned payload builder/parser, diagnostics, deterministic migrations/upgrades, and utility factories.
- [x] Add focused unit and boundary tests for the shared kernel.
- [ ] Execute the focused tests and full npm run check; resolve all failures.

## Cross-cutting tax capability — Phase 1.5

- [x] Immutable TaxProfile creation with defensive copying and frozen rule snapshots.
- [x] Copy-on-write profile updates for rules and metadata.
- [x] Immutable TaxContext with caller-supplied default date and no global state or implicit current date.
- [x] Percentage and progressive marginal tax-rule models.
- [x] Rule/version validation, unique version IDs, and non-overlapping inclusive effective windows.
- [x] Deterministic effective-date resolution with per-call date precedence and typed errors for missing/unmatched rules.
- [x] Per-call calculation override without profile/context mutation.
- [x] Decimal calculations with MajikMoney currency boundaries and final currency rounding.
- [x] Explicit Tax.calculate API with typed result, effective/marginal rates, and rule metadata.
- [x] Treatment metadata kept separate from pricing inclusive/exclusive semantics.
- [x] Focused tests for immutability, progressive calculations, overrides, date boundaries, zero/negative bases, and currency mismatch.
- [x] Root exports, QuantiFi.Tax, and explicit /tax package verification coverage.
- [ ] Run test/core/tax/tax.test.ts, the full npm run check, and packed-package verification in a clean environment.

### Later domain integration — tracked by formula phases

- [x] Add explicit TaxApplication to tax-aware Pricing methods; price decomposition requires an explicitly additive tax treatment.
- [ ] Add explicit tax application or a mutually exclusive documented scalar assumption to CorporateFinance WACC/after-tax debt methods.
- [ ] Add explicit taxable-base and TaxApplication handling to supported Valuation NOPAT/FCFF/FCFE methods.
- [ ] Add other after-tax/withholding calculations only where the formula defines their taxable base, timing, and treatment.

## Basic finance and time value of money — Phase 2

- [x] Implement BasicFinance percentages, percentage change, ratios, profit margin, and absolute/relative growth.
- [x] Implement simple/compound growth, CAGR, discount factors, and inflation adjustment by rate or price index.
- [x] Implement exact Fisher real/nominal rate conversion and named nominal/effective/periodic/continuous rate conversions.
- [x] Implement single-value PV/FV and ordinary-annuity PV/FV.
- [x] Implement annuity-due PV/FV, deferred annuity PV, level/growing perpetuities, and growing-annuity PV/FV.
- [x] Implement continuous-compounding PV/FV.
- [x] Implement periodic NPV and dated XNPV with explicit valuation date and day-count convention.
- [x] Implement bounded IRR/XIRR root discovery with multiple-root, no-root, and non-convergence diagnostics.
- [x] Implement MIRR with explicit finance and reinvestment rates.
- [x] Preserve MajikMoney as the currency abstraction and Decimal precision until final currency output.
- [x] Add BasicFinance and TimeValueOfMoney formula tests and public-root API coverage.
- [x] Add stable formula IDs, source traceability, and public JSDoc for Phase 2 methods.
- [ ] Execute focused BasicFinance and TimeValueOfMoney tests; resolve all failures.
- [ ] Run npm run check and verify all package exports from the packed artifact.

## Loans, credit, and accounting — Phase 3

- [x] Implement level-payment loans with the zero-rate limit and explicit periodic-rate units.
- [x] Implement opening-balance interest amortization schedules with per-row currency rounding and final derived-payment reconciliation.
- [x] Implement contractual-payment schedules, remaining balance, balloon balance, total interest, and payoff totals.
- [x] Keep periodic rate, nominal annual rate, and effective annual rate as separate calculations.
- [x] Implement actual-date accrued interest with an explicit day-count convention.
- [x] Implement separately named regular-period US closed-end Regulation Z APR and Philippine BSP bank EIR calculations with jurisdiction/method metadata and documented scope limits.
- [x] Implement LTV, DSCR, and clearly labelled simplified PD × LGD × EAD expected-loss arithmetic.
- [x] Implement straight-line, declining-balance, double-declining, sum-of-years-digits, and units-of-production depreciation.
- [x] Implement finite-life intangible amortization and explicit indefinite-life no-amortization behavior.
- [x] Implement expense/revenue accrual arithmetic, prepayment/deferred recognition slices, net/operating working capital, current/quick ratios, and basic EPS.
- [x] Implement typed income statement, balance-sheet reconciliation, indirect operating cash flow, cash-flow statement, and simplified amortized-cost roll-forward calculations.
- [x] Preserve MajikMoney as the only currency-bearing public abstraction and Decimal precision until documented output boundaries.
- [x] Add formula IDs, source traceability, public JSDoc, domain barrels, focused tests, and root API coverage.
- [ ] Execute focused LoansAndCredit and Accounting tests; resolve all failures.
- [ ] Run npm run check and verify both domain subpaths from the packed package.

## Business finance, pricing, and cost accounting — Phase 4

### BusinessFinance
- [x] Implement revenue and expense totals from caller-classified line items.
- [x] Implement gross, operating, and net profit calculations.
- [x] Implement distinct gross, operating, and net margin ratios.
- [x] Implement contribution amount, contribution margin ratio, and contribution per unit.
- [x] Implement break-even units/revenue and target operating-profit units.
- [x] Implement degree of operating leverage, revenue growth, and expense-to-revenue ratio.
- [x] Implement after-tax profit only with an explicit taxable base and TaxApplication.

### Pricing
- [x] Implement cost-plus pricing and explicit markup-to-margin / margin-to-markup conversions.
- [x] Implement target gross-margin and target contribution-margin pricing.
- [x] Implement single and sequential stacked discounts.
- [x] Implement tax-exclusive price components and reconciled tax-inclusive decomposition through TaxApplication.
- [x] Implement all-units and graduated volume pricing tiers.
- [x] Implement point and midpoint/arc price elasticity with signed results.
- [x] Implement revenue maximization for an explicit linear-demand model and assumption-driven value-based pricing.

### CostAccounting
- [x] Implement periodic COGS with opening/closing inventory, purchases, returns, and freight-in.
- [x] Preserve explicit direct/indirect and fixed/variable/mixed classifications.
- [x] Implement variable and mixed cost behavior and single-product cost-volume-profit calculations.
- [x] Implement proportional overhead allocation with rounded allocation reconciliation.
- [x] Implement absorption costing and activity-based costing with explicit driver assumptions.
- [x] Implement standard costs, favorable/unfavorable cost variance, batch cost, unit cost, and allocated product/service unit cost.

### Phase 4 quality and delivery
- [x] Add typed public inputs/results, formula IDs, complete method JSDoc, and domain-barrel exports.
- [x] Add focused BusinessFinance, Pricing, and CostAccounting reference/boundary tests.
- [x] Expand root and subpath public API coverage.
- [x] Update formula catalogue, README, MASTERPLAN, ROADMAP, design, and implementation plan.
- [ ] Execute focused Phase 4 tests and resolve any failures.
- [ ] Run npm run check from a clean dependency-installed checkout.
- [ ] Verify root, /business-finance, /pricing, and /cost-accounting from the packed artifact.

## Quantitative analysis, portfolio management, and risk — Phase 8

### QuantitativeAnalysis
- [x] Implement Bernoulli and lognormal density calculations and expose the shared normal density/CDF with documented approximation limits.
- [x] Implement bounded standard-normal quantiles using the shared CDF and root solver.
- [x] Add deterministic xorshift32 uniform and Box-Muller normal sequences with non-cryptographic seed semantics.
- [x] Add Monte Carlo sample mean, sample variance, standard error, and caller-selected normal-approximation confidence intervals.
- [x] Add seeded geometric Brownian motion terminal-path simulation with bounded dimensions and optional antithetic paths.
- [x] Implement ordinary least squares with column-pivoted modified Gram-Schmidt QR, rank detection, fitted values, residuals, and goodness-of-fit diagnostics.
- [x] Implement tabulated trapezoidal integration and bounded golden-section scalar minimization.

### PortfolioManagement
- [x] Implement weighted portfolio return series and expected return from explicit asset weights.
- [x] Estimate covariance and correlation matrices from aligned per-asset return observations with an explicit sample/population choice.
- [x] Implement portfolio variance, volatility, tracking error, and beta using aligned observations.
- [x] Decompose portfolio volatility into marginal, component, and percentage risk contributions.
- [x] Implement the long-only diversification ratio with explicit weights and asset volatilities.
- [x] Implement fully invested, box-constrained minimum-variance allocation using projected gradient descent and explicit convergence diagnostics.
- [x] Implement a sampled mean-variance utility frontier across caller-supplied risk-aversion levels.

### RiskManagement
- [x] Implement historical and simulation VaR as separately labelled empirical loss quantiles.
- [x] Implement normal-parametric VaR from caller-supplied monetary loss mean and standard deviation.
- [x] Implement empirical expected shortfall using the quantile-integral definition with fractional tail mass at the VaR boundary.
- [x] Implement maximum peak-to-trough drawdown and target-based downside deviation.
- [x] Implement one-factor finite-difference sensitivity in MajikMoney.
- [x] Implement named factor linear stress tests and multi-scenario analysis from caller-supplied monetary exposures and explicit shocks.

### API, tests, and documentation
- [x] Add public input/result contracts, method JSDoc, stable formula IDs, source references, and all three domain barrels.
- [x] Reuse existing Decimal, MajikMoney, probability, statistics, root-finding, and validation primitives.
- [x] Add focused QuantitativeAnalysis, PortfolioManagement, RiskManagement, and root/domain public API tests.
- [x] Update formula catalogue, research implementation notes, README, MASTERPLAN, ROADMAP, and design/implementation-plan documents.
- [ ] Execute the focused Phase 8 tests and public API tests; resolve all failures.
- [ ] Run npm run check (typecheck, full Vitest suite, build, and package verification).
- [ ] Verify root, /portfolio-management, /quantitative-analysis, and /risk-management from the packed package.

**Implementation status:** Phase 8 source, public contracts, formula IDs, test cases, and documentation are present on the feature branch. Tests, typecheck, build, and packed-package verification have not been executed in this implementation session and remain merge gates.

## Universal mathematical foundations — Phase 9

### Architecture and package surface
- [x] Establish QuantiFi as the universal/root mathematical and calculation SDK; preserve the 18 current financial formula domains as one reusable collection.
- [x] Document the layer direction: numerical primitives → universal foundations → reusable formula families → professional/industry domains → separate industry engines.
- [x] Define Foundational, Operational, Analytical, and Advanced/Specialized maturity levels and publish the professional coverage baseline.
- [x] Publish explicit foundation subpaths: numeric, statistics, probability, linear algebra, solvers, units, calculus, interpolation, optimization, curves, dates, rates, cash-flow, and modeling.
- [x] Expose readonly foundation namespace references through QuantiFi while preserving current domain references.

### Universal mathematical foundations
- [x] Implement immutable SI unit definitions, unit conversion, dimensional compatibility, physical quantities, and derived-unit arithmetic.
- [x] Implement Decimal-based five-point first and second derivatives.
- [x] Implement numerical trapezoidal and composite Simpson 1/3 integration for functions and tabulated samples.
- [x] Implement linear/log-linear interpolation with explicit extrapolation policies.
- [x] Activate generic immutable Curve creation and evaluation over shared interpolation primitives.
- [x] Implement generic bounded scalar minimization/maximization with convergence diagnostics.
- [x] Expand descriptive statistics: sum, extrema, range, geometric/harmonic means, mean absolute deviation, skewness, excess kurtosis and z-score.
- [x] Expand probability: Bernoulli/lognormal density, uniform/exponential PDF/CDF, binomial/Poisson CDF and standard-normal quantile.
- [x] Expand vector/matrix operations: vector arithmetic/norms, matrix arithmetic/trace/rank and positive-definite Cholesky factorization.
- [x] Delegate reusable QuantitativeAnalysis probability, tabulated integration and minimization methods to shared foundations without removing current API names.
- [x] Add focused tests for units, calculus, interpolation, curves, optimization, statistics, probability and linear algebra.
- [x] Extend root API tests and package verification for foundation namespaces and subpaths.

### Architecture, research and planning documentation
- [x] Add `docs/architecture/UNIVERSAL_MATHEMATICAL_SDK.md`.
- [x] Add `docs/architecture/PROFESSIONAL_COVERAGE_MATRIX.md`.
- [x] Add Phase 9 design and implementation plan under `docs/superpowers/`.
- [x] Update `MASTERPLAN.md`, `ROADMAP.md`, `README.md`, formula catalogue and formula research notes.
- [ ] Run focused Phase 9 test files and public API tests; resolve all failures.
- [ ] Run `npm run check` from a clean dependency-installed checkout.
- [ ] Verify every new foundation subpath and declaration from the packed package.
- [ ] Complete whole-branch review before merge.

**Implementation status:** Foundation source files, tests, public subpaths, namespace references and planning documents have been authored on the Phase 9 branch. Test execution, typecheck, build and packed-package verification have not been run in this implementation environment; these remain merge gates.

## Foundation entrypoints

| Subpath | Primary exports |
|---|---|
| `/numeric` | Isolated Decimal context and MajikMoney adapters |
| `/statistics` | Descriptive statistics and paired-sample metrics |
| `/probability` | Distributions, density/CDF functions and quantiles |
| `/linear-algebra` | Vector/matrix operations and decompositions |
| `/solvers` | Root finding and convergence diagnostics |
| `/units` | SI dimensions, units and physical quantities |
| `/calculus` | Numerical differentiation and integration |
| `/interpolation` | Linear and log-linear interpolation |
| `/optimization` | Bounded scalar optimization |
| `/curves` | Generic immutable scalar curves |
| `/dates` | Date-only and day-count primitives |
| `/rates` | Rate conversion/compounding |
| `/cash-flow` | Signed cash-flow and series primitives |
| `/modeling` | Assumptions, forecasts and scenarios |

## Formula domains

| Domain | Placeholder | Formula implementation | Reference tests | Public API / docs |
|---|---:|---:|---:|---:|
| BasicFinance | [x] | [x] | [x] | [x] |
| TimeValueOfMoney | [x] | [x] | [x] | [x] |
| LoansAndCredit | [x] | [x] | [x] | [x] |
| Accounting | [x] | [x] | [x] | [x] |
| BusinessFinance | [x] | [x] | [x] | [x] |
| Pricing | [x] | [x] | [x] | [x] |
| CostAccounting | [x] | [x] | [x] | [x] |
| StartupFinance | [x] | [x] | [x] | [x] |
| SaaSEconomics | [x] | [x] | [x] | [x] |
| CorporateFinance | [x] | [x] | [x] | [x] |
| Valuation | [x] | [x] | [x] | [x] |
| Investment | [x] | [x] | [x] | [x] |
| EquityMarkets | [x] | [x] | [x] | [x] |
| FixedIncome | [x] | [x] | [x] | [x] |
| Derivatives | [x] | [x] | [x] | [x] |
| PortfolioManagement | [x] | [x] | [x] | [x] |
| QuantitativeAnalysis | [x] | [x] | [x] | [x] |
| RiskManagement | [x] | [x] | [x] | [x] |

## Release readiness

- [ ] Every public class, type, interface, enum, and method has complete JSDoc.
- [ ] Every formula has a stable catalogue ID and source references.
- [ ] Every formula has reference, boundary, and invariant tests where applicable.
- [ ] All subpaths resolve from the packed artifact.
- [ ] README, API reference, migration, and release documentation are current.
- [ ] Dependencies, license metadata, and Node.js support range are reviewed.
- [ ] No unsupported statutory tax, accounting, or regulatory compliance claim is made.

## Validation note

Phase 0–8 source implementations and focused test files are present on the current development line. Phase 4–9 focused tests, the full npm run check, typecheck/build, and packed-package verification have not been executed in this implementation session. Phase 9 tests have been authored but not run; validation gates for earlier phases also remain outstanding. Validation gates for earlier phases also remain outstanding; implementation and test-file checkboxes do not mean tests have passed.


## Startup finance, SaaS economics, and corporate finance — Phase 5

### StartupFinance
- [x] Implement gross, net, and average cash burn.
- [x] Implement constant-burn runway with reserve, no-burn, and cash-generative statuses.
- [x] Implement period cash forecasts, reserve shortfalls, time-varying runway, and maximum funding requirements.
- [x] Implement simple priced-round dilution and fully diluted pro forma cap-table calculations.
- [ ] Extend dilution for SAFE/convertible/option-pool instruments only under a future explicit specification.

### SaaSEconomics
- [x] Implement normalized MRR and distinct run-rate ARR / annual contract value.
- [x] Implement MRR movement bridge and sequential recurring revenue forecast.
- [x] Implement ARPA/ARPU, customer churn, gross MRR churn, GRR/NRR, and fixed-cohort retention.
- [x] Implement CAC, simplified churn-ratio LTV, discounted cohort LTV, and CAC payback.

### CorporateFinance
- [x] Implement CAPM and after-tax cost of debt using explicit tax inputs.
- [x] Implement market-value capital structure weights and WACC.
- [x] Implement debt/equity leverage, Hamada-style beta transformations, and project NPV.
- [x] Implement explicit debt/equity cost comparison.

### API, tests, and documentation
- [x] Add typed public contracts, formula IDs, method JSDoc, and domain barrels.
- [x] Verify existing package export paths and QuantiFi static façade by source inspection.
- [x] Add focused tests for each Phase 5 domain and root/domain barrel assertions.
- [x] Update the Phase 5 formula catalogue, roadmap, masterplan, README, and design/plan docs.
- [ ] Execute StartupFinance, SaaSEconomics, CorporateFinance, and public API tests.
- [ ] Run npm run check (typecheck, complete Vitest suite, build, and package verification).
- [ ] Verify root plus all three Phase 5 paths from the packed package.

**Implementation status:** Source, contracts, JSDoc, and tests have been added. Execution, build, and package verification have not been performed in this session and remain merge gates.

 
## Investment, equity markets, and valuation — Phase 6

### Investment
- [x] Implement CAGR by delegating to the shared BasicFinance formula.
- [x] Implement HPR/total ROI, ROIC, ROE, and ROA.
- [x] Implement geometrically linked TWR and dated XIRR-based MWR preserving all discovered root candidates.
- [x] Implement Sharpe, Treynor, information ratio, Jensen alpha, and target-based Sortino with explicit periodicity and denominator conventions.

### EquityMarkets
- [x] Implement market capitalization with basic/diluted share-count basis.
- [x] Implement simple/log price returns, dividend per share, basic EPS, and caller-adjusted diluted EPS.
- [x] Implement P/E with explicit earnings basis and annual dividend yield with explicit annualization basis.
- [x] Implement sample historical volatility, explicit square-root-of-time annualization, and sample historical beta.

### Valuation
- [x] Implement NOPAT using exactly one explicit TaxApplication.
- [x] Implement FCFF and FCFE with explicit working-capital and net-borrowing signs.
- [x] Implement Gordon-growth and exit-multiple terminal values.
- [x] Implement FCFF/WACC enterprise DCF and FCFE/cost-of-equity equity DCF.
- [x] Implement multi-period DDM, DCF sensitivity, comparable multiples, enterprise-to-equity bridge, and implied per-share value.

### API, tests, and documentation
- [x] Add typed public contracts, formula IDs, complete public method JSDoc, and all three domain barrels.
- [x] Verify existing package subpath mappings and QuantiFi static façade by source inspection.
- [x] Add focused Investment, EquityMarkets, Valuation, and root public API tests.
- [x] Update Phase 6 roadmap, masterplan, README, formula catalogue, and design/implementation plans.
- [ ] Execute the focused Phase 6 test files and public API test; resolve any failures.
- [ ] Run npm run check (typecheck, complete Vitest suite, build, and package verification).
- [ ] Verify root plus /investment, /equity-markets, and /valuation from the packed artifact.

**Implementation status:** Phase 6 source, typed contracts, JSDoc, and test files have been added. Test execution, build, and packed-package verification have not been performed in this implementation session and remain merge gates.

 
## Fixed income and derivatives — Phase 7

### FixedIncome
- [x] Implement coupon/accrual and generated bond coupon/principal cash flows using explicit day count and supplied periods.
- [x] Implement dirty/clean price, current yield, discount/premium, YTM, YTC, and yield-to-worst with explicit quote handling and solver diagnostics.
- [x] Implement Macaulay/modified duration, analytical convexity, and DV01.
- [x] Implement explicit discount curves, named interpolation, dated discount factors, continuous zero rates, and forward rates.
- [x] Reuse shared date/day-count, currency, Decimal, and root-finding primitives.

### Derivatives
- [x] Implement forward/futures carry, discrete distributions, linear contract payoffs, and option intrinsic/time value.
- [x] Implement European Black-Scholes-Merton, Greeks with explicit scaling, and bounded implied volatility.
- [x] Implement seeded Monte Carlo GBM option pricing with explicit 32-bit seed, bounded path count, and antithetic-pair-aware standard error.
- [x] Implement European/American CRR binomial pricing and put-call-parity residuals.
- [x] Implement fixed/floating swap legs and par swap rate from explicit schedules, fixings, accrual fractions, and discount factors.

### API, tests, and documentation
- [x] Add typed contracts, domain barrels, formula IDs, complete method JSDoc, and test scaffolds/reference cases.
- [x] Verify existing root exports, subpath mappings, and QuantiFi façade references by source inspection.
- [x] Add FixedIncome, Derivatives, and root public API test coverage.
- [x] Update Phase 7 roadmap, masterplan, README, formula catalogue, research notes, design, and implementation plan.
- [ ] Execute focused Phase 7 tests and public API test; resolve failures.
- [ ] Run npm run check (typecheck, complete Vitest suite, build, and package verification).
- [ ] Verify root, /fixed-income, and /derivatives from the packed artifact.

**Implementation status:** Phase 7 formulas, contracts, JSDoc, and tests are present on the feature branch. Test execution, full typecheck/build, and packed-package verification have not been performed in this implementation session and remain merge gates.


## General mathematical formula catalogue — Phase 10

### Arithmetic and algebra
- [x] Add real absolute value, general real powers, square/nth roots, exponentials, natural/common/arbitrary-base logarithms, floor/ceiling/truncation and half-even decimal-place rounding.
- [x] Define and enforce real-domain behavior for negative bases, non-integer exponents, logarithm arguments/bases, roots, zero powers and finite outputs.
- [x] Implement linear equation classification and real quadratic solutions with stable root calculation.
- [x] Implement polynomial evaluation using Horner's method and polynomial addition, subtraction and multiplication with canonical coefficient arrays.

### Combinatorics and number theory
- [x] Implement bounded exact bigint factorial, permutations, combinations, and with-replacement variants.
- [x] Keep Probability.combinations as a compatibility export of the shared Combinatorics implementation.
- [x] Distinguish signed truncating remainder from Euclidean modulo.
- [x] Implement bigint GCD/LCM, divisibility, modular exponentiation and congruence.
- [x] Implement Decimal-valued arithmetic and geometric sequence generation with bounded lengths.

### Geometry and trigonometry
- [x] Implement circle, rectangle, triangle/Heron, cuboid, sphere and cylinder formulas.
- [x] Implement planar point distance, midpoint and slope (including vertical/coincident-point handling).
- [x] Implement radians/degrees conversions, real trig/inverse trig functions, atan2, law of cosines and included-angle area.
- [x] Document consistent caller-supplied length units, radians as trig input convention, and real-domain restrictions.

### API, tests, documentation and package
- [x] Add six explicit package subpaths and readonly QuantiFi namespace references.
- [x] Extend package verification and public API tests for all Phase 10 entrypoints.
- [x] Add focused arithmetic, algebra, combinatorics, number-theory, geometry and trigonometry test files.
- [x] Update formula catalogue, research notes/source register, architecture, README, masterplan, roadmap and implementation plan.
- [x] Extend the existing Rates namespace with generic unit rate and average rate of change while preserving established financial rate-conversion APIs.
- [x] Evaluate graph/network, tensor and vector-calculus candidates and defer pending demonstrated cross-industry requirements.
- [ ] Run all focused Phase 10 tests and the public API tests.
- [ ] Run npm run typecheck and npm test.
- [ ] Run npm run build and npm run verify:package.
- [ ] Verify all explicit subpaths and declarations from the packed tarball.
- [ ] Complete whole-branch code and architecture review.

**Implementation status:** Phase 10 production source, focused tests, public exports and documentation are authored on the feature branch. The tests, typecheck, build and packed-package verification have not been executed in this implementation session; all validation boxes above remain open.

## Professional and industry formula-domain completion — Phase 11

### Audit and prioritization
- [x] Audit the 18 existing financial formula domains against the professional coverage matrix, formula catalogue, source register and four maturity levels.
- [x] Prioritize selected formula gaps against CFO, Accountant/Controller, Investment Analyst, Quantitative Finance, Investor/Portfolio Manager and Startup Entrepreneur workflows.
- [x] Preserve the 18 existing domains and existing public subpaths; add formulas to canonical owners rather than introducing duplicate domain façades.

### Accounting, cost and operating finance
- [x] Add IAS 2 lower-of-cost-and-net-realisable-value arithmetic.
- [x] Add IAS 36 recoverable amount, impairment measurement and capped reversal with goodwill exclusion.
- [x] Add IAS 12 separate deferred-tax asset/liability measurement for caller-recognized temporary differences and explicit rates.
- [x] Add FIFO layer issue costing and periodic weighted-average inventory costing.
- [x] Add DSO/DIO/DPO, cash-conversion cycle and period-level working-capital driver forecasts.

### Investment, portfolio and quantitative methods
- [x] Add three-factor DuPont ROE decomposition.
- [x] Add price-to-book and price-to-sales in EquityMarkets; add EV/EBITDA and EV/revenue in Valuation.
- [x] Add single-period long-only Brinson-Fachler performance attribution with effect reconciliation.
- [x] Add rolling statistics and lagged autocorrelation for equally spaced time series.
- [x] Add zero-mean EWMA volatility with explicit initial variance and decay factor.
- [x] Add Kupiec unconditional-coverage VaR exception diagnostics with the p-value approximation disclosed.

### Evidence and scope controls
- [x] Add formula IDs, JSDoc, public type exports, focused tests and formula catalogue rows for the new methods.
- [x] Add standards and research references S52–S58 and update the domain source map.
- [x] Update the professional coverage matrix without overstating whole-domain maturity.
- [x] Record explicit deferrals for lease accounting, foreign-currency translation, consolidation, full reporting, integrated three-statement planning, full ECL, multi-period attribution and advanced quantitative methods.
- [ ] Execute all focused Phase 11 tests and inspect independent reference/invariant results.
- [ ] Run full `npm run typecheck` and `npm test`.
- [ ] Run `npm run build` and `npm run verify:package`.
- [ ] Verify root, domain subpaths and declarations from a packed tarball.
- [ ] Complete whole-branch code and architecture review.

**Implementation status:** Phase 11 method implementations, type contracts, focused tests, formula catalogue, research register, coverage matrix and roadmap updates are merged to `main`. The execution/typecheck/build/package gates remain outstanding. Formula status is Implemented, not Validated.


## Cross-domain models and consumer integration — Phase 12

### Consumer-facing examples
- [x] Add runnable finance/accounting composition for inventory COGS, statements, balance-sheet reconciliation, cash-flow statement, loan amortization, and startup runway.
- [x] Add runnable commerce/product/service composition for allocated unit cost, cost-plus pricing, sequential discounts, and contribution/break-even analysis.
- [x] Add runnable subscription/SaaS composition for recurring-item normalization, MRR/ARR forecasting, CAC, LTV, and CAC payback.
- [x] Add runnable investment/quantitative composition for FCFF DCF, dated bond cash flows/pricing, portfolio volatility, VaR, and drawdown.
- [x] Document public package-name imports, execution steps, assumptions, and the boundary between QuantiFi calculations and consumer-engine state.

### Integration contracts and dependency direction
- [x] Add focused cross-domain integration tests for startup runway, SaaS forecast, pricing/cost, loan schedule, DCF, bond cash flows, and portfolio risk.
- [x] Add compile-time and runtime integration coverage against the published MajikMoney dependency; package lock resolves version 2.2.0.
- [x] Add a package/source architecture guard prohibiting QuantiFi dependencies on Majik Product, Majik Service, and Majik Subscription.
- [x] Add example execution and architecture verification to `npm run check` and architecture verification to `prepack`.
- [x] Preserve existing public package exports and formula-domain façades; Phase 12 adds no new public calculation subpath.

### Validation
- [ ] Execute `npm run check` from a clean install, including integration tests, build, packed-package verification, architecture guard, and runnable examples.
- [ ] Review each end-to-end example output and invariant after execution.
- [ ] Complete whole-branch review before merge.

**Implementation status:** Phase 12 examples, tests, architecture guard, package scripts, and documentation are authored. The implementation has not been executed in a local dependency-installed checkout in this session; the validation boxes above remain open until `npm run check` is run.
