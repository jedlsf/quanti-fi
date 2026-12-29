# Modeling

> **Classification:** Shared financial foundation  
> **Location:** `src/core/modeling/`

## Purpose and ownership

Immutable, validated building blocks for financial periods, assumptions, forecasts, scenarios, and assumption overlays.

This folder owns the calculation or infrastructure responsibility described above. Select it based on the question the application must answer—not merely because one of its formulas appears somewhere in a larger workflow.

## Industry and workflow fit

**Industries and teams:** Startup and corporate FP&A, budgeting, business planning, project finance, and scenario analysis.

**Best used when:** Choose this when a workflow needs explicit, reusable forecast assumptions and scenario variants before applying domain-specific formulas.

## Capabilities

- Date-bounded financial periods with explicit inclusive-start/exclusive-end convention.
- Caller-owned assumptions with optional provenance metadata.
- Ordered, period-indexed forecasts and immutable scenario overlays.
- Applies scenario changes to a base assumptions record without mutating either input.

## Typical implementation workflow

Define a period calendar, record assumptions with units/provenance, build chronological forecast points, and apply named scenario overlays to compare alternatives. Keep the calculation engine separate from the assumption source.

## Public surface and source map

`createFinancialPeriod`, `createAssumption`, `createForecast`, `createScenario`, and `applyScenario`.

- **Domain barrel:** `src/core/modeling/index.ts` (where the folder has a public barrel).
- **Implementation:** inspect the adjacent `.ts` modules for the exact method signatures, input validation, formula conventions, and result types.
- **Package imports:** prefer named exports from `@thezelijah/quanti-fi` or a package subpath explicitly declared in `package.json` `exports`. Never deep-import an implementation file from a consumer application.


## Boundaries and non-goals

This folder provides modelling structures, not business-specific forecast formulas or automatic forecasting. Use `startup-finance`, `saas-economics`, `business-finance`, or `valuation` to calculate domain-specific measures.

## Related domains

- [startup-finance](../startup-finance/README.md)
- [saas-economics](../saas-economics/README.md)
- [business-finance](../business-finance/README.md)
- [cash-flow](../cash-flow/README.md)

## Guidance for coding agents

Before implementing a change in this folder, read this guide and inspect its barrel, implementation, types, and focused tests. Reuse neighboring domain helpers where their semantics match. Preserve explicit units, currencies, timing, assumptions, and bounded-work behavior; do not silently infer missing business policy.
