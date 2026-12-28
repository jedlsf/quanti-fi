# Phase 3 — Loans, Credit, and Accounting Implementation Plan

## Objective

Deliver both Phase 3 domains in one cohesive change while reusing QuantiFi's shared Decimal, MajikMoney, date/day-count, cash-flow, rate-conversion, and TVM utilities.

## Task A — LoansAndCredit

1. Define typed input/result contracts for level payments, schedules, accrued interest, rate conversion, payoff/balloon, US closed-end APR, Philippine BSP bank EIR, and basic credit metrics.
2. Implement level payment with a zero-rate limit.
3. Implement regular-period amortization with opening-balance interest, per-row currency rounding, final derived-payment reconciliation, explicit contractual payment preservation, residual balloon, and negative-amortization rejection.
4. Implement total interest, remaining balance, balloon, payoff sum, and dated simple accrued interest.
5. Implement distinct nominal annual / EAR conversion.
6. Implement a regular-consecutive-period US closed-end APR solver and a dated-cash-flow Philippine BSP bank EIR solver. Keep the jurisdiction and input limits visible in the API and JSDoc.
7. Implement LTV, DSCR, and simplified PD × LGD × EAD only; do not label the latter full IFRS 9 ECL.
8. Add formula catalogue IDs, source references, direct domain/root API tests, and public JSDoc.

## Task B — Accounting

1. Define typed input/result contracts for depreciation, intangible amortization, accruals/deferrals, working capital, ratios, and statements.
2. Implement straight-line, declining, double-declining, sum-of-years-digits, and units-of-production depreciation with residual-value floors.
3. Implement finite-life intangible amortization and explicit indefinite-life handling.
4. Implement accrual balances and caller-specified straight-line recognition slices.
5. Implement net/operating working capital and current/quick ratios with explicit quick-ratio components.
6. Implement typed income statement arithmetic, balance-sheet equation reconciliation, indirect operating cash flow, classified cash-flow statement totals, basic EPS, and simplified amortized-cost roll-forward.
7. Add formula catalogue IDs, standard/reference source traceability, direct domain/root API tests, and public JSDoc.
8. Explicitly state that arithmetic helpers do not select accounting policy or certify IFRS/PFRS/US GAAP compliance.

## Project tracking and package

- Retain existing `/loans-credit` and `/accounting` package exports and root static namespace links.
- Update `CHECKLIST.md`, `ROADMAP.md`, `MASTERPLAN.md`, `README.md`, and `docs/FORMULA_CATALOG.md`.
- Keep test execution, full package validation, and packed-package checks unchecked until verified from a clean checkout.
- No new dependency or CI workflow is required.

## Validation commands

```sh
npm test -- test/core/loans-credit/loans-and-credit.test.ts
npm test -- test/core/loans-credit/amortization.test.ts
npm test -- test/core/accounting/depreciation.test.ts
npm test -- test/core/accounting/statements.test.ts
npm test -- test/public-api.test.ts
npm run check
```

