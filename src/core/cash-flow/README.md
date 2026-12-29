# Cash Flow

> **Classification:** Shared financial foundation  
> **Location:** `src/core/cash-flow/`

## Purpose and ownership

Validated signed cash-flow records and immutable single-currency collections that use either period-based or date-based timing.

This folder owns the calculation or infrastructure responsibility described above. Select it based on the question the application must answer—not merely because one of its formulas appears somewhere in a larger workflow.

## Industry and workflow fit

**Industries and teams:** Cross-industry finance workflows: lending, investment, project finance, corporate planning, and valuation.

**Best used when:** Choose this when a workflow needs a reusable, validated cash-flow representation before applying NPV, IRR, amortization, or valuation logic.

## Capabilities

- Creates immutable cash-flow entries with signed amount, explicit date or period timing, and optional label.
- Builds ordered cash-flow series with one currency and one timeline type.
- Aggregates same-timing flows and calculates totals without unnecessary intermediate currency rounding.

## Typical implementation workflow

Represent inflows as positive and outflows as negative. Use one consistent currency and a consistent timeline type. Validate ordering and dates before passing the series into a downstream finance domain.

## Public surface and source map

`createCashFlow`, `CashFlowSeries`, and associated input contracts from `cash-flow/index.ts`.

- **Domain barrel:** `src/core/cash-flow/index.ts` (where the folder has a public barrel).
- **Implementation:** inspect the adjacent `.ts` modules for the exact method signatures, input validation, formula conventions, and result types.
- **Package imports:** prefer named exports from `@thezelijah/quanti-fi` or a package subpath explicitly declared in `package.json` `exports`. Never deep-import an implementation file from a consumer application.


## Boundaries and non-goals

This folder models cash-flow data; it does not decide which items qualify as operating, investing, or financing cash flows, and it does not calculate project value or investment returns by itself.

## Related domains

- [time-value](../time-value/README.md)
- [loans-credit](../loans-credit/README.md)
- [corporate-finance](../corporate-finance/README.md)
- [valuation](../valuation/README.md)
- [startup-finance](../startup-finance/README.md)

## Guidance for coding agents

Before implementing a change in this folder, read this guide and inspect its barrel, implementation, types, and focused tests. Reuse neighboring domain helpers where their semantics match. Preserve explicit units, currencies, timing, assumptions, and bounded-work behavior; do not silently infer missing business policy.
