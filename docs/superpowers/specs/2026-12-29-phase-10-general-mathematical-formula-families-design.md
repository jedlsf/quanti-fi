# Phase 10 — General Mathematical Formula Families

**Date:** 2026-12-29  
**Package:** `@thezelijah/quanti-fi`  
**Status:** Implementation design for consolidated Phase 10 PR

## Intent

Extend QuantiFi's universal mathematical layer with reusable real arithmetic, algebra, combinatorics, number theory, geometry and trigonometry. These formula families are intended for consumption by current and future industry SDKs without embedding industry workflow or application state in QuantiFi.

## Goals

- Add six focused modules and explicit package subpaths.
- Use the existing isolated QuantiFi Decimal context for real scalar formulas and bigint for exact integer counting/number theory.
- Preserve the existing financial domains, money boundaries, root exports and Phase 9 foundation APIs.
- Preserve `Probability.combinations` as an API-compatible export backed by the canonical Combinatorics module.
- Extend the existing `/rates` namespace with generic unit-rate and average-rate-of-change formulas, while preserving Phase 9 financial conversions.
- Add stable formula IDs, source references, JSDoc, tests, namespace references and package verification.

## Non-goals

- No complex-number representation, symbolic algebra, arbitrary precision expression trees or formula simplifier.
- No graph/network API, tensor calculus, additional vector calculus, ODE/PDE solver or exhaustive mathematics encyclopaedia.
- No duplicate rate conversion or compounding layer.
- No currency or Money type beyond MajikMoney.
- No runtime dependency, CI workflow, market-data source or industry-specific workflow.

## Approaches considered

1. **One large Math namespace:** reduces the number of files but creates a broad, weakly bounded public API and an unclear ownership point for new formula families.
2. **Extend finance/probability domain façades:** reuses existing files but makes general mathematical formulas depend conceptually on industry-specific namespaces and mixes counting with probability.
3. **Separate focused mathematical-family modules and subpaths (selected):** mirrors Phase 9 foundation modules, provides clear ownership, explicit public imports and independent tests. Existing Probability and Rates APIs delegate/reuse where appropriate.

## Design

### Arithmetic
A pure real-scalar API provides absolute value, real power, square/nth roots, exponential, natural/common/arbitrary-base logarithms, floor/ceiling/truncation and half-even decimal-place rounding. It rejects invalid real domains instead of returning NaN/Infinity.

### Algebra
Linear equation solving classifies unique/no/all-real cases. Quadratic solving returns zero/one/two real roots only, with a numerically stable q-form for distinct roots. Polynomial coefficients are descending-degree Decimal arrays; evaluation uses Horner's method; arithmetic normalizes leading zero coefficients.

### Combinatorics
Exact bigint factorials, nPr, nCr, ordered/unordered selection with repetition are exposed with a 100,000-step maximum. Out-of-range r for no-replacement counting returns zero; empty selections use the conventional identity result. Probability re-exports the same `combinations` function.

### Number theory
Decimal signed remainder is defined as quotient truncated toward zero; Euclidean modulo requires a positive modulus and returns `[0,m)`. Integer GCD/LCM/divisibility/congruences/modular powers use bigint. Arithmetic/geometric sequences return frozen Decimal arrays with bounded length.

### Geometry
Selected formula coverage includes circles, rectangles, triangles/Heron, cuboids, spheres, cylinders, planar distance, midpoint and slope. Geometry functions operate on scalar lengths; callers must use consistent units. Area/volume outputs are implied squared/cubed units, while typed physical quantities remain in Phase 9 Units.

### Trigonometry
Circular trig/inverse trig use radians; degree conversion is explicit. Include quadrant-aware atan2, law-of-cosines side/angle and included-angle area. Complex inputs are excluded; near tangent poles are documented as ill-conditioned without an arbitrary tolerance.

### Rates
Extend the existing `/rates` namespace with generic unit-rate and average-rate-of-change formulas. Preserve the established nominal/effective annual, effective/nominal periodic and continuous conversion paths without duplicating them.

## Public API and file placement

New source roots: `src/core/arithmetic`, `algebra`, `combinatorics`, `number-theory`, `geometry`, and `trigonometry`; each has an implementation file and barrel. New public subpaths are explicit in `package.json`; `QuantiFi` exposes readonly namespace references. Tests live in `test/core`.

## Validation

Focused reference/boundary tests, root API tests, explicit package export verification, typecheck, complete Vitest suite, build, packed-artifact runtime/declaration import checks, and a whole-branch review are required. The GitHub-only implementation environment can author and commit these checks but cannot execute a local dependency-installed test suite; the PR therefore remains draft until those gates are run.
