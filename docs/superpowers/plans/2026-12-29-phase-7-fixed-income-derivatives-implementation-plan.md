# Phase 7 Implementation Plan — Fixed Income and Derivatives

**Date:** 2026-12-29  
**Base:** `main` after merged Phase 6 PR #12  
**Branch:** `feat/phase-7-fixed-income-derivatives`  
**Delivery:** One consolidated Phase 7 pull request.

## Implementation sequence

1. Confirm package subpaths and static façade references already exist; reuse them without duplicate exports.
2. Define typed FixedIncome/Derivatives contracts and domain barrels.
3. Implement FixedIncome coupon/accrual, bond cash-flow generation, clean/dirty pricing, current yield, discount/premium, YTM/YTC/YTW, duration, convexity, DV01, and caller-supplied discount curves.
4. Implement Derivatives forward/futures carry and payoff, option value components, BSM pricing and Greeks, implied volatility, seeded risk-neutral Monte Carlo, put-call parity, CRR binomial pricing, fixed/floating swaps, and par swap rate.
5. Add focused reference/boundary/invariant tests and root/façade API assertions.
6. Update README, CHECKLIST, ROADMAP, MASTERPLAN, formula catalogue, research notes, and this phase's design/plan records.
7. Run focused tests, typecheck, complete package check, build, and packed-subpath verification on a dependency-installed checkout; resolve failures before merge.

## Architecture constraints

- Reuse the single MajikMoney abstraction; never introduce a competing public money class.
- Use the isolated QuantiFi Decimal context for scalar financial arithmetic.
- Reuse DateOnly/yearFraction, currency validation, shared normal distributions, and solveBisection.
- Do not duplicate shared primitives or add circular domain dependencies.
- All public methods and public contracts require complete JSDoc and stable formula IDs.
- Keep explicit compounding, day-count, settlement, curve interpolation, pricing-model, exercise-style, and contract-schedule assumptions.
- Do not add CI workflows or dependencies in this phase.

## Numerical and contractual boundaries

- Bond schedules are caller-supplied; no implied calendar, stub, payment-lag, or principal schedule.
- Bond yield quotes are explicitly clean or dirty; accrued-interest treatment must not be double-counted.
- Root results expose bounded search diagnostics and unrounded residual values.
- Curves do not extrapolate or bootstrap implicitly.
- Futures equal forwards only under deterministic rates.
- BSM is European/constant-volatility with the shared documented approximate normal CDF.
- Monte Carlo supports European vanilla options only, uses a non-zero unsigned 32-bit seed, a bounded 100–1,000,000 path count, Box-Muller normals, and optional antithetic variates; antithetic pairs must be treated as one independent observation for standard error. Path evolution is binary64; currency outputs are MajikMoney and an unrounded Decimal standard error is exposed.
- CRR finite step pricing remains model-dependent and bounded to limit work.
- Swap legs require explicit fixings, accrual fractions, and discount factors. Principal exchange is not included implicitly.
- Monte Carlo and broader stochastic/numerical derivative models remain scheduled for later quantitative-analysis work.

## Completion gates

- [x] Implement both domain façades and public contracts.
- [x] Add method-level JSDoc, formula identifiers, and independent source references.
- [x] Add focused FixedIncome and Derivatives test files, including deterministic Monte Carlo reproducibility and standard-error coverage.
- [x] Extend root public API tests and update project documentation.
- [ ] Execute focused FixedIncome, Derivatives, and public API tests.
- [ ] Run `npm run check` (typecheck, full Vitest, build, and package verification).
- [ ] Verify root, `/fixed-income`, and `/derivatives` from a packed tarball.

No tests, typecheck, build, or packed-package checks are claimed as passing until they are actually executed.
