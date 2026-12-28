# QuantiFi Roadmap

This is the canonical root roadmap. It sequences the 18 formula domains and cross-cutting tax capability. It is a delivery order, not a reduction of the formula scope in docs/FORMULA_CATALOG.md.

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

- [ ] Add the dedicated src/core/tax/ module and its Tax, TaxProfile, and TaxContext public APIs.
- [ ] Define immutable, versioned, caller-owned tax profiles with optional jurisdiction and source metadata.
- [ ] Define reusable immutable calculation contexts with explicit effective-date handling and no implicit clock or location lookup.
- [ ] Implement rule resolution by rule ID and effective date; reject overlapping versions, ambiguous matches, expired rules, and missing required dates.
- [ ] Implement the initial percentage and progressive marginal rule models using Decimal for rates and MajikMoney for currency-bearing bases/results.
- [ ] Keep treatment metadata separate from price inclusivity and from formula-specific handling of taxable bases/results.
- [ ] Expose the module through @thezelijah/quanti-fi/tax, named root exports, and QuantiFi.Tax.
- [ ] Add unit, boundary, immutability, currency, date-resolution, and packed-package export tests.
- [ ] Integrate the explicit tax application into applicable Pricing, CorporateFinance, and Valuation formulas as those domains are implemented; do not add a tax argument to unrelated methods.

**Exit criteria:** a caller can create one immutable profile/context and reuse it across independent tax-aware calculations; no global mutable tax settings, implicit statutory defaults, or automatic all-rules application exist.

## Phase 2 — Basic finance and time value of money

Domains: BasicFinance and TimeValueOfMoney.

Deliver percentages, ratios, growth, compounding, discounting, inflation adjustment, PV/FV, NPV/XNPV, IRR/XIRR, MIRR, annuities, and perpetuities.

**Exit criteria:** periodic and date-based cash-flow timing is explicit; currency outputs preserve intermediate precision; solver failures and multiple-root behavior are documented and tested.

## Phase 3 — Loans, credit, and accounting mathematics

Domains: LoansAndCredit and Accounting.

Deliver payment and amortization schedules, APR/EAR, balloon/payoff calculations, accrued interest, depreciation, amortization, accruals, working capital, ratios, and typed statement calculations.

**Exit criteria:** schedules reconcile to principal and interest totals under documented rounding rules; dates and accrual conventions are explicit.

## Phase 4 — Business finance, pricing, and cost accounting

Domains: BusinessFinance, Pricing, and CostAccounting.

Deliver revenue/expense metrics, gross/net/contribution margins, break-even, COGS, cost allocation, activity-based costing, cost-plus pricing, target-margin pricing, discounts, and elasticity.

**Exit criteria:** markup and margin are never conflated; pricing, cost, and business metrics reconcile across shared inputs.

## Phase 5 — Startup finance, SaaS economics, and corporate finance

Domains: StartupFinance, SaaSEconomics, and CorporateFinance.

Deliver burn/runway, forecasted funding needs, dilution, MRR/ARR, churn, retention, CAC/LTV, payback, CAPM, WACC, and capital structure.

**Exit criteria:** forecast assumptions and scenario outputs are traceable; SaaS metric definitions and dilution mechanics are explicit; capital-cost inputs are typed and tested.

## Phase 6 — Investment, equity markets, and valuation

Domains: Investment, EquityMarkets, and Valuation.

Deliver investment and risk-adjusted returns, stock/dividend/volatility metrics, multiples, DCF, FCFF/FCFE, DDM, comparables, and terminal value.

**Exit criteria:** enterprise/equity value boundaries, cash-flow definitions, valuation dates, discount rates, and terminal assumptions are explicit.

## Phase 7 — Fixed income and derivatives

Domains: FixedIncome and Derivatives.

Deliver bonds, yield, accrued interest, duration, convexity, curves, forwards, futures, swaps, Black-Scholes-Merton, Greeks, and implied volatility. Add binomial, Monte Carlo, and other numerical pricing models after validated foundational pricing.

**Exit criteria:** day-count, compounding, settlement, curve, and instrument conventions are selectable and covered by reference tests.

## Phase 8 — Quantitative analysis, portfolio management, and risk

Domains: QuantitativeAnalysis, PortfolioManagement, and RiskManagement.

Deliver distributions, stochastic processes, Monte Carlo, regression, optimization, covariance/correlation, allocation, VaR, expected shortfall, sensitivity, stress tests, and scenario analysis.

**Exit criteria:** numerical algorithms document accuracy and deterministic seed behavior; portfolio and risk outputs pass independent reference and invariant tests.

## Phase 9 — Cross-domain models and ecosystem integration

- [ ] Build cross-domain financial model examples from the same shared primitives.
- [ ] Validate startup runway, SaaS forecasting, product/service pricing, loan schedules, DCF, bond cash flows, and portfolio risk end to end.
- [ ] Add Majik Product, Majik Service, and Majik Subscription integration examples.
- [ ] Verify imports and type compatibility against the published Majik Money dependency.
- [ ] Verify every package subpath from the packed tarball.
- [ ] Complete formula catalogue validation, API reference, migration, and release documentation.

**Exit criteria:** all required formulas are implemented and validated or explicitly deferred; root and subpath imports work from the packed package; public JSDoc and examples are complete.

## Pre-implementation research gate

- [ ] Review and approve the formula research guide and source register.
- [ ] Confirm jurisdiction-specific methods required for the first supported markets (including Philippine BSP EIR and US Regulation Z APR as separate methods).
- [ ] Approve the formula variants, units, date/rate conventions, and mathematical assumptions before implementing each domain.
- [ ] Require formula tests to cite independent reference values and catalogue source IDs.

**Exit criteria:** formula research and domain conventions are reviewed; no implementation relies on a formula name alone.

## Cross-phase release gates

A formula or domain cannot move to complete until the formula catalogue entry, JSDoc, tests, public export, and package verification are all satisfied. A green typecheck alone is not completion.

The initial implementation should prioritize reliable financial foundations and useful business-finance coverage. Advanced models must build on the same shared contracts rather than introducing separate money, rate, cash-flow, date, or numerical conventions. CHECKLIST.md tracks completion; MASTERPLAN.md is the high-level architecture and scope authority.
