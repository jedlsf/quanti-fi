# Financial Helpers

> **Classification:** Internal infrastructure  
> **Location:** `src/core/financial/`

## Purpose and ownership

Low-level money arithmetic helpers shared by higher-level financial domains, including same-currency addition, subtraction, summation, ratios, and safe Decimal-to-money conversion.

This folder owns the calculation or infrastructure responsibility described above. Select it based on the question the application must answer—not merely because one of its formulas appears somewhere in a larger workflow.

## Industry and workflow fit

**Industries and teams:** Cross-domain financial implementation infrastructure; not a direct business workflow or standalone industry domain.

**Best used when:** Agents maintaining a core financial calculation should inspect this folder when they need an existing safe monetary helper instead of duplicating currency-aware arithmetic.

## Capabilities

- Same-currency money aggregation and arithmetic with rounding at the MajikMoney boundary.
- Non-negative money validation for cost/price/allocation calculations.
- Money ratios using positive denominators and Decimal-to-MajikMoney conversion.

## Typical implementation workflow

Prefer the existing helpers when implementing a financial formula. Validate currency and sign semantics first, retain Decimal precision internally, and convert to MajikMoney only at the intended output boundary.

## Public surface and source map

Internal helpers in `money-calculations.ts`; this folder is not a standalone named package subpath or domain façade.

- **Domain barrel:** `src/core/financial/index.ts` (where the folder has a public barrel).
- **Implementation:** inspect the adjacent `.ts` modules for the exact method signatures, input validation, formula conventions, and result types.
- **Package imports:** prefer named exports from `@thezelijah/quanti-fi` or a package subpath explicitly declared in `package.json` `exports`. Never deep-import an implementation file from a consumer application.
- **Visibility:** internal implementation helpers; do not treat this folder as a consumer-facing domain or import surface.


## Boundaries and non-goals

Treat as an implementation dependency, not a consumer-facing import path. Higher-level code should expose domain-specific methods and use `MajikMoney`; do not introduce a parallel money type.

## Related domains

- [numeric](../numeric/README.md)
- [validation](../validation/README.md)
- [accounting](../accounting/README.md)
- [business-finance](../business-finance/README.md)

## Guidance for coding agents

Before implementing a change in this folder, read this guide and inspect its barrel, implementation, types, and focused tests. Reuse neighboring domain helpers where their semantics match. Preserve explicit units, currencies, timing, assumptions, and bounded-work behavior; do not silently infer missing business policy.
