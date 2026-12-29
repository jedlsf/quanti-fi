# Time Value of Money

> **Classification:** Shared financial foundation  
> **Location:** `src/core/time-value/`

## Purpose and ownership

Present/future value, annuities/perpetuities, continuous compounding, periodic and dated NPV, IRR/XIRR root candidates, and MIRR.

This folder owns the calculation or infrastructure responsibility described above. Select it based on the question the application must answer—not merely because one of its formulas appears somewhere in a larger workflow.

## Industry and workflow fit

**Industries and teams:** Personal finance, lending, capital budgeting, investment analysis, corporate finance, and valuation.

**Best used when:** Choose this when cash-flow timing and discounting are central, particularly for a stream of cash flows across periods or dates.

## Capabilities

- Single-sum PV/FV; ordinary annuity, annuity-due, deferred annuity, growing annuity/perpetuity, and continuous compounding.
- Periodic NPV and dated XNPV using explicit valuation date and year-fraction basis.
- Periodic IRR and dated XIRR root-candidate discovery with explicit solver range and diagnostics; MIRR with separate finance/reinvestment rates.

## Typical implementation workflow

Build signed cash flows and determine whether timing is period-based or date-based. Align the discount rate with the period/day-count convention, specify annuity timing, and inspect all IRR/XIRR roots/statuses rather than assuming uniqueness.

## Public surface and source map

`TimeValueOfMoney` static façade and typed annuity/IRR result contracts.

- **Domain barrel:** `src/core/time-value/index.ts` (where the folder has a public barrel).
- **Implementation:** inspect the adjacent `.ts` modules for the exact method signatures, input validation, formula conventions, and result types.
- **Package imports:** prefer named exports from `@thezelijah/quanti-fi` or a package subpath explicitly declared in `package.json` `exports`. Never deep-import an implementation file from a consumer application.


## Boundaries and non-goals

This module calculates time-value mathematics but does not select a required hurdle rate, borrowing rate, reinvestment rate, or legal APR method. Use `loans-credit` for lending-specific rate workflows and `valuation` for enterprise/equity DCF composition.

## Related domains

- [cash-flow](../cash-flow/README.md)
- [rates](../rates/README.md)
- [dates](../dates/README.md)
- [loans-credit](../loans-credit/README.md)
- [corporate-finance](../corporate-finance/README.md)
- [valuation](../valuation/README.md)

## Guidance for coding agents

Before implementing a change in this folder, read this guide and inspect its barrel, implementation, types, and focused tests. Reuse neighboring domain helpers where their semantics match. Preserve explicit units, currencies, timing, assumptions, and bounded-work behavior; do not silently infer missing business policy.
