# Phase 5 Startup Finance, SaaS Economics, and Corporate Finance Implementation Plan

> **For agentic workers:** Use this plan to review the implementation and close its remaining validation gates. Steps use checkbox syntax for tracking.

**Goal:** Implement all Phase 5 StartupFinance, SaaSEconomics, and CorporateFinance roadmap formulas with explicit assumptions, typed APIs, tests, and synchronized documentation.

**Architecture:** Use the three existing static domain façades with per-domain typed contracts. Reuse the isolated QuantiFi Decimal context, MajikMoney adapters, validation helpers, and explicit TaxApplication API; avoid new dependencies and changes to CI.

**Tech Stack:** TypeScript ESM, MajikMoney, isolated decimal.js, Vitest.

**Spec:** docs/superpowers/specs/2026-12-28-phase-5-startup-saas-corporate-finance-design.md

## Global Constraints

- Every currency-bearing public value uses MajikMoney.
- Decimal arithmetic uses the cloned QuantiFi context; do not mutate global Decimal configuration.
- Rates and ratios are decimal fractions; billing intervals use months; period indexes and period duration are caller-defined.
- No implicit tax rule, tax rate, jurisdiction, FX conversion, forecast assumptions, billing classification, or time convention is allowed.
- Corporate WACC uses market-value capital weights and explicit tax adjustment.
- Startup cap-table calculations cover a simple priced equity round only; no SAFE/convertible/option-pool conversion.
- SaaS metrics are named definitions, not universal GAAP/IFRS measures; callers own classification and cohort construction.
- Public classes, methods, interfaces, and result contracts require JSDoc.
- Preserve existing package subpath exports and do not add CI workflows.

## Review Focus

1. Cash forecasts preserve currency consistency, reject negative cash-flow components, and find maximum cumulative reserve shortfall.
2. Startup period indexes are strictly increasing; constant-burn runway distinguishes positive burn from zero burn and net cash generation.
3. SaaS retention uses the opening cohort, keeps GRR distinct from NRR, and rejects churn movements that exceed the opening base.
4. MRR normalizes by the supplied billing interval in months; ARR run rate is not mislabeled as annual contract value.
5. WACC uses market-value weights, requires a selected tax adjustment, and rejects inconsistent currency/optional preferred-equity inputs.

---

### Task 1: StartupFinance cash, runway, and funding

**Files:**
- Implement: src/core/startup-finance/startup-finance.ts, types.ts, and index.ts.
- Test: test/core/startup-finance/startup-finance.test.ts.

**Interfaces:**
- Produces gross/net/average burn; constant-burn runway; period cash roll-forward; time-varying reserve runway; reserve-aware funding requirement.
- Produces simple pre-/post-money round ownership and pro forma priced-round share/ownership calculations from caller-supplied fully diluted shares.
- Consumes MajikMoney/Decimal adapters, currency validation, assertNonNegativeMoney, and QuantiFiError.

- [x] Add typed input/result contracts and public JSDoc.
- [x] Implement the period cash-flow roll-forward and preserve per-period reserve shortfall.
- [x] Add focused forecast, burn, runway, funding and dilution tests.
- [ ] Run the focused StartupFinance test file and verify all cases.
- [ ] Commit after local test verification.

### Task 2: SaaSEconomics recurring revenue, retention, and unit economics

**Files:**
- Implement: src/core/saas-economics/saas-economics.ts, types.ts, and index.ts.
- Test: test/core/saas-economics/saas-economics.test.ts.

**Interfaces:**
- Produces MRR normalization, annualized run-rate ARR, distinct annual contract value, MRR bridge/forecast, ARPA/ARPU, logo churn, gross MRR churn, GRR/NRR, fixed-cohort retention, CAC, simple and discounted-cohort LTV, and CAC payback.
- Consumes MajikMoney/Decimal adapters, currency checks, and non-negative money validation.

- [x] Declare recurring-discount basis and explicit month billing intervals.
- [x] Implement distinct MRR/ARR/contract-value and GRR/NRR results.
- [x] Add focused recurring-revenue, cohort, retention, CAC/LTV and payback tests.
- [ ] Run the focused SaaSEconomics test file and verify all cases.
- [ ] Commit after local test verification.

### Task 3: CorporateFinance capital cost and capital budgeting

**Files:**
- Implement: src/core/corporate-finance/corporate-finance.ts, types.ts, and index.ts.
- Test: test/core/corporate-finance/corporate-finance.test.ts.

**Interfaces:**
- Produces CAPM, explicit after-tax debt cost, market-value debt/equity/preferred weights, WACC, leverage ratios, Hamada-style beta transforms, project periodic NPV, and debt/equity cost comparison.
- Consumes MajikMoney/Decimal adapters, currency validation, non-negative money validation, and Tax.calculate through explicit TaxApplication.

- [x] Implement none, scalar tax-rate, and TaxApplication after-tax debt adjustment variants.
- [x] Require preferred-equity market value and cost to be supplied together.
- [x] Add focused CAPM, WACC, leverage, beta, NPV, tax and currency tests.
- [ ] Run the focused CorporateFinance test file and verify all cases.
- [ ] Commit after local test verification.

### Task 4: Public exports, documentation, and validation

**Files:**
- Modify: test/public-api.test.ts, CHECKLIST.md, ROADMAP.md, MASTERPLAN.md, README.md, docs/FORMULA_CATALOG.md, and the global implementation plan.
- Create: this Phase 5 design and implementation-plan pair.
- Reuse: existing src/core/index.ts, src/quanti-fi.ts, src/index.ts, and package.json export paths.

- [x] Verify by source inspection that package export map and root static façade already contain all three Phase 5 domains; preserve them without duplicate mappings.
- [x] Add root and domain-barrel public API assertions for Phase 5 formula methods.
- [x] Synchronize formula catalogue and project tracking documents.
- [ ] Run all three focused tests and test/public-api.test.ts.
- [ ] Run npm run check.
- [ ] Verify root and all three Phase 5 paths from the packed tarball.
- [ ] Complete a fresh review of the full PR diff before merge.

## Implementation status

Source contracts, static façades, focused test files, and documentation are included in the Phase 5 PR. Test/typecheck/build/package commands have **not** been executed in the implementation session because no local checkout could be established; do not treat the checkboxes above as validation.

## Deferred scope

SAFE/convertible instrument mechanics, option-pool top-ups, accounting revenue recognition, automatic cohort attribution, market data, valuation, and statutory tax/legal determinations remain out of scope and must be handled in a later phase or separately specified extension.
