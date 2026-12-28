# Phase 10 — General Mathematical Formula Families Implementation Plan

**Date:** 2026-12-29  
**Execution branch:** `feat/phase-10-general-mathematical-formula-catalogue`  
**Design:** [2026-12-29-phase-10-general-mathematical-formula-families-design.md](../specs/2026-12-29-phase-10-general-mathematical-formula-families-design.md)

## Execution tasks

### Task 1 — Arithmetic primitives
- Write focused tests first for absolute value, real powers, square/nth roots, exp/log domains, rounding and typed errors.
- Implement `src/core/arithmetic/arithmetic.ts` and barrel.
- Verify negative-base exponent restrictions, (0^0), zero negative power, root parity, non-positive logarithm arguments and finite outputs.

### Task 2 — Combinatorics and Probability compatibility
- Write exact bigint reference tests for factorial, nPr, nCr and with-replacement variants, including bounds.
- Implement the canonical Combinatorics functions and work limits.
- Replace the local Probability combination helper with an import/re-export of the same shared binding; test identity and unchanged root symbol.

### Task 3 — Number theory and sequences
- Write tests distinguishing signed remainder and Euclidean modulo for negative inputs.
- Implement bigint GCD/LCM, divisibility, modular exponentiation/congruence and bounded Decimal arithmetic/geometric sequences.
- Verify modulus/divisor and exponent boundaries and exact bigint reference cases.

### Task 4 — Algebra
- Write tests for unique/no/all-real linear equations, quadratic discriminant classes, stable ordered roots, Horner evaluation and polynomial arithmetic.
- Implement real-only solver result unions and descending-degree polynomial operations.

### Task 5 — Geometry
- Write reference tests for circle, Heron triangle, cuboid, sphere, cylinder and coordinate formulas.
- Implement scalar geometry functions with consistent-unit convention, non-negative dimensions, strict triangle validation and explicit vertical/coincident slope behavior.

### Task 6 — Trigonometry
- Write tests for degree/radian conversions, trig/inverse domains, atan2 quadrants, law of cosines and included-angle area.
- Implement Decimal-based real trigonometric functions using radians and explicit inverse-function restrictions.

### Task 7 — Public API and package surface
- Add six explicit package subpaths, core barrel exports and readonly QuantiFi namespace references.
- Extend root public API tests and `scripts/verify-package.mjs` for runtime/declaration exports.
- Verify no duplicate `combinations` implementation remains.

### Task 8 — Documentation and final integration
- Add Phase 10 formula IDs/definitions to the catalogue and S46–S51 to the source register.
- Update formula research, architecture, README, MASTERPLAN, ROADMAP and CHECKLIST.
- Record generic unit-rate and average-rate-of-change formulas, preserve existing financial rate conversions, and defer graph/network/tensor/vector calculus pending a validated consumer requirement.
- Review the whole diff, update validation state honestly and create one consolidated draft PR.

## Verification commands

Run from a clean checkout with dependencies installed:

```bash
npm run typecheck
npm test
npm run build
npm run verify:package
npm run check
npm pack --dry-run
```

Then install/inspect the packed artifact in a temporary consumer and import root plus all six new subpaths, confirming both JavaScript and declaration targets. Test execution, typecheck, build and packed-package verification have not been performed by this GitHub API implementation session; these are mandatory PR merge gates.

## Review focus

- Negative/fractional power domains and finite-result enforcement.
- Distinction between truncating remainder and Euclidean modulo.
- Bigint exactness and bounded combinatorial work.
- Stability/order of quadratic roots and polynomial coefficient normalization.
- Geometry's caller-owned unit convention and triangle inequalities.
- Radian conventions, inverse trig domains and quadrant-aware atan2.
- Avoiding duplicate `combinations` exports or rate conversion implementations.
- Explicit package exports and unchanged current 18 financial-domain public contracts.
