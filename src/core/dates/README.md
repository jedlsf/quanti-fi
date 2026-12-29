# Financial Dates

> **Classification:** Shared financial foundation  
> **Location:** `src/core/dates/`

## Purpose and ownership

Date-only arithmetic and year-fraction calculation under explicit financial day-count conventions.

This folder owns the calculation or infrastructure responsibility described above. Select it based on the question the application must answer—not merely because one of its formulas appears somewhere in a larger workflow.

## Industry and workflow fit

**Industries and teams:** Lending, bonds, swaps, financial contracts, insurance, accounting periods, and date-driven cash-flow analysis.

**Best used when:** Choose this when time between contractual dates matters and must be calculated independently of local time zones or implicit calendar conventions.

## Capabilities

- Strict `YYYY-MM-DD` date-only parsing and comparison.
- Signed calendar-day differences, day addition, and end-of-month detection.
- Year fractions under an explicit day-count convention, including supported actual/actual and 30/360-style bases.

## Typical implementation workflow

Represent dates as ISO date-only strings, choose the contractual day-count convention, and compute the date/day/year-fraction quantity needed by the financial calculation.

## Public surface and source map

Date helpers and `yearFraction` exported from `dates/index.ts`.

- **Domain barrel:** `src/core/dates/index.ts` (where the folder has a public barrel).
- **Implementation:** inspect the adjacent `.ts` modules for the exact method signatures, input validation, formula conventions, and result types.
- **Package imports:** prefer named exports from `@thezelijah/quanti-fi` or a package subpath explicitly declared in `package.json` `exports`. Never deep-import an implementation file from a consumer application.


## Boundaries and non-goals

The date layer does not select a market calendar, holiday schedule, payment lag, or legal business-day convention unless a caller supplies and handles it. It avoids timezone interpretation; do not convert date-only inputs through local timestamps.

## Related domains

- [fixed-income](../fixed-income/README.md)
- [loans-credit](../loans-credit/README.md)
- [cash-flow](../cash-flow/README.md)
- [time-value](../time-value/README.md)

## Guidance for coding agents

Before implementing a change in this folder, read this guide and inspect its barrel, implementation, types, and focused tests. Reuse neighboring domain helpers where their semantics match. Preserve explicit units, currencies, timing, assumptions, and bounded-work behavior; do not silently infer missing business policy.
