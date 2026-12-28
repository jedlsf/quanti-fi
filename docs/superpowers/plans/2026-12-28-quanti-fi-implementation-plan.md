# QuantiFi Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox syntax for tracking.

**Goal:** Establish the complete QuantiFi TypeScript architecture and deliver its shared financial-computation foundation, reusable utility API, and all required formula domains in dependency order.

**Architecture:** Build one ESM TypeScript package with domain classes under src/core/<domain>, shared pure primitives under src/core, an explicit root façade, and stable package subpath exports. Public money values use Majik Money; precision-sensitive intermediates use an isolated Decimal context.

**Tech Stack:** TypeScript, NodeNext ESM, @thezelijah/majik-money, decimal.js, Vitest, Node package/tarball verification.

**Spec:** docs/superpowers/specs/2026-12-28-quanti-fi-design.md

## Global Constraints

- Package name is @thezelijah/quanti-fi; public library façade is QuantiFi.
- Every financial domain lives under src/core/<domain> and exposes a class with static formula methods.
- Every domain gets a public barrel and an explicit package.json subpath export.
- Shared/repeated logic belongs under src/core; pure functions are preferred.
- src/core/utils/index.ts is the public utility barrel.
- Every currency-bearing value uses MajikMoney; do not create another money abstraction.
- Use decimal.js directly for QuantiFi numeric operations, in a cloned context; do not mutate global Decimal configuration.
- Keep intermediate monetary calculations in Decimal and round only at documented currency-output boundaries.
- Strong TypeScript typing is mandatory. No explicit or inferred any.
- Exported classes, types, interfaces, enums, utilities, and static methods receive complete JSDoc.
- All formulas must specify units, timing, rate basis, assumptions, and rounding behavior.
- Domain methods are static façades over pure functions; no hidden mutable state or network access.
- Tax configuration is caller-owned and immutable; no global initialization, default jurisdiction, statutory rate database, or implicit current-date resolution.
- Tax-aware methods accept an explicit TaxApplication only where tax is relevant; all currency-bearing tax values use MajikMoney.
- Use Vitest and verify the packed package, not just source imports.

## Review Focus

1. **Minor-unit rounding accumulation:** repeated rounding in a loan schedule, NPV, or forecast must not change the mathematically precise intermediate result; test only the final documented rounding boundary.
2. **Mixed currencies:** cash-flow aggregation, price totals, or portfolio calculations must reject mismatched currencies unless an explicit FX conversion is supplied.
3. **Rate and timing ambiguity:** 5% must be represented as 0.05; periodic and annual rates and period-zero versus period-one cash flows must not be confused.
4. **Invalid numeric inputs:** NaN, infinities, zero denominators, invalid period counts, and solver non-convergence must produce stable typed errors or typed result statuses.
5. **Date and convention edges:** leap years, irregular intervals, day-count differences, settlement dates, and local-time-zone offsets must not silently shift cash-flow dates.
6. **Tax profile versioning:** overlapping rule effective windows, missing effective dates, expired rules, and ambiguous version matches must fail deterministically rather than selecting an arbitrary rate.
7. **Tax currency and base boundaries:** progressive thresholds and taxable bases must share a currency; zero and negative taxable bases must follow documented rule/method behavior and never silently become a positive tax amount.

---

## File Structure

The main source structure will be:

~~~text
src/
  index.ts
  quanti-fi.ts
  core/
    index.ts
    numeric/
    validation/
    errors/
    types/
    dates/
    cash-flow/
    rates/
    curves/
    statistics/
    probability/
    linear-algebra/
    solvers/
    modeling/
    tax/
    utils/
      index.ts
      payload/
      factories/
      inspection/
      migrations/
    basic-finance/
    time-value/
    loans-credit/
    accounting/
    business-finance/
    pricing/
    cost-accounting/
    startup-finance/
    saas-economics/
    corporate-finance/
    valuation/
    investment/
    equity-markets/
    fixed-income/
    derivatives/
    portfolio-management/
    quantitative-analysis/
    risk-management/
~~~

Each domain owns its index.ts, public class file, domain types, and co-located tests. Shared algorithms must not be copied into individual domains.

## Task 1: Package, strict TypeScript foundation, and shared numeric contract

**Files:**
- Create: package.json
- Create: tsconfig.json
- Create: tsconfig.build.json
- Create: vitest.config.ts
- Create: src/core/numeric/decimal-context.ts
- Create: src/core/numeric/decimal-input.ts
- Create: src/core/numeric/money-adapter.ts
- Create: src/core/validation/numeric.ts
- Create: src/core/errors/quanti-fi-error.ts
- Create: src/core/types/numeric.ts
- Test: test/core/numeric/decimal-context.test.ts
- Test: test/core/numeric/money-adapter.test.ts
- Test: test/core/validation/numeric.test.ts

**Interfaces:**
- Consumes: MajikMoney from @thezelijah/majik-money; Decimal from decimal.js.
- Produces:
  - DecimalInput = Decimal.Value.
  - An isolated Decimal constructor configured with 100 significant digits and ROUND_HALF_EVEN.
  - toDecimal(value: DecimalInput): Decimal.
  - moneyToDecimal(value: MajikMoney): Decimal, converting major units without passing through a JavaScript number.
  - decimalToMoney(value: DecimalInput, currencyCode: string, rounding?: Decimal.Rounding): MajikMoney.
  - Finite/positive/non-negative/non-zero assertions returning validated Decimal values.
  - A typed QuantiFiError with stable error code and optional structured context.

- [ ] **Step 1: Write failing tests** for decimal string/number input normalization, non-finite rejection, isolation from global Decimal configuration, and money conversion.
- [ ] **Step 2: Run the focused tests** and confirm the missing modules or behaviors fail.
- [ ] **Step 3: Implement the isolated Decimal context and money adapter.** Use MajikMoney.toMajorDecimal().toString() as the bridge into QuantiFi's cloned Decimal constructor. Use MajikMoney.fromMajor(value.toString(), currencyCode, rounding) only at the output boundary.
- [ ] **Step 4: Run focused tests** and verify that precision is preserved until output conversion and that external Decimal configuration is unchanged.
- [ ] **Step 5: Commit** the numeric foundation.

## Task 2: Shared types, validation, dates, cash flows, rates, and solvers

**Files:**
- Create: src/core/types/financial.ts
- Create: src/core/validation/currency.ts
- Create: src/core/validation/period.ts
- Create: src/core/dates/financial-date.ts
- Create: src/core/dates/day-count.ts
- Create: src/core/cash-flow/cash-flow.ts
- Create: src/core/cash-flow/cash-flow-series.ts
- Create: src/core/rates/rate-conversion.ts
- Create: src/core/solvers/root-finding.ts
- Create: src/core/index.ts
- Test: test/core/dates/financial-date.test.ts
- Test: test/core/dates/day-count.test.ts
- Test: test/core/cash-flow/cash-flow-series.test.ts
- Test: test/core/rates/rate-conversion.test.ts
- Test: test/core/solvers/root-finding.test.ts

**Interfaces:**
- Consumes: Task 1 numeric contract and typed errors.
- Produces:
  - Shared signed cash-flow types with explicit period or date.
  - A date-only representation and UTC-safe date arithmetic.
  - Explicit day-count convention identifiers.
  - Pure rate conversion helpers for nominal, effective, periodic, and continuous rates.
  - Root solver results that include convergence status, iteration count, residual, and root value.
  - A shared core barrel that exposes only intended public shared types/functions.

- [ ] **Step 1: Write tests** for period-zero cash flows, date normalization, leap-year day counts, rate conversion round trips, currency mismatch, and root solver convergence/non-convergence.
- [ ] **Step 2: Run tests** to confirm the required primitives are absent.
- [ ] **Step 3: Implement** the smallest pure primitive for each responsibility; keep date, rate, cash-flow, and solver logic separate.
- [ ] **Step 4: Run focused tests** and confirm boundary and error behavior.
- [ ] **Step 5: Commit** the shared financial primitives.

## Task 3: Typed utilities and versioned payload API

**Files:**
- Create: src/core/utils/payload/payload-types.ts
- Create: src/core/utils/payload/build-payload.ts
- Create: src/core/utils/payload/parse-payload.ts
- Create: src/core/utils/inspection/inspect-payload.ts
- Create: src/core/utils/migrations/migrate-payload.ts
- Create: src/core/utils/migrations/upgrade-payload.ts
- Create: src/core/utils/factories/cash-flow-factory.ts
- Create: src/core/utils/factories/scenario-factory.ts
- Create: src/core/utils/index.ts
- Modify: package.json
- Test: test/core/utils/payload.test.ts
- Test: test/core/utils/migrations.test.ts

**Interfaces:**
- Consumes: shared financial types, cash-flow factories, validation, and Majik Money serialization contract.
- Produces:
  - A versioned payload envelope with schema identifier, kind, version, and typed data.
  - Typed payload construction and parsing; all untrusted input enters as unknown.
  - Inspection diagnostics with stable codes and field paths.
  - Explicit, deterministic version-to-version migration and upgrade-to-current operations.
  - src/core/utils/index.ts as the only supported public utilities barrel.

- [ ] **Step 1: Write failing tests** for payload construction, invalid payload parsing, unknown payload kind, inspection diagnostics, deterministic migration, and no-op upgrade of a current payload.
- [ ] **Step 2: Run focused tests** and confirm they fail before implementation.
- [ ] **Step 3: Implement** typed payload codecs/validators and migration functions without any, unsafe prototype revival, or executable payload evaluation.
- [ ] **Step 4: Run focused tests** including malformed nested data and unsupported future versions.
- [ ] **Step 5: Add** the exact ./utils package export and commit.

## Task 3A: Immutable tax profiles, contexts, rule resolution, and tax engine

**Files:**
- Create: src/core/tax/tax.ts
- Create: src/core/tax/tax-profile.ts
- Create: src/core/tax/tax-context.ts
- Create: src/core/tax/tax-rule.ts
- Create: src/core/tax/tax-resolver.ts
- Create: src/core/tax/tax-engine.ts
- Create: src/core/tax/tax-types.ts
- Create: src/core/tax/index.ts
- Modify: src/core/index.ts, src/index.ts, src/quanti-fi.ts, and package.json.
- Test: test/core/tax/tax.test.ts
- Test: packed-package imports for @thezelijah/quanti-fi/tax and QuantiFi.Tax.

**Interfaces:**
- Consumes: Task 1 Decimal and MajikMoney adapters; Task 2 date, validation, and error primitives.
- Produces:
  - TaxProfile.create(input) returns an immutable profile containing caller-defined versioned rules, optional jurisdiction metadata, and optional source references. Profile update helpers return new profiles rather than mutating the original.
  - TaxContext.create({ profile, defaultEffectiveDate? }) returns an immutable reusable context. It contains no process-global or tenant-global state.
  - TaxRule uses a stable rule ID plus version/effective window. The initial calculation union supports percentage rates and marginal progressive brackets.
  - TaxApplication selects one rule from a context and may supply a per-call effective date and narrow rule override. Application date takes precedence over the context default; no current date is inferred.
  - Tax.calculate({ taxableBase, application }) returns a typed result containing the selected rule metadata, taxable base, tax amount, effective rate, and marginal rate. Currency-bearing values use MajikMoney; rates use Decimal.
  - Tax is a static-only public façade. The module exports Tax, TaxProfile, TaxContext, and public tax input/result/rule types.
  - Tax treatment metadata is distinct from the pricing-specific inclusive/exclusive price basis. The engine calculates only the selected rule; the formula/domain decides how the result affects its output.
  - The package exposes ./tax; the root façade exposes QuantiFi.Tax.

- [x] **Step 1: Add profile tests** for defensive copying, immutable updates, unique rule versions, invalid ranges, and rejection of overlapping effective windows for the same rule ID.
- [ ] **Step 2: Run focused profile tests** and confirm the new contracts fail.
- [x] **Step 3: Implement** immutable TaxProfile creation, validation, lookup, and copy-on-write rule updates.
- [ ] **Step 4: Run profile tests** including attempts to mutate caller-owned input arrays and nested rule objects after construction.
- [x] **Step 5: Add context/resolver tests** for application-date-over-context-date precedence, date-less undated rules, required dates for dated rules, expired rules, and ambiguous matches.
- [x] **Step 6: Implement** TaxContext and pure version/date rule resolution without reading the system clock or machine location.
- [x] **Step 7: Add calculation tests** for flat percentage and marginal progressive rules, exact Decimal arithmetic, zero/negative taxable bases, mixed currencies, and output rounding.
- [x] **Step 8: Implement** Tax.calculate using the isolated Decimal context and MajikMoney conversion boundary. Do not add composite/cascading rules in this first pass.
- [x] **Step 9: Confirm** ./tax, named tax exports, and QuantiFi.Tax are included in the explicit package export map and root façade.
- [ ] **Step 10: Run** focused tests, full typecheck, build, and package verification; commit the shared tax foundation. This validation step remains open until executed in a clean environment.

**Integration requirements for later domain tasks:**
- Pricing methods in Task 6 may accept an explicit TaxApplication for tax-inclusive/exclusive price calculations. The method must own gross/net decomposition and never infer price basis.
- CorporateFinance methods in Task 7 may accept an explicit TaxApplication or a documented scalar assumption for after-tax debt cost/WACC; do not silently apply every profile rule.
- Valuation methods in Task 8 may use explicit tax applications for NOPAT/FCFF or supported FCFE variants; taxable base and rate assumption must be documented.
- Additional after-tax return, withholding, and cash-flow formulas may be planned in later domain-specific plans; they are not automatically included in every domain.

## Task 4: Basic financial mathematics and time value of money

**Files:**
- Create: src/core/basic-finance/basic-finance.ts
- Create: src/core/basic-finance/types.ts
- Create: src/core/basic-finance/index.ts
- Create: src/core/time-value/time-value-of-money.ts
- Create: src/core/time-value/types.ts
- Create: src/core/time-value/index.ts
- Test: test/core/basic-finance/basic-finance.test.ts
- Test: test/core/time-value/time-value-of-money.test.ts
- Test: test/core/time-value/cash-flow-valuation.test.ts
- Modify: src/index.ts, src/quanti-fi.ts, src/core/index.ts, and package.json.

**Interfaces:**
- Consumes: numeric, rate, cash-flow, solver, and money-adapter primitives.
- Produces:
  - BasicFinance static methods for percentage, ratio, growth, compounding, discounting, CAGR, and inflation adjustment.
  - TimeValueOfMoney.presentValue(input), futureValue(input), netPresentValue(input), internalRateOfReturn(input), modifiedInternalRateOfReturn(input), annuity and perpetuity methods.
  - Distinct periodic and dated cash-flow methods; no implicit date or period timing.
  - Public signatures: BasicFinance.percentageOf(input: PercentageInput): Decimal; percentageChange(input: PercentageChangeInput): Decimal; compoundGrowth(input: CompoundGrowthInput): Decimal; inflationAdjustedValue(input: InflationAdjustmentInput): Decimal.
  - Public signatures: TimeValueOfMoney.presentValue(input: PresentValueInput): MajikMoney; futureValue(input: FutureValueInput): MajikMoney; netPresentValue(input: NetPresentValueInput): MajikMoney; internalRateOfReturn(input: InternalRateOfReturnInput): RootSolveResult; modifiedInternalRateOfReturn(input: ModifiedInternalRateOfReturnInput): Decimal.

- [ ] **Step 1: Write formula tests** with independently computed examples for 0%, positive and negative rates where valid, period-zero flows, annuity timing, and inflation adjustment.
- [ ] **Step 2: Run tests** to verify the new methods fail.
- [ ] **Step 3: Implement pure formulas** in focused internal modules; expose them through static class methods with explicit result and option types.
- [ ] **Step 4: Verify** Decimal precision, currency matching, solver status, and all public JSDoc.
- [ ] **Step 5: Add** ./basic-finance and ./time-value export paths and commit.

## Task 5: Loans/credit and accounting mathematics — Phase 3 implementation

**Files:**
- Create: src/core/loans-credit/loans-and-credit.ts
- Create: src/core/loans-credit/types.ts
- Create: src/core/loans-credit/amortization.ts
- Create: src/core/loans-credit/credit-metrics.ts
- Create: src/core/loans-credit/index.ts
- Create: src/core/accounting/accounting.ts
- Create: src/core/accounting/types.ts
- Create: src/core/accounting/depreciation.ts
- Create: src/core/accounting/statements.ts
- Create: src/core/accounting/index.ts
- Test: test/core/loans-credit/loans-and-credit.test.ts
- Test: test/core/loans-credit/amortization.test.ts
- Test: test/core/accounting/depreciation.test.ts
- Test: test/core/accounting/statements.test.ts
- Reuse: existing root/core exports and package subpaths; extend the domain barrels with typed exports. The package export map already includes both paths, so no package.json change is required.

**Interfaces:**
- Consumes: the shared MajikMoney/Decimal adapters, validation, rate conversions, date/day-count, cash-flow, and TimeValueOfMoney solver APIs.
- Produces:
  - LoansAndCredit payment, amortization, interest, nominal/EAR, actual-date accrual, remaining/balloon/payoff, named US closed-end APR, named Philippine BSP bank EIR, LTV, DSCR, and simplified expected-loss methods.
  - Accounting depreciation/amortization, accrual/recognition, net/operating working-capital, current/quick ratio, EPS, and typed statement arithmetic.
  - Typed schedule rows, jurisdiction-labelled rate results, and statement results. Currency amounts remain MajikMoney; ratios/rates use the isolated Decimal context.
  - The derived-payment schedule's last payment clears its rounded balance; custom contractual payments preserve residual balloon amounts. Negative amortization is rejected.
  - APR/EIR inputs keep jurisdiction, time basis, method, and net proceeds/cash-flow assumptions explicit; no universal compliance result is implied.
  - Accounting helpers consume caller-classified values and do not determine recognition/presentation policy or certify a reporting framework.

- [x] Add amortization reconciliation, zero-rate, balloon, currency-boundary, depreciation, accrual, ratio, and statement reference/boundary tests.
- [x] Implement reusable schedule, interest, credit-metric, depreciation, and statement calculation modules with typed public façades.
- [x] Preserve explicit timing, day-count, jurisdiction/method, rounding, and caller-classification boundaries.
- [x] Verify the existing root and subpath barrels expose both domain classes and typed contracts.
- [ ] Execute focused Phase 3 tests, full npm run check, and packed-package verification; resolve any failures before merge.

## Task 6: Business finance, pricing, and cost accounting — Phase 4

**Files implemented:**
- Create: src/core/financial/money-calculations.ts for internal MajikMoney/Decimal aggregation and validation helpers.
- Implement: src/core/business-finance/business-finance.ts and types.ts with a public index.ts barrel.
- Implement: src/core/pricing/pricing.ts and types.ts with a public index.ts barrel.
- Implement: src/core/cost-accounting/cost-accounting.ts and types.ts with a public index.ts barrel.
- Test: test/core/business-finance/business-finance.test.ts.
- Test: test/core/pricing/pricing.test.ts.
- Test: test/core/cost-accounting/cost-accounting.test.ts.
- Modify: test/public-api.test.ts; CHECKLIST.md; ROADMAP.md; MASTERPLAN.md; README.md; docs/FORMULA_CATALOG.md; and Phase 4 design/implementation documents.

**Interfaces and formula scope:**
- BusinessFinance: revenue/expense totals; gross, operating, and net profit/margin; contribution amount, ratio, and per-unit contribution; break-even units/revenue; target-profit units; degree of operating leverage; revenue growth; expense/revenue; and after-tax profit with explicit taxable base and TaxApplication.
- Pricing: cost-plus; markup/margin conversion; target gross/contribution margin; single and sequential stacked discounts; TaxApplication-based tax-exclusive and reconciled inclusive decomposition requiring an explicitly additive selected rule; all-units/graduated volume tiers; point/arc elasticity; explicit linear-demand revenue maximum; and assumption-driven value pricing.
- CostAccounting: periodic COGS; explicit direct/indirect and fixed/variable/mixed classifications; variable/mixed cost behavior; single-product CVP; proportional overhead allocation; absorption costing; activity-based costing; standard cost and variance; batch/unit/allocated unit costs.
- All currency-bearing values use MajikMoney. Decimal intermediates are retained until the public currency boundary. Rates, margins, discounts, quantities, elasticity, and driver usage use explicit decimal/quantity units.
- Consumes the existing TaxApplication API; tax application never infers jurisdiction, taxable base, taxability, or whether a quoted amount is inclusive/exclusive.
- Cost classification, relevant range, inventory policy, allocation bases, cost drivers, and standard rates remain caller-owned assumptions.

**Implementation status:**
- [x] Implement all three Phase 4 domain façades and typed public contracts.
- [x] Implement shared money-calculation helpers without introducing a second Money abstraction.
- [x] Preserve existing root and /business-finance, /pricing, /cost-accounting package export targets.
- [x] Add formula IDs, public JSDoc, focused tests, and root/domain-barrel API identity coverage.
- [x] Update formula catalogue, project controls, README, and Phase 4 design/implementation docs.
- [ ] Execute focused Phase 4 tests and resolve failures.
- [ ] Run npm run check and verify the packed package exports.

**Verification commands:**
~~~sh
npm test -- test/core/business-finance/business-finance.test.ts
npm test -- test/core/pricing/pricing.test.ts
npm test -- test/core/cost-accounting/cost-accounting.test.ts
npm test -- test/public-api.test.ts
npm run check
~~~

## Phase 4 exit criteria

- Markup on cost and margin on selling price remain mathematically distinct.
- Sequential discounts apply to the running price rather than being added.
- All tax-sensitive APIs select an explicit rule and taxable base through TaxApplication.
- CVP, overhead allocation, ABC, and unit-cost outputs reconcile under documented rounding.
- Focused tests, the full validation sequence, and packed-package export checks pass.


## Task 7: Startup finance, SaaS economics, and corporate finance — Phase 5

**Detailed design and implementation plan:** [Phase 5 design](../specs/2026-12-28-phase-5-startup-saas-corporate-finance-design.md) · [Phase 5 implementation plan](2026-12-28-phase-5-startup-saas-corporate-finance-implementation-plan.md).

**Files implemented:**
- Implement: src/core/startup-finance/startup-finance.ts, types.ts, and index.ts.
- Implement: src/core/saas-economics/saas-economics.ts, types.ts, and index.ts.
- Implement: src/core/corporate-finance/corporate-finance.ts, types.ts, and index.ts.
- Test: test/core/startup-finance/startup-finance.test.ts.
- Test: test/core/saas-economics/saas-economics.test.ts.
- Test: test/core/corporate-finance/corporate-finance.test.ts.
- Modify: test/public-api.test.ts, root project controls, README, formula catalogue, and Phase 5 design/plan documentation.

**Interfaces and formula scope:**
- StartupFinance: gross/net/average burn, constant and time-varying runway, reserve-aware cash forecasts, funding requirement, simple priced-round dilution, and fully diluted pro forma cap table.
- SaaSEconomics: normalized MRR, run-rate ARR, annual contract value, MRR bridge/forecast, ARPA/ARPU, logo/MRR churn, GRR/NRR, cohort retention, CAC, simple and discounted-cohort LTV, and CAC payback.
- CorporateFinance: CAPM, explicit after-tax cost of debt, market-value capital weights/WACC, leverage ratios, Hamada-style beta transformations, project periodic NPV, and debt/equity component-cost comparison.
- Currency values use MajikMoney. Decimal rates, ratios, shares, quantities, and intermediates use QuantiFi's isolated Decimal context.
- Tax on debt cost is explicit as no tax, a scalar rate, or a TaxApplication over supplied taxable income before the interest deduction. No statutory treatment is inferred.
- Package subpath exports and QuantiFi static façade references already existed; preserve them and export new types through domain barrels without duplicate package mappings.
- SAFE/convertible conversions, option-pool top-ups, statutory tax decisions, automatic SaaS cohort attribution, and market data are out of scope.

**Implementation status:**
- [x] Add the three domain façades, typed contracts, JSDoc, and formula IDs.
- [x] Add focused tests and root/domain-barrel public API assertions.
- [x] Update formula catalogue, roadmap, checklist, masterplan, README, and Phase 5 design/plan.
- [ ] Execute focused Phase 5 tests and public API tests.
- [ ] Run full npm run check.
- [ ] Verify root and all Phase 5 subpaths from the packed package.

**Validation status:** Source and test files are present; test execution, full typecheck, build, and packed-package verification have not been performed in this session.

## Task 8: Investment, equity markets, and valuation

**Files:**
- Create: src/core/investment/investment.ts, types.ts, returns.ts, and index.ts.
- Create: src/core/equity-markets/equity-markets.ts, types.ts, equity-metrics.ts, and index.ts.
- Create: src/core/valuation/valuation.ts, types.ts, dcf.ts, multiples.ts, terminal-value.ts, and index.ts.
- Test: test/core/investment/returns.test.ts
- Test: test/core/equity-markets/equity-metrics.test.ts
- Test: test/core/valuation/dcf.test.ts
- Test: test/core/valuation/comparables.test.ts
- Modify: root/core barrels and package.json.

**Interfaces:**
- Consumes: cash-flow, corporate-finance, statistics, money primitives, and Task 3A TaxApplication for supported tax-adjusted valuation methods.
- Produces:
  - Investment ROI/ROIC/ROE/ROA, CAGR, holding-period, time-weighted, and money-weighted return methods.
  - EquityMarkets EPS, dividend, yield, valuation multiple, beta, and stock metrics.
  - Valuation DCF, FCFF, FCFE, DDM, terminal value, comparable-company, and sensitivity methods.
  - Tax-adjusted NOPAT/FCFF and explicitly supported FCFE variants using a named taxable base and a selected TaxApplication or documented scalar tax assumption.
  - Public signatures: Investment.returnOnInvestment(input: ROIInput): Decimal; compoundAnnualGrowthRate(input: CAGRInput): Decimal; holdingPeriodReturn(input: HoldingPeriodReturnInput): Decimal; riskAdjustedReturn(input: RiskAdjustedReturnInput): Decimal.
  - Public signatures: EquityMarkets.earningsPerShare(input: EPSInput): Decimal; dividendYield(input: DividendYieldInput): Decimal; priceEarningsRatio(input: PERatioInput): Decimal; beta(input: BetaInput): Decimal.
  - Public signatures: Valuation.discountedCashFlow(input: DCFInput): ValuationResult; freeCashFlowToFirm(input: FCFFInput): MajikMoney; freeCashFlowToEquity(input: FCFEInput): MajikMoney; terminalValue(input: TerminalValueInput): MajikMoney; comparableValuation(input: ComparableValuationInput): ValuationResult.

- [ ] **Step 1: Write** return reconciliation, negative/zero investment, dividend, multiple, DCF, and terminal-value tests.
- [ ] **Step 2: Run tests** and confirm the methods fail.
- [ ] **Step 3: Implement** return and valuation calculations using shared dated/periodic cash-flow and discounting primitives.
- [ ] **Step 4: Verify** enterprise/equity value separation, terminal assumptions, and currency consistency.
- [ ] **Step 5: Add** the three export paths and commit.

## Task 9: Fixed income and derivatives

**Files:**
- Create: src/core/fixed-income/fixed-income.ts, types.ts, bond-pricing.ts, day-count-accrual.ts, yield-analytics.ts, and index.ts.
- Create: src/core/derivatives/derivatives.ts, types.ts, forwards.ts, options.ts, swaps.ts, and index.ts.
- Test: test/core/fixed-income/bond-pricing.test.ts
- Test: test/core/fixed-income/yield-analytics.test.ts
- Test: test/core/derivatives/black-scholes.test.ts
- Test: test/core/derivatives/greeks.test.ts
- Modify: root/core barrels and package.json.

**Interfaces:**
- Consumes: date/day-count, rate, curve, solver, probability, and Decimal primitives.
- Produces:
  - FixedIncome coupon schedule, clean/dirty price, accrued interest, yields, duration, convexity, and curve methods.
  - Derivatives forward/futures, swap cash-flow, option payoff, Black-Scholes-Merton, Greeks, and implied volatility methods.
  - Public signatures: FixedIncome.bondPrice(input: BondPricingInput): MajikMoney; yieldToMaturity(input: YieldToMaturityInput): RootSolveResult; duration(input: BondAnalyticsInput): Decimal; convexity(input: BondAnalyticsInput): Decimal.
  - Public signatures: Derivatives.forwardPrice(input: ForwardPricingInput): MajikMoney; blackScholesPrice(input: BlackScholesInput): MajikMoney; greeks(input: GreeksInput): OptionGreeks; impliedVolatility(input: ImpliedVolatilityInput): RootSolveResult; swapCashFlows(input: SwapInput): readonly SwapCashFlow[].
  - Public signatures: QuantitativeAnalysis.linearRegression(input: RegressionInput): RegressionResult; monteCarlo(input: MonteCarloInput): SimulationResult; optimize(input: OptimizationInput): OptimizationResult.
  - Public signatures: PortfolioManagement.portfolioReturn(input: PortfolioReturnInput): Decimal; covarianceMatrix(input: ReturnSeriesInput): readonly (readonly Decimal[])[]; sharpeRatio(input: SharpeRatioInput): Decimal.
  - Public signatures: RiskManagement.valueAtRisk(input: VaRInput): MajikMoney; expectedShortfall(input: ExpectedShortfallInput): MajikMoney; stressTest(input: StressScenarioInput): StressTestResult; sensitivity(input: SensitivityInput): SensitivityResult.

- [ ] **Step 1: Write reference tests** for coupon accrual, clean/dirty reconciliation, yield-price monotonicity, duration/convexity, put-call parity, option bounds, and implied-volatility recovery.
- [ ] **Step 2: Run tests** to verify domain implementations are missing.
- [ ] **Step 3: Implement** explicit instrument conventions and reuse shared root solvers and cash-flow schedules.
- [ ] **Step 4: Verify** negative rates where supported, irregular coupon dates, expiry boundaries, zero volatility, and solver non-convergence.
- [ ] **Step 5: Add** ./fixed-income and ./derivatives paths and commit.

## Task 10: Quantitative analysis, portfolio management, and risk management

**Files:**
- Create: src/core/quantitative-analysis/quantitative-analysis.ts, types.ts, distributions.ts, stochastic-processes.ts, monte-carlo.ts, regression.ts, optimization.ts, and index.ts.
- Create: src/core/portfolio-management/portfolio-management.ts, types.ts, portfolio-metrics.ts, allocation.ts, risk-contribution.ts, and index.ts.
- Create: src/core/risk-management/risk-management.ts, types.ts, var.ts, expected-shortfall.ts, stress-testing.ts, sensitivity.ts, and index.ts.
- Create or refine: src/core/statistics, src/core/probability, and src/core/linear-algebra modules.
- Test: test/core/quantitative-analysis/distributions.test.ts
- Test: test/core/quantitative-analysis/monte-carlo.test.ts
- Test: test/core/quantitative-analysis/regression.test.ts
- Test: test/core/portfolio-management/portfolio-metrics.test.ts
- Test: test/core/portfolio-management/allocation.test.ts
- Test: test/core/risk-management/var.test.ts
- Test: test/core/risk-management/stress-testing.test.ts
- Modify: root/core barrels and package.json.

**Interfaces:**
- Consumes: numeric kernel, probability, statistics, seeded random generation, matrices, and modeling scenarios.
- Produces:
  - QuantitativeAnalysis distribution, stochastic-process, Monte Carlo, regression, and optimization methods.
  - PortfolioManagement expected return, covariance/correlation, allocation, diversification, risk contribution, and portfolio metric methods.
  - RiskManagement VaR, expected shortfall, drawdown, stress, sensitivity, and scenario methods.
  - Reproducible simulation metadata, explicit numerical tolerance, and documented binary64 use where appropriate.

- [ ] **Step 1: Write deterministic tests** for seeded random generation, distribution moments, regression fixtures, covariance symmetry, portfolio weights, VaR/ES reference examples, and scenario shocks.
- [ ] **Step 2: Run tests** and verify missing functionality fails.
- [ ] **Step 3: Implement** reusable numerical algorithms in shared modules and expose domain-specific calculations through static classes.
- [ ] **Step 4: Verify** seed reproducibility, invalid samples, singular matrices, empty portfolios, invalid weights, and tail-probability boundaries.
- [ ] **Step 5: Add** the three export paths and commit.

## Task 11: Root façade, cross-domain verification, and release readiness

**Files:**
- Modify: src/quanti-fi.ts, src/index.ts, every domain barrel, and package.json.
- Create: scripts/verify-package.mjs
- Create: scripts/check-doc-links.mjs
- Create/update: API_REFERENCE.md, CONTRIBUTING.md, SECURITY.md, docs/ROADMAP.md, and docs/FORMULA_CATALOG.md.
- Test: package import tests and cross-domain integration tests.

**Interfaces:**
- Consumes: all implemented domain classes and their stable public barrels.
- Produces: a static QuantiFi façade with read-only references to all 18 formula-domain classes plus the cross-cutting Tax class; root named exports; complete explicit export map including ./tax; packed artifact verification; and traceable formula validation status.

- [ ] **Step 1: Write package tests** that install or unpack the tarball and import the root, each domain path, and ./utils.
- [ ] **Step 2: Run package tests** and confirm missing or misdirected exports fail.
- [ ] **Step 3: Implement** the complete QuantiFi static façade and package metadata; add cross-domain tests for runway, pricing, loan schedules, WACC/DCF, bond cash flows, and portfolio risk.
- [ ] **Step 4: Run the complete release check:** npm run check. Expected: typecheck, Vitest, production build, package export verification, and documentation link checks pass.
- [ ] **Step 5: Review** every formula catalogue entry and public JSDoc; commit release-readiness documentation.

---

## Plan self-review

- **Spec coverage:** all 18 required domains are assigned to Tasks 4–10; shared numeric, money, date, rate, cash-flow, solver, model, and utility requirements are assigned to Tasks 1–3; tax profile/context/engine requirements are assigned to Task 3A; root façade, ecosystem, and package integration are assigned to Task 11.
- **Step granularity:** tasks follow a failing-test, focused implementation, verification, and commit cycle. Detailed formula signatures are finalized with each domain's formula-specific tests rather than guessed in this architecture-level plan.
- **Type consistency:** every domain class name and package path matches the design spec and formula catalogue.
- **Review focus:** all five risk classes above are tied to focused tests in Tasks 1–10.
- **Proportion:** this is a staged master implementation plan. Each domain group still requires a focused follow-up plan and formula acceptance checklist before implementation begins.
