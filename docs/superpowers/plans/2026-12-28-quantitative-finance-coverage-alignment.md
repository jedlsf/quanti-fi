# Quantitative Finance Coverage Alignment Implementation Plan


> **Scope disposition (2026-12-29):** This earlier pre-Phase 2 proposal to add empty `StochasticCalculus` and `FundManagement` façades is deferred and is not part of the current Phase 11 implementation. The current `ROADMAP.md` defines Phase 11 as completing selected professional formula families within the existing 18 domains. The existing QuantitativeAnalysis domain already provides geometric Brownian-motion simulation; a dedicated stochastic-process domain needs a concrete, validated process/SDE API rather than an empty namespace. A fund-management domain likewise needs an agreed NAV, unitization, fee timing, hurdle/high-water-mark and investor-class contract. Keep the task checkboxes below open as a separate proposal; do not infer completion from Phase 11.

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add the StochasticCalculus and FundManagement domain scaffolds, make the 19 formulas and six additional investment/fund topics discoverable in QuantiFi's documentation, and synchronize package exports and roadmap planning without implementing formula behavior.

**Architecture:** Keep the existing 18 domains and shared statistics/probability kernel intact. Add StochasticCalculus for continuous-time stochastic processes and FundManagement for fund NAV and contractual fee calculations; map statistical arbitrage, global macro, leverage, long/short and quantitative-fund concepts to their existing canonical domains. Both new domain classes remain empty static façades in this change.

**Tech Stack:** TypeScript ESM, NodeNext, strict TypeScript, Vitest, package export verification, Markdown documentation, GitHub package metadata.

**Spec:** `docs/superpowers/specs/2026-12-28-quant-finance-formula-coverage-design.md`

## Global Constraints

- The package contains 20 formula domains: the original 18 plus StochasticCalculus and FundManagement.
- The public API remains static class façades with explicit package subpaths; do not introduce wildcard package exports.
- MajikMoney remains the only currency-bearing public abstraction.
- Decimal arithmetic uses QuantiFi's isolated Decimal constructor; do not change global Decimal settings.
- Shared statistics, probability, and linear-algebra primitives remain in shared core; do not duplicate generic implementations in domain folders.
- No formula or strategy method becomes Implemented or Validated in this scaffold/documentation change.
- Do not add market-data acquisition, broker connectivity, trade execution, fund administration, backtesting infrastructure, or investment recommendations.
- Never treat statistical arbitrage as risk-free or 2 and 20 as a default/standard fee rate.
- Corporate financial leverage stays in CorporateFinance; portfolio/fund leverage and its risk effects belong in RiskManagement.

## Review Focus

1. **Root/subpath drift:** a domain class exists but its root export, static QuantiFi reference, or type/runtime subpath target is missing; test every public route.
2. **Placeholder creep:** either new scaffold accidentally receives formula behavior; assert the two classes remain empty static placeholders.
3. **Fee-contract ambiguity:** a performance fee is calculated without an explicit base, timing, hurdle/high-water-mark treatment, crystallization, or deduction order; keep those terms explicit in research and catalogue wording.
4. **Leverage conflation:** corporate debt/equity leverage is confused with gross/net portfolio leverage; preserve distinct owner domains and measures.
5. **Strategy overclaiming:** statistical-arbitrage, global-macro, long/short, or quantitative-fund labels are treated as formulas, guarantees, or trading automation; test and document their actual scope.

---

### Task 1: Add the two domain scaffolds and package exports

**Files:**
- Create: `src/core/stochastic-calculus/stochastic-calculus.ts`
- Create: `src/core/stochastic-calculus/index.ts`
- Create: `src/core/fund-management/fund-management.ts`
- Create: `src/core/fund-management/index.ts`
- Modify: `src/core/index.ts`
- Modify: `src/quanti-fi.ts`
- Modify: `package.json`
- Modify: `scripts/verify-package.mjs`
- Modify: `test/public-api.test.ts`

**Interfaces:**
- Produces:
  - `StochasticCalculus` as an empty static façade class with a private constructor.
  - `FundManagement` as an empty static façade class with a private constructor.
  - `@thezelijah/quanti-fi/stochastic-calculus` exports the StochasticCalculus class.
  - `@thezelijah/quanti-fi/fund-management` exports the FundManagement class.
  - `QuantiFi.StochasticCalculus` and `QuantiFi.FundManagement` are read-only references to the exact named-export class objects.
- No formula methods, input types, or financial behavior are added in this task.

- [ ] **Step 1: Extend the failing public API test.** Add both classes to the import in `test/public-api.test.ts`; assert both are functions, both root exports are present in the placeholder list, and both `QuantiFi` static properties are identical to their named-export classes.
- [ ] **Step 2: Run the focused test to prove it fails.** Run `npm test -- test/public-api.test.ts`. Expected: FAIL because the new domain exports do not yet exist.
- [ ] **Step 3: Create both domain class files and barrels.** Each class is an empty exported class with a private constructor; each barrel exports only its class.
- [ ] **Step 4: Add both domain exports.** Add the two barrel exports to `src/core/index.ts`, import and expose both static properties in `src/quanti-fi.ts`, and add explicit `types`, `import`, and `default` targets in `package.json` matching the established domain pattern.
- [ ] **Step 5: Extend package verification.** Add both subpaths and named exports to the `expected` map in `scripts/verify-package.mjs`; include both classes in the root expected export array.
- [ ] **Step 6: Run focused and package tests.** Run `npm test -- test/public-api.test.ts`, then `npm run build` and `npm run verify:package`. Expected: the new root exports, façade identity checks, runtime targets, declaration targets, and subpaths all pass.
- [ ] **Step 7: Commit the scaffold.** Commit only the two domain folders, exports, verifier, and public API test.

### Task 2: Expand the canonical formula and domain catalogue

**Files:**
- Modify: `docs/FORMULA_CATALOG.md`

**Interfaces:**
- Produces a catalogue containing 20 domains, including:
  - StochasticCalculus: Brownian/Wiener process, Itô process, geometric Brownian motion, Itô's lemma, martingale conditions and supported SDE-related models.
  - FundManagement: NAV/NAV per unit, configurable management-fee accrual, performance/incentive fees, high-water mark and hurdle mechanics, crystallization, and supported gross-to-net investor/fund performance.
- Existing owner assignments remain canonical:
  - Sharpe, portfolio variance, volatility targeting and Kelly: PortfolioManagement.
  - BSM, risk-neutral valuation and put-call parity: Derivatives.
  - Bayes, expected value, log returns, OLS and statistical-arbitrage research: QuantitativeAnalysis/shared probability-statistics where generic.
  - Parametric VaR and investment/fund leverage risk: RiskManagement.
  - CAPM: CorporateFinance.
  - Global macro and investment strategy classification: Investment.
  - Long/short construction and exposures: PortfolioManagement.
  - Corporate financial leverage remains CorporateFinance.
  - Correlation and variance primitives remain shared core/statistics.
- Strategy topics are not relabelled as individual formulas.

- [ ] **Step 1: Update the domain inventory.** Add StochasticCalculus and FundManagement to the catalogue table and clarify their respective scopes.
- [ ] **Step 2: Extend existing rows.** Add statistical-arbitrage research to QuantitativeAnalysis; long/short exposure construction to PortfolioManagement; portfolio/fund leverage and short-side risk to RiskManagement; global-macro strategy classification to Investment; preserve corporate financial leverage in CorporateFinance.
- [ ] **Step 3: Clarify FundManagement coverage.** Describe NAV/unitization and configurable fee mechanics without inserting default 2%/20% terms. Distinguish management fees from performance fees and distinguish hurdles from high-water marks.
- [ ] **Step 4: Verify catalogue ownership.** Search all 25 requested topics and confirm each has one canonical owner or an explicitly identified shared-core implementation; leave statuses Planned.

### Task 3: Extend mathematical and strategy research with traceable sources

**Files:**
- Modify: `docs/research/FORMULA_RESEARCH.md`
- Modify: `docs/research/SOURCE_REGISTER.md`

**Interfaces:**
- Add source IDs:
  - S42 — Avellaneda and Lee (2010), statistical arbitrage using PCA/ETF regression and mean-reverting residuals.
  - S43 — CFA Institute (2026), Hedge Funds and Hedge Fund Strategies.
  - S44 — Obłój and Guasoni, The Incentives of Hedge Fund Fees and High-Water Marks.
  - S45 — CFA Institute Research Foundation (2018), Alternative Investments: A Primer for Investment Professionals.
- Add corresponding domain-source mappings for QuantitativeAnalysis, PortfolioManagement, RiskManagement, Investment, FundManagement, and StochasticCalculus.

- [ ] **Step 1: Add quantitative-investing research sections.** Document statistical arbitrage, cointegration/mean-reverting spreads, global macro, long/short construction, leverage measures, and quantitative-fund mandate categories. Make clear that these are model/strategy concepts and that caller-supplied data and assumptions are required.
- [ ] **Step 2: Add fund-economics definitions.** Document NAV and NAV/unit, management-fee accrual using an explicit base/rate/interval/day-count, and performance-fee calculations as contract-driven variants. Explain hard/soft hurdles, high-water marks, catch-up, crystallization, and fee deduction order without imposing one universal waterfall.
- [ ] **Step 3: Preserve fee and exposure boundaries.** State that 2 and 20 is illustrative shorthand, not a default; gross and net leverage are distinct; long and short exposures are separately represented; statistical arbitrage is not guaranteed arbitrage.
- [ ] **Step 4: Add source entries and domain map.** Insert S42–S45 with source tier, link, supported scope, and limitations, then map each source to the relevant domains.
- [ ] **Step 5: Verify research traceability.** Check every new research section against a source-register ID and check the source map includes the new FundManagement domain.

### Task 4: Synchronize architecture, roadmap, checklist, README and implementation plan

**Files:**
- Modify: `docs/superpowers/specs/2026-12-28-quanti-fi-design.md`
- Modify: `MASTERPLAN.md`
- Modify: `ROADMAP.md`
- Modify: `CHECKLIST.md`
- Modify: `README.md`
- Modify: `docs/superpowers/plans/2026-12-28-quanti-fi-implementation-plan.md`
- Modify: `docs/superpowers/specs/2026-12-28-quant-finance-formula-coverage-design.md`

**Interfaces:**
- Produces consistent 20-domain architecture and package descriptions.
- Phase 6 includes FundManagement after the relevant Investment return foundations.
- Phase 7 includes StochasticCalculus before or alongside continuous-time Derivatives dependencies.
- Phase 8 includes statistical-arbitrage research, long/short construction, investment leverage risk, and associated quantitative methods.
- The master implementation plan places the two new domain scaffolds after package foundation and their formula work in the relevant later phases.

- [ ] **Step 1: Update the architecture baseline.** Change the domain count to 20; add both domain paths; add both source folders to the architecture tree; define FundManagement's limited fee/NAV responsibility and StochasticCalculus's process responsibility.
- [ ] **Step 2: Update MASTERPLAN.md and README.md.** Replace stale 18-domain references, list both new import paths, update architecture summaries and public API examples, and preserve the statement that the classes are placeholders.
- [ ] **Step 3: Update ROADMAP.md.** Add FundManagement to the phase following Investment return foundations; add StochasticCalculus to the derivative dependency phase; make the Phase 8 strategy/risk ownership visible.
- [ ] **Step 4: Update CHECKLIST.md.** Add placeholder/API checklist rows for both domains and track their formulas as Planned rather than implemented.
- [ ] **Step 5: Update the master implementation plan.** Include both domains and exports in the package/root façade work, place FundManagement with Investment, and place StochasticCalculus before continuous-time Derivatives methods. Add the six strategy/fund topics to the relevant domain scope. Do not rewrite unrelated implementation tasks.
- [ ] **Step 6: Cross-check documentation links and terminology.** Ensure 18 existing + two new = 20; Tax remains a separate cross-cutting capability, not a twenty-first domain.

### Task 5: Whole-branch review and validation

**Files:**
- Review: all files changed in Tasks 1–4.
- Run: existing repository validation scripts; do not add CI configuration.

**Interfaces:**
- Produces a reviewable branch with no formula implementation falsely marked complete and with package paths matching the new domain folders.

- [ ] **Step 1: Run the full repository check.** Run `npm run check`. Expected: strict typecheck, all Vitest tests, production build, and explicit package verification pass.
- [ ] **Step 2: Inspect package exports.** Confirm there are 20 formula-domain subpaths plus the existing root, tax, and utils paths, with no wildcard entries and matching JS/declaration/default targets.
- [ ] **Step 3: Audit scope coverage.** Search documentation for all 19 original formulas and all six added topics; verify their owner mapping and phase placement.
- [ ] **Step 4: Audit status wording.** Confirm all formula and strategy methods remain Planned; confirm the new classes are scaffolds only.
- [ ] **Step 5: Review the complete branch diff.** Check for accidental duplicate domain folders, stale 18-domain references, incorrect import paths, duplicated shared statistical methods, and unsupported strategy/fee claims.
- [ ] **Step 6: Create the pull request.** Use a title such as `feat: add stochastic calculus and fund management domains`; summarize the two new domain scaffolds, all 25 mapped topics, documentation synchronization, and validation results. Do not merge it automatically.

---

## Plan self-review

- **Spec coverage:** Task 1 covers both public domain scaffolds, root/static exports, package paths, and verifier tests. Task 2 covers the catalogue and ownership of all original formulas plus the six additional topics. Task 3 covers research definitions and S42–S45. Task 4 covers architecture, masterplan, roadmap, checklist, README, and the existing master implementation plan. Task 5 covers full validation, scope audit, and PR preparation.
- **Step granularity:** Every task has a test or review step before implementation, a focused change, and a checkable outcome. Package exports and class scaffolds are grouped because they form one independently reviewable public-API change.
- **Type consistency:** Public class names and subpaths match the design: StochasticCalculus / stochastic-calculus and FundManagement / fund-management.
- **Review focus:** Each of the five risk classes in the header is pinned to the root export tests, fee-contract research, leverage mapping, strategy boundaries, or final branch audit.
- **Proportion:** This plan covers only the coverage-alignment and scaffold PR. It does not implement all requested formulas or a fund-management engine; those require later formula-specific plans and acceptance tests.
