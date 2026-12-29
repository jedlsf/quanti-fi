# Units

> **Classification:** Shared mathematical foundation  
> **Location:** `src/core/units/`

## Purpose and ownership

Dimensional analysis and explicit unit/quantity construction, conversion, addition, subtraction, multiplication, division, and exponentiation.

This folder owns the calculation or infrastructure responsibility described above. Select it based on the question the application must answer—not merely because one of its formulas appears somewhere in a larger workflow.

## Industry and workflow fit

**Industries and teams:** Engineering, manufacturing, scientific models, logistics, physical product pricing, and quantitative applications using non-currency measures.

**Best used when:** Choose this when numeric values represent physical or dimensional quantities and compatible-unit checks are necessary.

## Capabilities

- Creates immutable unit definitions and quantities.
- Converts quantities only between compatible dimensions.
- Adds/subtracts compatible quantities and derives product/quotient/powered units and quantities.
- Provides an SI unit catalogue.

## Typical implementation workflow

Represent each measurement as a quantity with an explicit unit, convert only to matching dimensions, and keep physical measures separate from currency-bearing `MajikMoney`.

## Public surface and source map

`createUnit`, `createQuantity`, `convertQuantity`, quantity arithmetic, and `SI_UNITS`.

- **Domain barrel:** `src/core/units/index.ts` (where the folder has a public barrel).
- **Implementation:** inspect the adjacent `.ts` modules for the exact method signatures, input validation, formula conventions, and result types.
- **Package imports:** prefer named exports from `@thezelijah/quanti-fi` or a package subpath explicitly declared in `package.json` `exports`. Never deep-import an implementation file from a consumer application.


## Boundaries and non-goals

Do not use units to represent currency, tax rates, or arbitrary business labels. Currency arithmetic belongs to `MajikMoney` and QuantiFi financial domains.

## Related domains

- [geometry](../geometry/README.md)
- [cost-accounting](../cost-accounting/README.md)
- [numeric](../numeric/README.md)
- [types](../types/README.md)

## Guidance for coding agents

Before implementing a change in this folder, read this guide and inspect its barrel, implementation, types, and focused tests. Reuse neighboring domain helpers where their semantics match. Preserve explicit units, currencies, timing, assumptions, and bounded-work behavior; do not silently infer missing business policy.
