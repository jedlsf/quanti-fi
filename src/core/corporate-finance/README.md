# Corporate Finance

> **Classification:** Applied financial domain  
> **Location:** `src/core/corporate-finance/`

## Purpose and ownership

Capital structure and cost-of-capital calculations, CAPM-based cost of equity, after-tax cost of debt, WACC, leverage ratios, beta un/levering, and project NPV/funding comparisons.

This folder owns the calculation or infrastructure responsibility described above. Select it based on the question the application must answer—not merely because one of its formulas appears somewhere in a larger workflow.

## Industry and workflow fit

**Industries and teams:** Corporate finance, treasury, investment banking, M&A, private equity, capital budgeting, and financial planning.

**Best used when:** Choose this for financing mix, cost of capital, capital structure, project cash-flow NPV, or debt-versus-equity funding comparisons.

## Capabilities

- CAPM cost of equity and after-tax cost of debt using an explicit tax assumption or tax application.
- Market-value capital structure weights, WACC, debt-to-equity, and debt-to-capital.
- Unlevering and relevering beta using explicit capital structure and tax assumptions.
- Project NPV from periodic signed project cash flows and debt/equity cost comparisons.

## Typical implementation workflow

Choose the capital-market values, financing instruments, tax treatment, project cash-flow timing, and periodic cost basis explicitly. Validate that market values, costs, and rates use compatible currencies and periods.

## Public surface and source map

`CorporateFinance` static façade with typed capital-cost and funding contracts.

- **Domain barrel:** `src/core/corporate-finance/index.ts` (where the folder has a public barrel).
- **Implementation:** inspect the adjacent `.ts` modules for the exact method signatures, input validation, formula conventions, and result types.
- **Package imports:** prefer named exports from `@thezelijah/quanti-fi` or a package subpath explicitly declared in `package.json` `exports`. Never deep-import an implementation file from a consumer application.


## Boundaries and non-goals

It does not source market inputs, determine an optimal capital structure, or perform full enterprise DCF valuation. Use `valuation` for FCFF/FCFE and enterprise/equity value; use `tax` for explicit tax-rule calculations.

## Related domains

- [valuation](../valuation/README.md)
- [tax](../tax/README.md)
- [time-value](../time-value/README.md)
- [investment](../investment/README.md)

## Guidance for coding agents

Before implementing a change in this folder, read this guide and inspect its barrel, implementation, types, and focused tests. Reuse neighboring domain helpers where their semantics match. Preserve explicit units, currencies, timing, assumptions, and bounded-work behavior; do not silently infer missing business policy.
