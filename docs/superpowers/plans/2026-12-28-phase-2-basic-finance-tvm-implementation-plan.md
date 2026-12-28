# Phase 2 — Basic Finance and Time Value of Money Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox syntax for tracking.

**Goal:** Implement and expose the BasicFinance and TimeValueOfMoney formulas defined in the Phase 2 design, with deterministic conventions, tests, and updated project tracking.

**Architecture:** Implement domain methods as thin static façades. Reuse QuantiFi Decimal, MajikMoney adapters, CashFlowSeries, explicit day-count functions, rate conversions, and bisection. Keep a small private TVM module for repeated discounting and IRR root discovery.

**Tech Stack:** TypeScript ESM, decimal.js through QuantiFiDecimal, @thezelijah/majik-money, Vitest.

**Spec:** docs/superpowers/specs/2026-12-28-phase-2-basic-finance-tvm-design.md

## Global Constraints

- Currency-bearing public values use MajikMoney; no alternate money type.
- Decimal calculations use the isolated 100-significant-digit QuantiFi context; do not mutate decimal.js global configuration.
- Rates are decimal fractions; never infer compounding frequency.
- Periodic and date-based cash-flow methods are separate.
- Date-based cash flows require an explicit valuation date and DayCountConvention.
- Preserve period zero and positive-inflow/negative-outflow signs.
- Intermediate money arithmetic stays in Decimal; round only at the final MajikMoney boundary.
- No tax, FX, loans/credit, statutory APR/EIR, market data, or CI scope.

## Review Focus

- Zero and negative rates, especially the -1 accumulation boundary.
- Sparse, empty, mixed-currency, or mixed-timeline cash-flow inputs.
- Multiple IRRs, no IRR, exact sampled roots, and roots near configured search bounds.
- Date cash flows before/after valuation date, leap days, and explicit non-default day counts.
- Zero-growth/discount-rate equality and growing-perpetuity rate-boundary cases.

---

### Task 1: BasicFinance formulas

**Files:**
- Modify: `src/core/basic-finance/basic-finance.ts`
- Modify: `src/core/basic-finance/index.ts`
- Test: `test/core/basic-finance.test.ts`

**Interfaces:**
- Consumes: `toDecimal`, `QuantiFiDecimal`, `moneyToDecimal`, `decimalToMoney`, `assertMoney`, `assertSameCurrency`, existing rate conversions.
- Produces: public static BasicFinance methods listed in the design contract.

- [ ] Write tests for percentage, ratio/margin, growth, CAGR, discount factor, inflation adjustment, and rate conversions.
- [ ] Verify the new tests fail against the empty BasicFinance façade.
- [ ] Implement the static methods with explicit validation and final-boundary MajikMoney conversion.
- [ ] Run `npm test -- test/core/basic-finance.test.ts`.
- [ ] Run the full `npm test` suite.
- [ ] Commit the BasicFinance implementation and tests.

### Task 2: Periodic value and annuity formulas

**Files:**
- Modify: `src/core/time-value/time-value-of-money.ts`
- Add/modify: `src/core/time-value/time-value-types.ts`
- Modify: `src/core/time-value/index.ts`
- Test: `test/core/time-value.test.ts`

**Interfaces:**
- Consumes: Task 1 is independent; shared Decimal and MajikMoney adapters, `assertPeriod`.
- Produces: `presentValue`, `futureValue`, ordinary/due annuity PV/FV, deferred annuity PV, perpetuity PV, growing annuity/perpetuity PV, and continuous PV/FV methods.

- [ ] Write tests for PV/FV inverse behavior, zero-rate behavior, annuity timing, deferral, growing annuity/perpetuity, and continuous compounding.
- [ ] Verify the tests fail against the current empty TimeValueOfMoney façade.
- [ ] Implement the periodic value and payment-timing methods.
- [ ] Run `npm test -- test/core/time-value.test.ts`.
- [ ] Run the full `npm test` suite.
- [ ] Commit the periodic TVM methods and tests.

### Task 3: NPV, XNPV, and MIRR

**Files:**
- Add: `src/core/time-value/time-value-calculations.ts`
- Modify: `src/core/time-value/time-value-of-money.ts`
- Test: `test/core/time-value.test.ts`

**Interfaces:**
- Consumes: `CashFlowSeries`, `moneyToDecimal`, `decimalToMoney`, `yearFraction`, `parseDateOnly`.
- Produces: shared internal periodic/date discounting; public `netPresentValue`, `xnpv`, and `mirr`.

- [ ] Write tests for period-zero inclusion, irregular dated flows, explicit valuation date/day-count, currency preservation, and MIRR with explicit finance/reinvestment rates.
- [ ] Verify the new valuation tests fail before implementation.
- [ ] Implement NPV/XNPV/MIRR without calling `CashFlowSeries.aggregate()` for precision-sensitive intermediate aggregation.
- [ ] Run focused and full Vitest suites.
- [ ] Commit the uneven-cash-flow valuation methods.

### Task 4: IRR and XIRR diagnostics

**Files:**
- Modify: `src/core/time-value/time-value-types.ts`
- Modify: `src/core/time-value/time-value-calculations.ts`
- Modify: `src/core/time-value/time-value-of-money.ts`
- Test: `test/core/time-value.test.ts`

**Interfaces:**
- Consumes: Task 3 NPV evaluators and `solveBisection`.
- Produces: immutable `IrrOptions`, candidate/root diagnostics, and `irr`/`xirr` methods.

- [ ] Write tests for one root, multiple roots, no root, explicit bounds, non-convergence, and invalid cash-flow signs.
- [ ] Verify the solver tests fail before implementation.
- [ ] Implement bounded grid scanning and bisection refinement; report candidate roots/status instead of choosing arbitrarily.
- [ ] Run focused and full Vitest suites.
- [ ] Commit the IRR/XIRR behavior and tests.

### Task 5: Public API, formula documentation, and phase tracking

**Files:**
- Modify: `test/public-api.test.ts`
- Modify: `docs/FORMULA_CATALOG.md`
- Modify: `ROADMAP.md`
- Modify: `CHECKLIST.md`
- Modify: `MASTERPLAN.md`
- Modify: `README.md`

**Interfaces:**
- Consumes: completed public static domain APIs and test contracts.
- Produces: formula-level traceability, updated phase status, and public examples.

- [ ] Verify root named exports, QuantiFi façade references, and the existing /basic-finance and /time-value package subpaths.
- [ ] Add formula IDs and convention notes for every implemented public formula.
- [ ] Mark only implemented Phase 2 work complete; leave clean-environment `npm run check`/packed-package verification open until actually run.
- [ ] Update README and Masterplan status without claiming the full formula catalogue is finished.
- [ ] Run `npm run check` and review the packed package when a clean repository environment is available.
- [ ] Self-review the complete branch diff and create one consolidated Phase 2 pull request.

## Completion policy

Do not mark Phase 2 validation complete until `npm run check` has executed successfully in a clean environment. The PR must state any verification command that could not be run and must not imply tests passed based solely on code inspection.
