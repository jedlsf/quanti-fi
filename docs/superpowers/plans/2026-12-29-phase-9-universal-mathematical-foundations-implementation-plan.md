# Phase 9 Universal Mathematical Foundations Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make QuantiFi the universal/root mathematical SDK by publishing reusable foundation APIs and implementing shared units, calculus, interpolation, curve, optimization, statistics, probability and linear-algebra capabilities.

**Architecture:** Keep the current TypeScript ESM package and existing financial domain façades. Add universal mathematical modules under `src/core`, explicitly expose their public subpaths and readonly namespace references, and have QuantitativeAnalysis delegate reusable algorithms to the shared layer. Update all architecture and release-planning documents in the same consolidated PR.

**Tech Stack:** TypeScript 7, NodeNext ESM, decimal.js 10.6 isolated at 100 significant digits, MajikMoney 2.2.x for currency only, Vitest 5.

**Spec:** `docs/superpowers/specs/2026-12-29-phase-9-universal-mathematical-foundations-design.md`

## Global Constraints

- Keep `@thezelijah/quanti-fi` as the universal root/shared SDK; do not create a separate math package.
- Preserve the 18 financial domain APIs, current root exports, and existing subpaths.
- Keep currency-bearing values in MajikMoney; never model currency as a physical unit.
- Keep Decimal precision isolated; never call Decimal.set or mutate the decimal.js global constructor.
- New mathematical foundations use Decimal arithmetic and explicit input conventions.
- Do not add runtime dependencies, CI workflows, live data sources, market-data connectors or industry workflows.
- Use explicit package exports only; wildcard exports remain prohibited.
- Public input/result contracts must be readonly and public functions/classes documented.
- New test behavior must be written first and observed failing before the implementation is written.
- Do not mark tests/build/package verification as passing unless the command output is available.

## Review Focus

- Affine unit conversions (Celsius/Fahrenheit) must not be composed as multiplicative units.
- Dimension-vector arithmetic must remove zero exponents and reject invalid/non-integer exponents.
- Calculus callbacks returning NaN/Infinity or throwing must not produce silently accepted numerical results.
- Interpolation must preserve strictly increasing knot ordering and enforce explicit extrapolation.
- Simpson integration must reject odd interval counts; optimization must surface non-convergence and endpoint optima.
- Statistical small-sample and zero-variance conventions must be explicit rather than returning accidental NaN/Infinity.
- Distribution functions must return exact boundary values where mathematically defined and remain within probability bounds under Decimal approximation.
- Cholesky must reject asymmetric/non-positive-definite matrices and not mutate the input.
- Every new subpath must resolve both runtime JS and declaration targets in the packed package.

---

### Task 1: Publish a universal layered architecture and maturity framework

**Files:**
- Create: `docs/architecture/UNIVERSAL_MATHEMATICAL_SDK.md`
- Create: `docs/architecture/PROFESSIONAL_COVERAGE_MATRIX.md`
- Create: `docs/superpowers/specs/2026-12-29-phase-9-universal-mathematical-foundations-design.md`
- Create: `docs/superpowers/plans/2026-12-29-phase-9-universal-mathematical-foundations-implementation-plan.md`

**Interfaces:**
- Consumes: current 18 domain façades and shared kernel.
- Produces: canonical layer boundaries, maturity levels, professional profiles, and the finite Phase 9 scope.

- [ ] Write the architecture and coverage documents from the approved design.
- [ ] Verify that all 18 domains appear exactly once in the coverage matrix and all six professional profiles are represented.
- [ ] Confirm the documents explicitly distinguish QuantiFi formula support from application workflows and regulatory certification.

### Task 2: Add immutable physical units and dimensional quantities

**Files:**
- Create: `src/core/units/types.ts`
- Create: `src/core/units/units.ts`
- Create: `src/core/units/index.ts`
- Test: `test/core/units.test.ts`

**Interfaces:**
- `UnitDimension`: readonly partial record of the seven SI base dimensions.
- `UnitDefinitionInput`: `id`, `symbol`, `dimension`, `scaleToBase`, optional `offsetToBase`.
- `UnitDefinition`: normalized immutable Decimal scale/offset and canonical dimension.
- `QuantityInput`: `value`, `unit`.
- `Quantity`: normalized Decimal value and immutable unit.
- `createUnit(input): UnitDefinition`
- `createQuantity(input): Quantity`
- `convertQuantity(quantity, targetUnit): Quantity`
- `addQuantities(left, right): Quantity`
- `subtractQuantities(left, right): Quantity`
- `multiplyQuantities(left, right): Quantity`
- `divideQuantities(left, right): Quantity`
- `powerUnit(unit, integerExponent): UnitDefinition`
- `SI_UNITS`: readonly starter catalogue for length, mass, time, temperature, and selected derived units.

- [ ] Write tests for m/km conversion, Celsius/Fahrenheit conversion, equal-dimension addition, incompatible-dimension rejection, compound units, division by zero, affine composition rejection, and immutable normalized results.
- [ ] Run `npm test -- test/core/units.test.ts` and verify the expected missing-export failures.
- [ ] Implement dimension normalization, unit validation, quantity operations, and SI definitions.
- [ ] Run the focused tests and verify exact decimal outputs and typed errors.

### Task 3: Add reusable calculus and numerical integration

**Files:**
- Create: `src/core/calculus/types.ts`
- Create: `src/core/calculus/calculus.ts`
- Create: `src/core/calculus/index.ts`
- Test: `test/core/calculus.test.ts`

**Interfaces:**
- `ScalarFunction`: `(value: QuantiFiDecimalInstance) => DecimalInput`.
- `differentiate(fn, at, step): QuantiFiDecimalInstance` (five-point central first derivative).
- `differentiateSecond(fn, at, step): QuantiFiDecimalInstance` (five-point central second derivative).
- `integrateTrapezoidalFunction(fn, lower, upper, intervals): QuantiFiDecimalInstance`.
- `integrateSimpson(fn, lower, upper, evenIntervals): QuantiFiDecimalInstance`.
- `integrateTrapezoidalSamples(x, y): QuantiFiDecimalInstance`.

- [ ] Write tests for derivatives of polynomial functions, constant/linear/quadratic integrals, reversed bounds, exact endpoints, invalid steps, invalid interval counts, and non-finite callback outputs.
- [ ] Run the focused tests and verify the expected missing exports.
- [ ] Implement Decimal-based five-point finite differences and composite numerical integration with bounded safe-integer interval counts.
- [ ] Run the focused tests and compare against analytic reference values within documented tolerances.

### Task 4: Add interpolation and immutable generic curves

**Files:**
- Create: `src/core/interpolation/types.ts`
- Create: `src/core/interpolation/interpolation.ts`
- Create: `src/core/interpolation/index.ts`
- Modify: `src/core/curves/index.ts`
- Create: `src/core/curves/curve.ts`
- Test: `test/core/interpolation.test.ts`
- Test: `test/core/curves.test.ts`

**Interfaces:**
- `InterpolationPoint`: readonly `x`, `y` DecimalInput pair.
- `ExtrapolationPolicy`: `"error" | "linear" | "flat"`.
- `linearInterpolate(points, x, extrapolation?): QuantiFiDecimalInstance`.
- `logLinearInterpolate(points, x, extrapolation?): QuantiFiDecimalInstance`.
- `Curve.create({ points, interpolation, extrapolation? }): Curve`.
- `Curve.valueAt(x): QuantiFiDecimalInstance`.

- [ ] Write tests for knot equality, exact linear values, log-space interpolation, each extrapolation policy, duplicate/decreasing x values, and invalid log y-values.
- [ ] Run the focused tests and verify expected missing exports.
- [ ] Implement shared knot validation and interpolation functions.
- [ ] Implement immutable Curve as a thin wrapper that delegates to interpolation functions.
- [ ] Run interpolation and curve tests; ensure all public points are defensive frozen copies.

### Task 5: Add generic bounded optimization and delegate QuantitativeAnalysis

**Files:**
- Create: `src/core/optimization/types.ts`
- Create: `src/core/optimization/optimization.ts`
- Create: `src/core/optimization/index.ts`
- Modify: `src/core/quantitative-analysis/quantitative-analysis.ts`
- Modify: `src/core/quantitative-analysis/index.ts`
- Test: `test/core/optimization.test.ts`
- Modify: `test/core/quantitative-analysis/quantitative-analysis.test.ts`

**Interfaces:**
- `ScalarObjective`: `(value: QuantiFiDecimalInstance) => DecimalInput`.
- `OptimizationOptions`: optional `tolerance`, `maxIterations`.
- `OptimizationResult`: `argmin`, `minimumValue`, `converged`, `iterations`, `lowerBound`, `upperBound`.
- `minimizeBounded(objective, lowerBound, upperBound, options?): OptimizationResult`.
- `maximizeBounded(objective, lowerBound, upperBound, options?): OptimizationResult`.
- QuantitativeAnalysis.minimizeScalar retains its current input/result contract and delegates to minimizeBounded.

- [ ] Write tests for quadratic min/max, endpoint optima, non-convergence, invalid bounds, non-positive tolerance, invalid iteration count, and callback errors.
- [ ] Run focused tests and verify the expected missing exports.
- [ ] Implement a shared Decimal golden-section primitive and result diagnostics.
- [ ] Delegate the existing domain API without changing its input/result signature.
- [ ] Run focused optimization and QuantitativeAnalysis compatibility tests.

### Task 6: Expand reusable statistics

**Files:**
- Modify: `src/core/statistics/statistics.ts`
- Modify: `src/core/statistics/index.ts`
- Test: `test/core/statistics.test.ts`

**Interfaces:**
- `sum(values)`, `minimum(values)`, `maximum(values)`, `range(values)`.
- `geometricMean(values)` (strictly positive observations).
- `harmonicMean(values)` (non-negative observations with at least one positive value).
- `meanAbsoluteDeviation(values)`.
- `populationSkewness(values)`, `sampleSkewness(values)`.
- `populationExcessKurtosis(values)`, `sampleExcessKurtosis(values)`.
- `zScore(value, mean, standardDeviation)`.

- [ ] Write tests for ordinary, constant, negative, zero, and small samples; pin each denominator/estimator convention.
- [ ] Run focused tests and verify missing exports.
- [ ] Implement using Decimal intermediates and typed domain validation.
- [ ] Run the full statistics test file and confirm existing statistics behavior is unchanged.

### Task 7: Expand shared probability distributions and delegate QuantitativeAnalysis

**Files:**
- Modify: `src/core/probability/distributions.ts`
- Modify: `src/core/probability/index.ts`
- Modify: `src/core/quantitative-analysis/quantitative-analysis.ts`
- Test: `test/core/probability.test.ts`
- Modify: `test/core/quantitative-analysis/quantitative-analysis.test.ts`

**Interfaces:**
- `bernoulliProbability(outcome, probability)`.
- `lognormalProbabilityDensity(value, logMean, logStandardDeviation)`.
- `uniformProbabilityDensity(value, lowerBound, upperBound)`.
- `uniformCumulativeProbability(value, lowerBound, upperBound)`.
- `exponentialProbabilityDensity(value, rate)`.
- `exponentialCumulativeProbability(value, rate)`.
- `binomialCumulativeProbability(trials, probability, atMost)`.
- `poissonCumulativeProbability(rate, atMost)`.
- `normalQuantile(probability)` with the same documented inverse-CDF approximation/range previously used by QuantitativeAnalysis.
- Existing QuantitativeAnalysis Bernoulli/lognormal/normal-quantile methods retain signatures and delegate.

- [ ] Write tests for probability boundaries, symmetry/tails, cumulative monotonicity, zero-rate cases, integer input bounds, and QuantitativeAnalysis compatibility.
- [ ] Run focused tests and verify expected missing exports.
- [ ] Implement the shared probability functions with Decimal outputs and bounded integer work.
- [ ] Delegate QuantitativeAnalysis methods to probability primitives.
- [ ] Run all probability and QuantitativeAnalysis tests.

### Task 8: Expand vector and matrix foundations

**Files:**
- Modify: `src/core/linear-algebra/matrix.ts`
- Modify: `src/core/linear-algebra/index.ts`
- Test: `test/core/linear-algebra.test.ts`

**Interfaces:**
- Vector: `addVectors`, `subtractVectors`, `scaleVector`, `dotProduct`, `vectorNorm(order: 1 | 2 | "infinity")`.
- Matrix: `addMatrices`, `subtractMatrices`, `scaleMatrix`, `trace`, `matrixRank(input, tolerance?)`, `choleskyDecomposition(input, tolerance?)`.
- Preserve existing matrix operations and non-mutation guarantees.

- [ ] Write tests for vector/matrix size mismatches, norm values, trace, rank of full/rank-deficient matrices, Cholesky reconstruction, asymmetry, and non-positive pivots.
- [ ] Run focused tests and verify expected missing exports.
- [ ] Implement vector and matrix operations with Decimal arithmetic.
- [ ] Implement scale-aware rank detection and positive-definite Cholesky decomposition.
- [ ] Run the complete linear-algebra test file.

### Task 9: Expose foundations through root, package subpaths, and verification

**Files:**
- Modify: `src/core/index.ts`
- Modify: `src/quanti-fi.ts`
- Modify: `package.json`
- Modify: `scripts/verify-package.mjs`
- Modify: `test/public-api.test.ts`
- Create/modify: foundation public barrels from Tasks 2–8

**Interfaces:**
- Add readonly `QuantiFi.Numeric`, `Statistics`, `Probability`, `LinearAlgebra`, `Solvers`, `Units`, `Calculus`, `Interpolation`, `Optimization`, `Curves`, `Dates`, `Rates`, `CashFlow`, `Modeling` namespace references.
- Add explicit package entries for numeric, statistics, probability, linear-algebra, solvers, units, calculus, interpolation, optimization, curves, dates, rates, cash-flow and modeling.
- Each package target must point to the matching `dist/core/<module>/index.js` and `.d.ts`.

- [ ] Write tests asserting each foundation namespace reference and each foundation named export is present.
- [ ] Update package verification expected-export mapping for every explicit subpath.
- [ ] Run public API tests and package verification.
- [ ] Confirm wildcard exports remain absent and all prior 18 domain exports are unchanged.

### Task 10: Update formula catalogue, coverage matrix, README and project plans

**Files:**
- Create: `docs/architecture/UNIVERSAL_MATHEMATICAL_SDK.md`
- Create: `docs/architecture/PROFESSIONAL_COVERAGE_MATRIX.md`
- Modify: `docs/FORMULA_CATALOG.md`
- Modify: `docs/research/FORMULA_RESEARCH.md`
- Modify: `README.md`
- Modify: `MASTERPLAN.md`
- Modify: `ROADMAP.md`
- Modify: `CHECKLIST.md`
- Add: Phase 9 design and plan documents.

- [ ] Document all new formula IDs, mathematical definitions, estimator choices, units and numerical limitations.
- [ ] Document the universal architecture, dependency direction, public entrypoints and professional maturity model.
- [ ] Update roadmap to Phase 9 foundations, Phase 10 general formula catalogue, Phase 11 professional-domain completion, Phase 12 industry integration, Phase 13 release readiness.
- [ ] Ensure checklist distinguishes source, authored tests, executed tests, typecheck/build and packed-package verification.
- [ ] Verify README describes QuantiFi as universal/root mathematical SDK, not a finance-only engine.

### Task 11: Final review and verification

**Files:** Entire Phase 9 branch.

- [ ] Re-read design and plan; verify all requirements map to implementation and tests.
- [ ] Review all new APIs for Decimal precision, typed errors, immutability, explicit conventions, and no hidden currency/unit coercions.
- [ ] Run focused tests for units, calculus, interpolation, curves, optimization, statistics, probability and linear algebra.
- [ ] Run `npm run check` from a clean dependency-installed checkout.
- [ ] Run packed-package verification and direct imports for every new foundation subpath.
- [ ] Request a read-only whole-branch code review before merge.
- [ ] Keep the PR in draft and report unexecuted validation accurately if the environment cannot run the commands.

