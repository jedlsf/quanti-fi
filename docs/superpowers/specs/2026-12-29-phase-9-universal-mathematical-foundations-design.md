# Phase 9 Design — Universal Mathematical Foundations

**Date:** 2026-12-29  
**Package:** `@thezelijah/quanti-fi`  
**Branch:** `feat/phase-9-universal-mathematical-foundations`  
**Status:** Approved implementation baseline for the consolidated Phase 9 PR.

## 1. Intent

QuantiFi is the universal/root mathematical and calculation SDK for the Majikah ecosystem. Its job is to provide reusable, accurate, documented mathematical foundations and formula families that finance-focused and future industry-focused SDKs can depend on without reimplementing arithmetic, units, numerical methods, statistics, probability, linear algebra, interpolation, optimization, or curve behavior.

The current 18 financial formula domains remain first-class consumers of this foundation. They are not the boundary of QuantiFi's future scope. Domain-specific engines will own industry workflows, external data, mutable business state, and specialized application policy while depending on QuantiFi for shared calculations.

## 2. Goals

- Establish an explicit layered architecture: numerical primitives; universal mathematical foundations; reusable formula families; industry/professional formula domains; consuming industry engines.
- Keep one package, one isolated Decimal context, one monetary abstraction, and one shared validation/error model.
- Publish stable, explicit package subpaths for reusable foundations so consuming SDKs need not import financial façades or rely on deep internal paths.
- Add general-purpose units/dimensional analysis, numerical calculus, interpolation, curves, and bounded scalar optimization.
- Expand core descriptive statistics, probability distributions, and vector/matrix primitives beyond their initial minimal coverage.
- Move reusable normal-quantile and scalar-minimization behavior into shared foundations and make existing QuantitativeAnalysis methods delegate to them.
- Keep current domain APIs source-compatible and preserve their established assumptions and conventions.
- Create a maturity framework (Foundational, Operational, Analytical, Advanced/Specialized) and a professional-coverage baseline that guides future formula expansion without pretending every formula is already implemented.
- Update the canonical architecture, masterplan, roadmap, checklist, README, formula catalogue, and implementation documents.

## 3. Non-goals

- Do not build accounting ledgers, ERP features, invoicing, brokerage/market-data connections, tax filing, investment execution, or other industry application workflows.
- Do not make QuantiFi depend on higher-level Majikah SDKs.
- Do not replace MajikMoney with a generic currency Quantity or introduce an alternative money class.
- Do not silently convert currencies, infer units, infer calendar conventions, or use implicit locale/timezone/current-date behavior.
- Do not attempt to include every known equation, physical constant, statutory rule, probability distribution, or specialist model in one phase.
- Do not claim professional or regulatory completeness from the maturity matrix; it is a coverage-planning instrument.
- Do not add runtime dependencies, CI workflows, live data sources, or a separate universal-math package.

## 4. Approaches considered

### A. Additive universal foundation layer — selected

Keep the existing package and domain structure. Add coherent reusable modules, publish explicit foundation subpaths, and make existing quantitative methods delegate to shared primitives where appropriate. Preserve finance-specific APIs and behavior.

**Trade-off:** The first expansion is broad but deliberately bounded; some domain gaps remain for later formula-completion phases. This minimizes migration and regression risk while creating a stable substrate for future engines.

### B. Extract a separate general-purpose math package

Move units, statistics, numerical methods, matrices, and other foundations into a new package, with QuantiFi depending on it.

**Trade-off:** Cleaner package separation in theory, but creates a second package/versioning/release boundary and a large migration before there is evidence that a separate package is necessary. It conflicts with the explicit goal of QuantiFi itself being the universal root/shared SDK.

### C. Refactor all existing domains and shared code in one pass

Move every formula, curve, rate, date, accounting, statistics, and finance calculation into a newly normalized module tree.

**Trade-off:** It could produce a more uniform architecture, but couples a large behavioral refactor to new functionality and greatly increases compatibility risk. It is not appropriate for this additive milestone.

## 5. Target architecture

```
QuantiFi
├── Numerical primitives
│   ├── isolated Decimal context and input normalization
│   ├── typed errors and validation
│   └── MajikMoney adapters (currency only)
├── Universal mathematical foundations
│   ├── units and dimensional analysis
│   ├── calculus and numerical integration/differentiation
│   ├── interpolation and generic curves
│   ├── statistics and probability
│   ├── vectors and linear algebra
│   ├── root finding and optimization
│   └── reusable dates, rates, and modeling primitives
├── Reusable formula families
│   └── general formulas are added by formula-catalogue phases
├── Industry/professional formula domains
│   ├── existing 18 financial domains
│   └── future industry-neutral or specialist formula modules where reusable
└── Consuming industry engines (separate SDKs; not dependencies of QuantiFi)
    ├── finance/accounting
    ├── commerce/product/service
    ├── subscription/SaaS
    ├── investment/quantitative
    └── future industries
```

Dependency direction is one-way: financial domains may consume shared mathematical foundations; shared foundations must never import financial domain façades. Industry engines may consume QuantiFi; QuantiFi must never import those engines.

## 6. Phase 9 implementation scope

### 6.1 Public foundational entrypoints

Add explicit exports for the existing reusable modules and new foundations. Public subpaths include:

- `./numeric`, `./statistics`, `./probability`, `./linear-algebra`, `./solvers`
- `./units`, `./calculus`, `./interpolation`, `./optimization`, `./curves`
- `./dates`, `./rates`, `./cash-flow`, `./modeling`

Existing financial-domain, `./tax`, and `./utils` paths remain unchanged. All export paths remain explicit; wildcard exports are prohibited. The package verifier must validate runtime and declaration targets for every path.

The `QuantiFi` static namespace will expose readonly namespace references for reusable foundations (Numeric, Statistics, Probability, LinearAlgebra, Solvers, Units, Calculus, Interpolation, Optimization, Curves, Dates, Rates, CashFlow, and Modeling) while retaining all existing domain references.

### 6.2 Units and dimensional analysis

Create `src/core/units/` with:
- immutable UnitDefinition and Quantity input/result contracts;
- dimension vectors over SI base dimensions (length, mass, time, electric current, thermodynamic temperature, amount of substance, luminous intensity);
- validated unit creation and immutable quantities;
- conversion using explicit scale-to-base and optional affine offset;
- addition/subtraction after explicit dimensional compatibility checks and conversion into the left operand's unit;
- multiplication/division and integer powers with derived dimension vectors;
- a small documented SI starter catalogue (length, mass, time, temperature and selected derived units).

Affine units (e.g. Celsius/Fahrenheit) may be converted and compared, but may not be multiplied, divided, or exponentiated. Currency is not an SI dimension and remains MajikMoney-only. No implicit unit inference or mutable global registry is allowed.

### 6.3 Calculus and numerical integration

Create `src/core/calculus/` with:
- first derivative using a five-point central finite-difference stencil;
- second derivative using a five-point central finite-difference stencil;
- composite trapezoidal integration for a scalar function over explicit bounds and interval count;
- composite Simpson 1/3 integration with an even interval count;
- tabulated trapezoidal integration for strictly increasing paired x/y samples.

Bounds, step size, interval count, and tolerance are explicit. The APIs document that these are numerical approximations and reject non-finite function results through Decimal normalization. No symbolic algebra or automatic differentiation is implied.

### 6.4 Interpolation and generic curves

Create `src/core/interpolation/` with:
- linear interpolation over strictly increasing knots;
- log-linear interpolation requiring positive y-values;
- explicit extrapolation policy: error, linear, or flat.

Activate `src/core/curves/` with an immutable Curve built from explicit points and an interpolation policy. Curve lookup delegates to the interpolation primitives; no bootstrapping, smoothing, calibration, market data, or domain-specific curve assumptions are inferred. Existing FixedIncome DiscountCurve methods retain their public behavior during this phase.

### 6.5 Generic scalar optimization

Create `src/core/optimization/` with bounded golden-section minimization and maximization, typed options/results, a required ordered bracket, a positive tolerance, an iteration cap, and explicit convergence diagnostics.

Move the reusable algorithm out of the QuantitativeAnalysis domain: `QuantitativeAnalysis.minimizeScalar` remains source-compatible and delegates to the shared optimization function.

### 6.6 Statistics and probability

Expand statistics with explicit sum/min/max/range, geometric and harmonic means, mean absolute deviation, population/sample skewness and excess kurtosis, and z-score helpers. Estimator/denominator conventions are named in APIs and JSDoc.

Expand probability with uniform and exponential density/CDF methods, binomial and Poisson cumulative probability, shared Bernoulli and lognormal functions, and bounded standard-normal quantile. Existing binomial/Poisson/normal APIs remain compatible. Move standard-normal quantile and Bernoulli/lognormal calculations out of QuantitativeAnalysis; retain the façade methods as delegating wrappers.

### 6.7 Vector and matrix foundations

Expand linear algebra with vector addition/subtraction/scaling, dot product and L1/L2/infinity norms; matrix addition/subtraction/scaling and trace; scale-aware matrix rank; and Cholesky factorization for symmetric positive-definite matrices. Preserve existing matrix signatures and non-mutating behavior. QR/OLS remains in QuantitativeAnalysis for this phase; a future decomposition design may extract it after dedicated numerical stability review.

## 7. Numerical and API policies

- Continue using the cloned 100-significant-digit QuantiFi Decimal context with half-even rounding. Do not mutate decimal.js global configuration.
- Prefer decimal strings for high-precision inputs. Binary64 is allowed only when explicitly documented for algorithms that require it; new Phase 9 core methods should use Decimal arithmetic.
- Use MajikMoney only for currency-bearing values. Physical units and dimensions do not become money types.
- Reject incompatible dimensions, invalid domains, singular/ill-conditioned cases where detectable, non-finite callback results, and unsupported extrapolation with typed QuantiFi errors.
- Inputs are explicit: units, bounds, step sizes, sample estimators, interval counts, extrapolation choices, and optimization controls must not be guessed.
- Public contracts are readonly; constructors/builders return defensive immutable snapshots where nested values are exposed.
- Keep stable exports and backward compatibility. New shared functions may be introduced without removing existing public method names.

## 8. Maturity and professional-coverage model

Each formula family is assessed at four levels:
1. **Foundational:** elementary calculations, units, ratios, rates, base distributions, and primitive transformations.
2. **Operational:** schedules, reconciliations, standard computations, robust input contracts, and repeatable calculation sequences.
3. **Analytical:** decomposition, forecasting, estimation, sensitivity, optimization, and scenario analysis.
4. **Advanced/Specialized:** specialist methods, model variants, jurisdiction/standard-specific treatments, and advanced numerical techniques.

The matrix is directional, not a certification. Phase 9 improves shared foundations. Subsequent roadmap milestones complete general formula families, deepen existing professional/financial domains, add workflow models, and then validate package/release readiness.

Professional coverage target profiles:
- CFO/finance director: financial planning, cash and liquidity analysis, capital allocation, forecasting, performance and risk.
- Accountant/controller: reconciliations, reporting arithmetic, inventory, leases, impairment, tax treatments, consolidation and cost accounting.
- Investment analyst: financial statement analysis, equity/fixed-income valuation, credit, derivatives and performance.
- Quantitative finance: probability, estimation, time series, stochastic processes, linear algebra, optimization and model validation.
- Investor/portfolio manager: asset allocation, attribution, risk, performance and scenario analysis.
- Startup entrepreneur: pricing, unit economics, runway, cash forecasting, funding and dilution.

These profiles describe formula coverage that QuantiFi can support; application workflows and authoritative policies remain with consuming industry engines.

## 9. Compatibility and migration

- Do not rename or remove the 18 financial domain classes or existing methods.
- Keep the current root exports and domain package paths.
- Add only explicit package subpaths; package verification and public API tests must be updated in the same change.
- `QuantitativeAnalysis.normalQuantile`, `bernoulliProbability`, `lognormalProbabilityDensity`, and `minimizeScalar` keep their current signatures and delegate to shared primitives.
- The existing tabulated trapezoidal method remains available and delegates to the shared calculus implementation.
- Existing FixedIncome curve contracts remain unchanged; new generic curves are additive.

## 10. Validation strategy

- Unit conversion tests cover compatible/incompatible dimensions, affine temperature conversion, and compound-unit arithmetic.
- Calculus tests cover known derivatives/integrals, reversed bounds, invalid steps, odd Simpson interval counts, and non-finite callbacks.
- Interpolation/curve tests cover exact knots, interior interpolation, all extrapolation policies, duplicate/non-monotone knots, and non-positive log-linear y-values.
- Optimization tests cover convex minima/maxima, endpoint optima, invalid brackets, iteration exhaustion, and convergence diagnostics.
- Statistics/probability tests cover small samples, zero/negative domains, probability boundaries, distribution symmetry/tails, and estimator conventions.
- Linear algebra tests cover dimension mismatches, non-mutation, rank deficiency, positive-definite Cholesky and symmetric validation.
- Compatibility tests assert existing QuantitativeAnalysis methods return the same results through shared implementations.
- Package verification must test every explicit export's JS and declaration files.
- Run focused tests, complete `npm run check`, and packed-package imports from a clean install before merge. If the repository cannot execute the commands in the current environment, report that honestly and leave the PR in draft until a verified run is available.

## 11. Future roadmap after Phase 9

- Phase 10 — General Mathematical Formula Catalogue: arithmetic/algebra, geometry, trigonometry, measurement, discrete mathematics, and additional reusable formula families with research and tests.
- Phase 11 — Professional/Industry Domain Completion: formula-level gap closure for all current domains, prioritized against the six professional profiles and maturity levels; add further domains only where they represent reusable mathematical formula families.
- Phase 12 — Cross-Domain Models and Industry Engine Integration: reusable model composition and consumer examples; industry-specific workflow engines remain separate packages.
- Phase 13 — Validation, documentation, compatibility and release readiness.

Phase numbers and ordering replace the old Phase 9 cross-domain integration slot; no current domain implementation is removed.
