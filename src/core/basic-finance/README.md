# Basic Finance

> **Classification:** Applied financial domain  
> **Location:** `src/core/basic-finance/`

## Purpose and ownership

Reusable foundational finance calculations for percentages, ratios, margins, growth, compound growth, CAGR, discount factors, inflation adjustments, real/nominal rates, and rate conversions.

This folder owns the calculation or infrastructure responsibility described above. Select it based on the question the application must answer—not merely because one of its formulas appears somewhere in a larger workflow.

## Industry and workflow fit

**Industries and teams:** Personal finance, small business, corporate treasury, banking, investment analysis, and financial planning.

**Best used when:** Choose this when the problem is a general financial calculation or rate/growth conversion and does not yet require a specialized accounting, lending, pricing, or valuation workflow.

## Capabilities

- Percentage of an amount, percentage change, ratios, profit margin, absolute and relative growth.
- Simple and compound growth, CAGR, and per-period discount factors.
- Inflation-adjusted values using an explicit inflation rate or price index; Fisher real/nominal rate conversions.
- Nominal, effective annual, periodic, and continuous-compounding rate conversions.

## Typical implementation workflow

State the base value, comparison period, compounding frequency, and rate basis. Supply rates as decimal fractions (0.05 means 5%), align periods, and use `MajikMoney` for currency-bearing amounts.

## Public surface and source map

`BasicFinance` static façade; rate conversion functions are also available through the `rates` domain.

- **Domain barrel:** `src/core/basic-finance/index.ts` (where the folder has a public barrel).
- **Implementation:** inspect the adjacent `.ts` modules for the exact method signatures, input validation, formula conventions, and result types.
- **Package imports:** prefer named exports from `@thezelijah/quanti-fi` or a package subpath explicitly declared in `package.json` `exports`. Never deep-import an implementation file from a consumer application.


## Boundaries and non-goals

Does not infer compounding frequency, inflation, tax, or cash-flow timing. For dated investment streams use `time-value`; for loan disclosure calculations use `loans-credit`; for business margins and break-even use `business-finance`.

## Related domains

- [rates](../rates/README.md)
- [time-value](../time-value/README.md)
- [business-finance](../business-finance/README.md)
- [investment](../investment/README.md)

## Guidance for coding agents

Before implementing a change in this folder, read this guide and inspect its barrel, implementation, types, and focused tests. Reuse neighboring domain helpers where their semantics match. Preserve explicit units, currencies, timing, assumptions, and bounded-work behavior; do not silently infer missing business policy.
