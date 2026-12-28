# Phase 6 Investment, Equity Markets, and Valuation Implementation Plan

> **For agentic workers:** This plan tracks the consolidated Phase 6 implementation and its remaining validation gates.

**Goal:** Implement the Phase 6 Investment, EquityMarkets, and Valuation formula domains in one reviewable PR, with explicit conventions, typed APIs, tests, and synchronized documentation.

**Architecture:** Extend the three existing static façades and use the shared QuantiFi Decimal context, MajikMoney adapters, statistics, date/day-count, cash-flow/XIRR, and Tax engine. Preserve existing root/subpath exports and do not add dependencies or CI workflows.

**Tech Stack:** TypeScript ESM, MajikMoney, isolated decimal.js, Vitest.

**Spec:** docs/superpowers/specs/2026-12-29-phase-6-investment-equity-valuation-design.md

## Global constraints

- MajikMoney is the only currency-bearing public abstraction.
- Decimal arithmetic uses the cloned QuantiFi context. Do not mutate global Decimal settings or round money between intermediate steps.
- Rates/returns are decimal fractions; rate/return periodicity must match the relevant series.
- Do not infer tax rates, jurisdiction, benchmark, market prices, peer sets, FX, dividend policy, corporate actions, financial-statement adjustments, or terminal assumptions.
- Use the shared XIRR implementation for MWR and preserve its bounded-search diagnostics and multiple-root results.
- FCFF must be discounted at WACC; FCFE must be discounted at cost of equity. Never mix enterprise and equity value boundaries.
- NOPAT/FCFF tax must use an explicit TaxApplication and non-negative EBIT; FCFE assumes supplied net income is already after tax.
- Public classes, methods, interfaces, inputs, and result contracts require JSDoc and stable formula IDs.
- Preserve existing package export mappings and QuantiFi façade references. No new dependencies and no CI changes.

## Review focus

1. Return measurement and investor cash-flow signs are unambiguous; MWR does not silently choose between multiple XIRR roots.
2. Sample versus population denominator choices, MAR, risk-free rates, benchmark series, and annualization are explicitly named.
3. Share-count basis, EPS numerator adjustments, earnings period, dividend annualization, and historical-volatility assumptions are caller-owned and documented.
4. NOPAT uses a selected TaxApplication; FCFF and FCFE use their correct cash-flow definitions.
5. Terminal value belongs to the end of the final forecast period; discounting uses the same per-period basis as the cash flows.
6. Enterprise value, equity value, bridge components, and per-share share-count basis cannot be confused.

## Task 1 — Investment returns and performance metrics

**Files**
- Implement: src/core/investment/investment.ts and types.ts.
- Modify: src/core/investment/index.ts.
- Test: test/core/investment/investment.test.ts.

- [x] Add CAGR by delegating to BasicFinance.cagr; add HPR/ROI, ROIC, ROE, and ROA with positive capital denominator validation.
- [x] Add geometric time-weighted return.
- [x] Add dated money-weighted return by reusing TimeValueOfMoney.xirr; include ending portfolio value and return all root candidates.
- [x] Add Sharpe, Treynor, information ratio, Jensen alpha, and target-based Sortino with explicit periodicity and denominator conventions.
- [x] Add typed input/result contracts, JSDoc, formula IDs, and focused tests.
- [ ] Execute the focused Investment test file and resolve failures.

## Task 2 — Equity-market metrics

**Files**
- Implement: src/core/equity-markets/equity-markets.ts and types.ts.
- Modify: src/core/equity-markets/index.ts.
- Test: test/core/equity-markets/equity-markets.test.ts.

- [x] Add market capitalization with explicit basic/diluted share-count basis.
- [x] Add simple price and log returns.
- [x] Add dividend per share, basic EPS, caller-adjusted diluted EPS, P/E with explicit earnings basis, and annual dividend yield with explicit annualization basis.
- [x] Add sample historical volatility, caller-periodized annualization, and sample covariance/variance historical beta.
- [x] Add typed input/result contracts, JSDoc, formula IDs, and focused tests.
- [ ] Execute the focused EquityMarkets test file and resolve failures.

## Task 3 — Operating cash flow and valuation

**Files**
- Implement: src/core/valuation/valuation.ts and types.ts.
- Modify: src/core/valuation/index.ts.
- Test: test/core/valuation/valuation.test.ts.

- [x] Add NOPAT using exactly one explicit TaxApplication.
- [x] Add FCFF and FCFE with explicit signed working-capital change and net borrowing.
- [x] Add Gordon-growth and exit-multiple terminal value.
- [x] Add FCFF/WACC enterprise DCF and FCFE/cost-of-equity equity DCF.
- [x] Add multi-period DDM, DCF sensitivity grid, comparable multiple, EV-to-equity bridge, and implied value per share.
- [x] Keep terminal sensitivity calculations at Decimal precision until MajikMoney output boundaries.
- [x] Add typed input/result contracts, JSDoc, formula IDs, and focused tests.
- [ ] Execute the focused Valuation test file and resolve failures.

## Task 4 — Public API and documentation

**Files**
- Modify: test/public-api.test.ts, ROADMAP.md, CHECKLIST.md, MASTERPLAN.md, README.md, docs/FORMULA_CATALOG.md, docs/research/FORMULA_RESEARCH.md, and docs/superpowers/plans/2026-12-28-quanti-fi-implementation-plan.md.
- Add: this plan and docs/superpowers/specs/2026-12-29-phase-6-investment-equity-valuation-design.md.

- [x] Verify existing root facade references and package subpath mappings; expose domain types through all three domain barrels.
- [x] Add root/domain-barrel public API assertions for Phase 6 methods.
- [x] Update formula catalogue and trace implementation rows to research source IDs.
- [x] Update phase tracking and architecture documentation without marking test execution as complete.
- [ ] Run npm run check in a clean checkout.
- [ ] Verify root, /investment, /equity-markets, and /valuation imports from the packed package.
- [ ] Review all public JSDoc, formula references, and package contents before merge.

## Validation commands

\`npm test -- test/core/investment/investment.test.ts\`  
\`npm test -- test/core/equity-markets/equity-markets.test.ts\`  
\`npm test -- test/core/valuation/valuation.test.ts\`  
\`npm test -- test/public-api.test.ts\`  
\`npm run check\`

The connector implementation session does not execute the repository's npm scripts. Leave execution/build/package gates unchecked until they are run locally and the actual output is reviewed.
