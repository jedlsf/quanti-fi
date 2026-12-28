# QuantiFi — Universal Mathematical SDK Architecture

**Status:** Phase 10 implementation baseline (validation pending)  
**Package:** `@thezelijah/quanti-fi`

## Purpose

QuantiFi is the universal mathematical and calculation foundation for the Majikah ecosystem. It is the shared dependency that future industry-focused SDKs use for reusable mathematical functions, formula families, numerical algorithms, measurement, and calculation contracts.

QuantiFi is not a finance-only product. Its current 18 financial domains are the first extensive industry-oriented formula collection built on the same root SDK. Future finance, commerce, subscription, investment, scientific, and other industry engines should consume QuantiFi rather than reimplementing general calculations.

## Layer model

| Layer | Responsibility | Examples |
|---|---|---|
| 1. Numerical primitives | Scalar representation, precision, error contracts, conversion boundaries | isolated Decimal, DecimalInput, QuantiFiError, MajikMoney adapters |
| 2. Universal mathematical foundations | Reusable math independent of an industry workflow | units, calculus, interpolation, curves, statistics, probability, linear algebra, solvers, optimization |
| 3. Reusable formula families | Formula collections that have broad use across multiple fields | growth, distributions, regression, measurement, geometry and other formula catalogues |
| 4. Industry/professional formula domains | Formulas whose variables, conventions and assumptions are specific to a professional domain | current finance domains, and later specialized formula domains |
| 5. Industry engines | Stateful workflows, application policy, external data and domain operations | accounting engine, investment engine, subscription engine; separate packages consuming QuantiFi |

The dependency graph is deliberately one-way:

```
Industry Engines
       │
       ▼
Industry / Professional Formula Domains
       │
       ▼
Reusable Formula Families
       │
       ▼
Universal Mathematical Foundations
       │
       ▼
Numerical Primitives
```

Lower layers must not import higher layers. QuantiFi must not depend on industry engines or other higher-level Majikah SDKs.

## Public foundation entrypoints

Foundation APIs are available from the package root and from explicit public subpaths. The Phase 9 export surface includes:

| Subpath | Purpose |
|---|---|
| `/numeric` | Isolated Decimal context, normalization, and MajikMoney adapters |
| `/statistics` | Descriptive statistics and paired-sample metrics |
| `/probability` | Distributions, density/CDF functions, quantiles |
| `/linear-algebra` | Vector/matrix operations and decompositions |
| `/solvers` | Root finding and convergence diagnostics |
| `/units` | SI dimensions, unit definitions, physical quantities and conversions |
| `/calculus` | Numerical derivatives and integration |
| `/interpolation` | Linear and log-linear interpolation |
| `/optimization` | Bounded scalar optimization |
| `/curves` | Immutable generic scalar curves |
| `/dates` | Date-only and day-count primitives |
| `/rates` | Rate conversion and compounding functions |
| `/cash-flow` | Signed cash-flow construction and series |
| `/modeling` | Assumptions, forecasts, periods and scenarios |

All paths are explicit; wildcard exports and deep imports into internal implementation files are not supported. The `QuantiFi` static namespace provides readonly namespace references to the same foundation modules.

The Phase 10 general formula families have explicit public subpaths:

| Subpath | Purpose |
|---|---|
| `/arithmetic` | Real scalar arithmetic, powers, roots, exponentials and logarithms |
| `/algebra` | Linear/quadratic equations and polynomial operations |
| `/combinatorics` | Exact integer factorials, permutations and combinations |
| `/number-theory` | Signed remainder, Euclidean modulo, bigint number theory and sequences |
| `/geometry` | Planar and solid Euclidean measurements and coordinate geometry |
| `/trigonometry` | Real trigonometric functions, angle conversion and triangle relations |

The established `/rates` entrypoint owns generic unit-rate and average-rate-of-change formulas alongside the existing financial rate-conversion/compounding family; the existing conversions are preserved.

## Currency and physical measurement are separate

MajikMoney remains the only currency-bearing abstraction. Physical units are represented by dimension vectors and explicit unit definitions. A physical quantity cannot be implicitly interpreted as money, and the unit module must not implement foreign-exchange conversion.

No currency conversion is inferred. Cross-currency financial calculations remain the responsibility of explicit finance/FX domain methods with caller-supplied conversion inputs.

## Numerical policy

- Scalar formulas use the isolated QuantiFi Decimal constructor (100 significant digits, half-even rounding).
- The package does not mutate decimal.js global configuration.
- Decimal strings are preferred when the caller has high-precision inputs.
- Algorithms document when they approximate a continuous or statistical quantity.
- Numerical solvers return convergence diagnostics; they do not hide non-convergence.
- Units, time periods, extrapolation, probability estimators, integration interval counts and optimization bounds are explicit.
- New Phase 9 reusable math methods use Decimal arithmetic; any later binary64 algorithm requires a documented accuracy/performance justification and tests against reference values.

## Formula maturity framework

Every reusable formula family and professional domain is planned across four levels:

1. **Foundational** — elementary calculations, units, base transformations, ratios, rates, basic distributions and core descriptive measurements.
2. **Operational** — repeated calculations, schedules, reconciliations, routine methods and typed input/result contracts.
3. **Analytical** — estimation, decomposition, forecasting, sensitivity, optimization, scenario analysis and statistical diagnostics.
4. **Advanced/Specialized** — advanced numerical methods, specialist models, instrument variants and jurisdiction/standard-specific treatments.

The levels are a planning framework, not a promise that every family requires every type of feature. A domain may have a mature foundational layer while still lacking specialized models.

## Current Phase 9 boundary

Phase 9 publishes the existing reusable shared modules and expands universal foundations with:
- dimensional quantities and unit conversion;
- finite-difference differentiation and numerical integration;
- linear/log-linear interpolation and generic curves;
- bounded scalar minimization/maximization;
- broader descriptive statistics;
- shared uniform/exponential/binomial/Poisson/normal probability functions;
- vector/matrix operations, rank and Cholesky factorization;
- public foundation subpaths and QuantiFi namespace references.

Phase 9 does not attempt to implement all algebra, trigonometry, geometry, tensor methods, symbolic mathematics, differential equations, time-series models, machine learning or every probability distribution. Those are later formula-catalogue and domain-completion work, prioritized by real reuse across industry engines.

## Phase 10 general mathematical formula families

Phase 10 fills a reusable real-mathematics layer between the Phase 9 numerical foundations and professional/industry formula domains.

- Arithmetic owns real absolute value, powers, roots, exponentials, logarithms and explicit rounding. Negative bases require integer exponents; zero power and logarithm domains are explicit.
- Algebra owns real linear/quadratic solving and Decimal polynomial operations. It does not add complex numbers or symbolic expression trees.
- Combinatorics owns bounded exact bigint factorial/permutation/combination counts. Probability preserves its existing combinations symbol as a compatibility re-export.
- Number theory owns the semantic distinction between signed remainder and Euclidean modulo, exact bigint GCD/LCM/divisibility/congruence/modular powers, and bounded Decimal sequence generation.
- Geometry owns selected common planar and solid formulas and coordinate operations. Callers supply consistent length units; typed dimension-aware physical quantities remain in Units.
- Trigonometry owns radian-based real circular functions, explicit degree conversion and selected triangle identities. No complex trigonometry or tangent-pole tolerance policy is implied.
- The existing Rates namespace gains generic unit-rate and average-rate-of-change formulas while retaining its established financial conversions and compounding methods.
- Graph/network algorithms, tensor/vector calculus, symbolic mathematics, complex arithmetic and differential equations are deferred until a consuming SDK demonstrates a reusable contract.

The Phase 10 implementation uses the existing isolated Decimal context and exact bigint where integer semantics require it. It introduces no new runtime dependency and no application/industry workflow state.

## Industry and professional coverage

The current financial formula domains provide the first professional formula set:

- CFO/finance director: finance, corporate finance, startup/SaaS economics, pricing, cost, valuation and risk.
- Accountant/controller: accounting, tax, loans/credit, cost accounting and selected fixed-income calculations.
- Investment analyst: valuation, equity markets, fixed income, derivatives, investment and risk.
- Quantitative finance: statistics, probability, linear algebra, numerical methods, quantitative analysis, portfolio management and derivatives.
- Investor/portfolio manager: investment, portfolio management, valuation, equity, fixed income, derivatives and risk.
- Startup entrepreneur: startup finance, SaaS economics, business finance, pricing, cost and accounting.

The professional coverage matrix is a gap-planning document. QuantiFi provides formulas and calculations, not full application workflows or regulatory compliance engines.

## Future implementation sequence

- Phase 10: general mathematical formula families (arithmetic/algebra, combinatorics, number theory, geometry and trigonometry); implementation authored, validation pending.
- Phase 11: professional/industry formula-domain completion, prioritized against the six professional profiles and maturity levels.
- Phase 12: cross-domain models and examples for separate industry-focused engines.
- Phase 13: validation, documentation, compatibility and release readiness.

See `docs/architecture/PROFESSIONAL_COVERAGE_MATRIX.md`, `docs/FORMULA_CATALOG.md`, `MASTERPLAN.md`, `ROADMAP.md` and `CHECKLIST.md`.
