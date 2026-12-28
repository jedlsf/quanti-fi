# QuantiFi Architecture Design

**Status:** Finalized architecture baseline; implementation proceeds by roadmap phase  
**Date:** 2026-12-28  
**Package:** @thezelijah/quanti-fi  
**Public library class:** QuantiFi

## 1. Intent

QuantiFi will be a comprehensive, modular TypeScript SDK for financial mathematics and financial modelling. It must serve developers implementing ordinary business calculations as well as developers building investment, fixed-income, derivatives, portfolio, and quantitative-finance systems.

The library is intended to be reusable by Majikah SDKs, especially Majik Product, Majik Service, and Majik Subscription. It centralizes financial formulas and calculation conventions so those packages do not develop subtly different implementations of the same pricing, costing, cash-flow, and financial metrics.

The repository began as a planning-only repository. The package foundation scaffold establishes the ESM package, strict TypeScript configuration, root façade, domain entrypoint placeholders, shared-core directory layout, and explicit subpath export map. It does not implement financial formulas; formula behavior is delivered and validated phase by phase.

## 2. Goals

1. Implement the 18 requested financial domains, with a formula catalogue that makes coverage measurable.
2. Publish one cohesive TypeScript package with separate public import paths for every domain.
3. Provide a named static class for each domain; domain methods are static and delegate to pure, reusable functions.
4. Keep shared mathematics, validation, numerical algorithms, date conventions, cash-flow handling, and repeated logic under src/core.
5. Use @thezelijah/majik-money as the only money/currency abstraction.
6. Use decimal.js for high-precision scalar financial mathematics and numerical calculations where appropriate.
7. Provide strongly typed inputs, outputs, errors, payloads, and helpers. Explicit or inferred any is prohibited.
8. Provide src/core/utils/index.ts as a public utility barrel for typed construction, payload creation, parsing, inspection, migration, and upgrade operations.
9. Document public APIs with JSDoc that explains formulas, variables, units, conventions, assumptions, rounding, and failure conditions.
10. Establish tests and packaging practices that prevent a formula from being considered complete merely because it compiles.
11. Provide reusable, immutable tax profiles and explicit calculation contexts through a dedicated `src/core/tax` module and the public `./tax` package subpath, without global tax state or embedded statutory defaults.

## 3. Non-goals

The core package will not:
- Fetch or license live stock, bond, FX, macroeconomic, or market data.
- Connect to brokerages, banks, payment processors, or exchanges.
- Execute trades, move money, or maintain an accounting ledger.
- Replace bookkeeping, tax filing, audit, or regulatory reporting software.
- Make investment decisions or present its outputs as financial advice.
- Depend on Majik Product, Majik Service, Majik Subscription, or other higher-level Majikah SDKs.
- Claim universal accounting, tax, or regulatory compliance without separately specified and validated rules.

## 4. Architecture approaches considered

### A. One modular package with domain subpath exports — selected

All domains live in one TypeScript package. Each domain has its own folder, barrel, class, types, tests, and package export path. Common algorithms live in shared src/core modules and are consumed by domain façades.

**Benefits:** one release/version, shared types, no duplicated numeric or date logic, straightforward integration with the Majikah SDK ecosystem, and tree-shakeable domain imports.

**Trade-off:** the package has a broad internal codebase and needs disciplined module boundaries.

This is the selected approach. It matches the requested src/core/<domain> structure, class-based API, and per-domain package exports.

### B. A multi-package monorepo

Each finance domain would be independently published and an umbrella package would re-export them.

**Benefits:** independently versionable packages and potentially smaller installation footprints.

**Trade-offs:** dependency/version coordination, more release management, and extra complexity for shared types and calculation primitives. It also does not match the requested single package name and package export map.

Not selected.

### C. A TypeScript façade over external finance engines

QuantiFi would wrap QuantLib, Strata, Python, or JVM engines.

**Benefits:** potential access to mature specialized algorithms.

**Trade-offs:** runtime bridges, deployment and browser constraints, type conversion, foreign-language debugging, and a weaker native TypeScript experience.

Not selected for the core. External engines may later be used as reference or optional interoperability targets, but must not be required for normal QuantiFi calculations.

## 5. Package and public API

### Package identity

- Package name: @thezelijah/quanti-fi
- Main public class: QuantiFi
- TypeScript, ESM, declaration files, and explicit package exports.
- Follow established Majik SDK conventions: sideEffects false, dist build output, package verification, Vitest, and a check command that runs typecheck, tests, build, and package verification.

### API shape

The root entrypoint exports:
- QuantiFi, a static-only façade exposing domain classes as static references.
- Each domain class as a named export.
- Public domain input, output, options, and result types.
- Stable shared public types that consumers need to compose calculations.

Every domain class exposes applicable formulas through static methods. Domain methods are façades over pure functions; they do not keep mutable financial state.

Example:

~~~ts
import { MajikMoney } from "@thezelijah/majik-money";
import { TimeValueOfMoney } from "@thezelijah/quanti-fi/time-value";

const result = TimeValueOfMoney.netPresentValue({
  cashFlows: [
    { period: 0, amount: MajikMoney.fromMajor("-100000", "PHP") },
    { period: 1, amount: MajikMoney.fromMajor("60000", "PHP") },
    { period: 2, amount: MajikMoney.fromMajor("60000", "PHP") },
  ],
  discountRatePerPeriod: "0.10",
});
~~~

The example establishes the intended call shape; final signatures are locked by each domain's implementation plan and tests.

### Domain classes and import paths

| Source folder | Public class | Package path |
|---|---|---|
| src/core/basic-finance | BasicFinance | @thezelijah/quanti-fi/basic-finance |
| src/core/time-value | TimeValueOfMoney | @thezelijah/quanti-fi/time-value |
| src/core/loans-credit | LoansAndCredit | @thezelijah/quanti-fi/loans-credit |
| src/core/accounting | Accounting | @thezelijah/quanti-fi/accounting |
| src/core/business-finance | BusinessFinance | @thezelijah/quanti-fi/business-finance |
| src/core/pricing | Pricing | @thezelijah/quanti-fi/pricing |
| src/core/cost-accounting | CostAccounting | @thezelijah/quanti-fi/cost-accounting |
| src/core/startup-finance | StartupFinance | @thezelijah/quanti-fi/startup-finance |
| src/core/saas-economics | SaaSEconomics | @thezelijah/quanti-fi/saas-economics |
| src/core/corporate-finance | CorporateFinance | @thezelijah/quanti-fi/corporate-finance |
| src/core/valuation | Valuation | @thezelijah/quanti-fi/valuation |
| src/core/investment | Investment | @thezelijah/quanti-fi/investment |
| src/core/equity-markets | EquityMarkets | @thezelijah/quanti-fi/equity-markets |
| src/core/fixed-income | FixedIncome | @thezelijah/quanti-fi/fixed-income |
| src/core/derivatives | Derivatives | @thezelijah/quanti-fi/derivatives |
| src/core/portfolio-management | PortfolioManagement | @thezelijah/quanti-fi/portfolio-management |
| src/core/quantitative-analysis | QuantitativeAnalysis | @thezelijah/quanti-fi/quantitative-analysis |
| src/core/risk-management | RiskManagement | @thezelijah/quanti-fi/risk-management |
| src/core/tax | Tax | @thezelijah/quanti-fi/tax (cross-cutting capability; not a 19th formula domain) |

Each domain folder owns its index.ts barrel, static class file, domain-specific types, and focused tests. The foundation scaffold creates the barrel and an empty static class placeholder for every planned domain. These placeholders establish module boundaries only: they do not imply that any formula is implemented. The root barrel re-exports the placeholders, and the QuantiFi façade exposes the same class references without duplicating calculations.

## 6. Internal architecture and DRY rules

The repository uses a modular monolith with dependency direction from domain façades to shared core primitives.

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

Rules:

- A repeated algorithm is implemented once in its lowest sensible shared core module.
- Domain classes do not copy/paste shared formula bodies. They validate domain-specific inputs and delegate to pure functions.
- A domain may compose another domain's documented public behavior only where that dependency is one-way and architecturally justified. Shared algorithms belong in core to prevent circular domain imports.
- Shared code must be genuinely reusable. Do not move domain-specific formulas into generic utility files solely to satisfy DRY.
- Keep files focused by responsibility; use local domain types for domain-specific concepts.
- No hidden mutable state, implicit network calls, or global configuration changes in calculations.

### Shared core responsibilities

- numeric: isolated Decimal context, input normalization, precision policy, rounding, scalar arithmetic adapters.
- validation: finite-value, range, array, currency, period, frequency, and date validation.
- errors: typed QuantiFi errors with stable error codes and useful context.
- types: shared input, result, rate, period, currency, and calculation-option contracts.
- dates: date-only normalization, UTC-safe date arithmetic, day counts, and later business-day calendars.
- cash-flow: signed cash-flow series, timeline alignment, aggregation, discounting, and shared cash-flow validation.
- rates: rate conversion, periodicity, nominal/effective rate handling, and compounding conventions.
- curves: shared term-structure and discount-factor primitives for fixed income and valuation.
- statistics and probability: reusable statistical summaries and probability distributions.
- linear-algebra: matrices, vectors, covariance, and numerical operations required by quant and portfolio domains.
- solvers: root finding and convergence diagnostics for IRR, yields, implied volatility, and numerical calibration.
- modeling: reusable periods, assumptions, forecasts, scenario composition, and sensitivity infrastructure.
- tax: immutable tax profiles, versioned rules, reusable calculation contexts, effective-date resolution, and pure tax calculations; it does not contain a statutory rules database.

## 7. Money, decimal precision, and numeric contracts

### Money contract

@thezelijah/majik-money is mandatory for currency-bearing public values. QuantiFi must not define another Money class, currency class, or incompatible monetary wrapper.

Use:
- MajikMoney for prices, costs, revenues, balances, investments, cash flows, bond prices, loan principal, and other currency-bearing amounts.
- Decimal for rates, percentages, yields, ratios, multiples, probabilities, volatility, duration, sensitivities, and other dimensionless or non-currency numerical results.
- Explicit currency codes and explicit FX conversion for cross-currency calculations. Never add or aggregate different currencies implicitly.

### Important precision boundary

Majik Money stores amounts in currency minor units and its ordinary monetary operations round to minor-unit precision. Therefore, QuantiFi must not repeatedly convert every intermediate step of a multi-stage formula into a MajikMoney result.

For precision-sensitive calculations:
1. Read a money input through toMajorDecimal().
2. Convert its decimal string into QuantiFi's internal Decimal constructor.
3. Keep intermediate calculations in Decimal without currency-minor-unit rounding.
4. Convert the final monetary output through MajikMoney.fromMajor(...) at the documented output/settlement boundary, using an explicit or documented rounding mode.

This avoids cumulative rounding error in NPV, amortization, discounted cash flows, loan schedules, and multi-period projections while preserving Majik Money as the public monetary abstraction.

### Decimal dependency and context

Declare both @thezelijah/majik-money and decimal.js as direct runtime dependencies. Majik Money currently uses decimal.js ^10.6.0; QuantiFi should use a compatible ^10.6.0 range unless a later verified compatibility review changes it.

Use an isolated Decimal clone/context for QuantiFi's internal operations. Do not call global Decimal.set() or otherwise mutate shared Decimal configuration. Start with a documented 100-significant-digit precision and ROUND_HALF_EVEN default, with rounding overrides at explicit result boundaries where relevant. No domain may silently establish a different global precision or rounding configuration.

For high-volume numerical algorithms such as Monte Carlo, matrix routines, and regression, a binary64 (number / Float64Array) computational path may be used where algorithmic performance requires it. Those algorithms must document their precision/tolerance contract, deterministic seed behavior where applicable, and conversion boundary. They must not silently substitute binary floating point into money arithmetic.

### Scalar inputs and outputs

- Accept decimal inputs through a shared typed alias based on Decimal.Value (numbers are allowed for convenience; strings are recommended for exact financial inputs).
- Rates are decimal fractions: "0.05" means 5%, not 5.
- Names must communicate units and periodicity, such as annualRate, monthlyRate, discountRatePerPeriod, and volatilityAnnualized.
- Counts and indexes remain integers; currency values remain Majik Money; scalar mathematical results remain Decimal unless a documented numerical algorithm returns a typed binary64 result.
- Reject non-finite values, invalid periods, invalid frequencies, zero denominators, and incompatible currencies with typed errors rather than returning accidental NaN or Infinity.

## 8. Financial conventions

Financial formulas can differ by convention even when the formula name is the same. Every method must document applicable conventions.

- Cash-flow signs: positive values are inflows/receipts; negative values are outflows/investments.
- Timing: period-indexed cash flows explicitly identify period zero and subsequent periods. Date-based flows use explicit dates.
- NPV/IRR: periodic and dated variants are separate APIs (for example NPV/IRR and XNPV/XIRR). Cash-flow timing is never guessed.
- Rates: rate values are decimal fractions; annual, periodic, nominal, effective, and continuous rates are distinguishable.
- Rounding: calculation precision is preserved internally. Rounding occurs at documented output or settlement boundaries.
- Dates: date-only financial dates are normalized without local-time-zone drift. Day-count conventions are explicit when interest accrues across dates.
- Debt and bonds: schedules expose the selected payment frequency, compounding rule, day-count convention, settlement date, and clean/dirty price meaning when relevant.
- Financial statements: statement calculations depend on explicit input classification and accounting basis. A computed statement is not automatically a claim of IFRS, US GAAP, or tax compliance.
- SaaS metrics: gross/revenue/logo churn, gross/net retention, cohort vs. aggregate LTV, and MRR/ARR inclusion rules must be distinguished.
- Valuation: terminal-value method, forecast horizon, discount rate, and cash-flow definition are explicit.
- Solver results: root-finding APIs expose convergence information and document non-convergence and multiple-root behavior instead of silently returning an arbitrary answer.

## 9. Domain responsibilities

The complete formula inventory is tracked in FORMULA_CATALOG.md. High-level responsibility is:

1. BasicFinance: percentages, ratios, growth, compounding, discounting, inflation adjustment, and rate primitives.
2. TimeValueOfMoney: PV, FV, NPV/XNPV, IRR/XIRR, MIRR, annuities, perpetuities, and continuous compounding.
3. LoansAndCredit: loan payment calculations, amortization schedules, APR/EAR, accrued interest, balloon payments, payoff, and credit/default metrics.
4. Accounting: depreciation, amortization, accrual calculations, working capital, accounting ratios, and statement construction from typed inputs.
5. BusinessFinance: revenue and expense analysis, gross/net/operating/contribution margins, contribution, break-even, and operating leverage.
6. Pricing: cost-plus and target-margin pricing, markup, discounting, price elasticity, tier/volume pricing, and explicit value-based pricing models.
7. CostAccounting: COGS, cost classification, overhead allocation, absorption costing, activity-based costing, and cost variances.
8. StartupFinance: cash burn, runway, cash forecasting, funding requirement, financing scenarios, and cap-table dilution.
9. SaaSEconomics: MRR/ARR, ARPA, CAC, LTV variants, churn, retention, expansion/contraction, cohort metrics, and CAC payback.
10. CorporateFinance: CAPM, WACC, capital structure, cost of equity/debt, leverage, and capital budgeting.
11. Valuation: DCF, FCFF, FCFE, DDM, comparable-company valuation, valuation multiples, and terminal value.
12. Investment: ROI, ROIC, ROE, ROA, CAGR, holding-period, time-weighted, money-weighted, and risk-adjusted returns.
13. EquityMarkets: equity return and dividend metrics, EPS, earnings and price multiples, beta, and stock valuation inputs.
14. FixedIncome: bond price, coupons, yield/YTM/YTC, accrued interest, clean/dirty price, duration, convexity, and curve analytics.
15. Derivatives: forwards, futures, swaps, options, Black-Scholes-Merton, Greeks, implied volatility, and later numerical pricing methods.
16. PortfolioManagement: allocation, weights, portfolio return, covariance, correlation, diversification, risk contribution, and optimization.
17. QuantitativeAnalysis: distributions, stochastic processes, random sampling, Monte Carlo, regression, matrix methods, and optimization.
18. RiskManagement: VaR, expected shortfall, drawdown, stress/scenario testing, and sensitivity analysis.

Cross-cutting financial forecasting and scenario composition live in shared core/modeling; they are reused by startup, SaaS, corporate, valuation, and risk domains.

### Cross-cutting tax profiles and contexts

Tax is a shared capability, not a separate nineteenth formula domain. Its implementation lives in src/core/tax/ and is exposed as @thezelijah/quanti-fi/tax; the root façade also exposes QuantiFi.Tax. The module exports Tax, TaxProfile, TaxContext, and their public rule/application/result types.

A consumer creates an immutable TaxProfile containing caller-defined, versioned rules and optional jurisdiction/source metadata. A reusable immutable TaxContext binds that profile and may carry a default effective date. A tax-aware calculation receives an explicit TaxApplication selecting the rule; the per-call effective date overrides the context date. No current date, machine location, jurisdiction, or default tax rate is inferred.

The initial rule models are flat percentage and marginal progressive brackets. Rule treatment (additive, withholding, deduction, or informational) is descriptive; the consuming formula owns the financial meaning and whether the computed amount changes a gross amount, net amount, taxable base, or cash flow. Inclusive/exclusive price handling is a pricing-specific convention, not a universal tax-rule behavior. The engine calculates only the selected rule, never every rule in a profile automatically.

Tax-aware methods accept a nested optional tax application only where relevant. Omitting it preserves the formula's documented no-tax behavior. A per-call override takes precedence over the selected profile rule without mutating the profile. Missing, ambiguous, expired, or incompatible rules produce typed errors.

This module does not provide a legal tax database, file returns, determine a taxpayer's liability, or claim statutory compliance. Majik Invoice is not a dependency; a future adapter may map invoice tax details into QuantiFi rules without importing invoice-specific semantics into the core.

See the [Tax Profile and Calculation Context Design](./2026-12-28-tax-profile-context-design.md) for the complete contract and boundaries.

## 10. Utilities API

The required public entrypoint is:

~~~ts
import { /* typed helpers */ } from "@thezelijah/quanti-fi/utils";
~~~

Source path: src/core/utils/index.ts.

Organize utility implementations by responsibility:
- payload/: build and serialize versioned QuantiFi payload envelopes.
- factories/: convenience constructors/builders for common typed input objects such as cash flows, periods, assumptions, and scenarios. These must delegate to canonical constructors/validators instead of duplicating validation.
- inspection/: inspect payload shape, version, kind, and validation diagnostics without unsafe casts.
- migrations/: explicit version-to-version payload transformations and upgrade-to-current helpers.

The stable utility surface should include typed equivalents of:
- payload builders,
- parsers that accept unknown and validate before returning typed data,
- inspection and diagnostics,
- explicit migration,
- upgrade to the current payload schema,
- useful typed input factories.

Payloads must carry a schema identifier, payload kind, and version. Migrations must be deterministic, testable, and explicit. Do not evaluate executable payload content, trust serialized prototypes, or use any to shortcut parsing. Keep math algorithms out of utils; those belong in their shared mathematical module.

The package export must resolve exactly as follows:

~~~json
"./utils": {
  "types": "./dist/core/utils/index.d.ts",
  "import": "./dist/core/utils/index.js",
  "default": "./dist/core/utils/index.js"
}
~~~

## 11. Package export map

Each domain gets an explicit export-map entry with types, import, and default targets. Do not use a wildcard export for domain APIs. The source barrel for each domain is built to dist/core/<domain>/index.js and index.d.ts.

The package.json must expose:
- . for the root barrel and QuantiFi façade,
- one explicit subpath for each of the 18 formula domains in the table above,
- ./utils for src/core/utils/index.ts,
- ./tax for src/core/tax/index.ts,
- optional ./types only if a stable type-only entrypoint is warranted.

The foundation scaffold must ensure every declared import and declaration target is emitted by the build and verified from the packed-package layout. Domain exports initially resolve to named placeholder classes; behavior is added in later phases.

Use package verification to import the root and every declared subpath from the packed artifact, not only from the source tree.

## 12. TypeScript and code quality

- strict: true, noImplicitAny: true, noUncheckedIndexedAccess: true, exactOptionalPropertyTypes: true, and useUnknownInCatchVariables: true.
- Explicit return types on exported functions and public static methods.
- No explicit any; parsed and external values begin as unknown and pass runtime type guards.
- Avoid unsafe type assertions. Assertions require a documented invariant and should be rare.
- Public classes, interfaces, type aliases, enums (if any), and public methods receive JSDoc.
- JSDoc includes formula, variable meaning, input units, output units, assumptions, convention, rounding, and thrown errors where applicable.
- Prefer immutable input/output data structures and pure functions.
- Use .js specifiers in relative ESM imports under NodeNext resolution.
- Do not expose internal numeric implementation files as public package entrypoints.

## 13. Testing and verification

Each formula is complete only when its tests, documentation, and public export are complete.

Testing layers:
1. Unit tests for every public formula and each documented error path.
2. Reference/golden-value tests against independently calculated examples or recognized finance references.
3. Invariant/property tests, including compounding inverse relationships, PV/FV consistency, cash-flow sign behavior, bond-price/yield monotonicity, option bounds/parity, and portfolio-weight constraints where mathematically applicable.
4. Boundary tests for zero and negative rates where valid, leap years, irregular dates, mixed currencies, minor-unit rounding, empty inputs, non-finite values, solver non-convergence, and multiple IRR roots.
5. Cross-domain tests for pricing-to-margin, loan-to-cash-flow, startup runway, WACC-to-DCF, bond cash flows, and portfolio risk.
6. Packed-package tests that import every root and subpath export.

Use Vitest. The release check should run typecheck, tests, build, packed-package/export verification, and documentation-link checks. Numerical tests should compare Decimal values with explicit tolerances and avoid brittle floating-point equality.

## 14. Majikah ecosystem compatibility

Dependency direction is:

~~~text
MajikMoney
    ↑
QuantiFi
    ↑
Majik Product / Majik Service / Majik Subscription / other consuming SDKs
~~~

- QuantiFi depends on @thezelijah/majik-money (currently ^2.2.0) and decimal.js (currently ^10.6.0).
- QuantiFi must not depend on Majik Product, Majik Service, or Majik Subscription.
- Consuming SDKs should import only the domain subpaths they need.
- Reuse MajikMoney instances and public types directly; never convert them into a QuantiFi-specific money class.
- Cross-SDK examples and compatibility tests should verify that currency identity, decimal conversion, and serialization behave consistently.
- Product and Service are expected to use business finance, pricing, and cost accounting; Subscription is expected to use pricing, SaaS economics, forecasting, and applicable accounting calculations.
- Consuming SDKs may create and reuse isolated TaxProfile/TaxContext instances per business, account, or tenant; tax configuration must never be stored in QuantiFi process-global state.

## 15. Implementation boundaries

Build the shared numeric and modelling foundations before domain implementation. Deliver domains in dependency order, not in arbitrary catalogue order. Advanced quantitative modules must not block useful business-finance foundations.

The roadmap is staged in ROADMAP.md. Each major domain group should receive a focused follow-up implementation plan before code is written, with a formula-by-formula acceptance checklist derived from FORMULA_CATALOG.md.

## 16. Foundation scaffold boundary

The initial repository scaffold includes:
- A public ESM TypeScript package manifest with explicit export entries for the root, 18 formula domains, tax, and utils.
- A root QuantiFi façade and named exports for all domain placeholder classes.
- A source barrel and static placeholder class for each formula domain.
- Dedicated shared-core folders and barrels for numeric, validation, errors, types, dates, cash flows, rates, curves, statistics, probability, linear algebra, solvers, modelling, tax, and utilities.
- Build, typecheck, Vitest, and package-export verification configuration.

These files are scaffolding. Empty classes and barrels are not formula implementations. The root CHECKLIST.md, ROADMAP.md, and MASTERPLAN.md are the operational project controls; the formula catalogue and research documents remain under docs/.

## 17. Acceptance criteria for the architecture

- All 18 domain names, public classes, and package paths are stable and documented.
- Money is exclusively represented by Majik Money.
- Decimal precision and final currency rounding boundaries are explicit.
- Shared algorithms have a single canonical implementation under src/core.
- Every domain's public API is class-based with static methods and domain barrels.
- src/core/utils/index.ts is a stable, typed utility entrypoint.
- No domain relies on a network data source or higher-level Majik SDK.
- Formula scope, conventions, tests, and release criteria are traceable in documentation.
- The immutable tax profile/context engine is available from ./tax and QuantiFi.Tax, with explicit per-calculation rule selection and no implicit statutory defaults.
