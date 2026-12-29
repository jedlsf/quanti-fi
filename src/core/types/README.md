# Shared Types

> **Classification:** Shared infrastructure  
> **Location:** `src/core/types/`

## Purpose and ownership

Shared numeric and financial data contracts used by multiple calculation domains to keep public inputs and outputs consistent.

This folder owns the calculation or infrastructure responsibility described above. Select it based on the question the application must answer—not merely because one of its formulas appears somewhere in a larger workflow.

## Industry and workflow fit

**Industries and teams:** Every QuantiFi consumer and SDK integration; cross-domain TypeScript applications.

**Best used when:** Choose this when defining or consuming a shared numeric/financial input or result contract, rather than inventing a structurally similar local type.

## Capabilities

- Common numeric data shapes and accepted finance-oriented contract types.
- Shared financial value and calculation structures re-used by domain façades.
- Centralized type exports through `types/index.ts`.

## Typical implementation workflow

Search this folder before introducing a new shared contract. Reuse existing types where semantics match; otherwise define a domain-owned type and document currency, unit, basis, and timing explicitly.

## Public surface and source map

Types exported by `types/index.ts`, split between `numeric.ts` and `financial.ts`.

- **Domain barrel:** `src/core/types/index.ts` (where the folder has a public barrel).
- **Implementation:** inspect the adjacent `.ts` modules for the exact method signatures, input validation, formula conventions, and result types.
- **Package imports:** prefer named exports from `@thezelijah/quanti-fi` or a package subpath explicitly declared in `package.json` `exports`. Never deep-import an implementation file from a consumer application.


## Boundaries and non-goals

Types define data shape and intent; they do not validate all runtime data or perform calculations. Use `validation` for runtime invariants and a domain façade for formulas.

## Related domains

- [numeric](../numeric/README.md)
- [validation](../validation/README.md)
- [cash-flow](../cash-flow/README.md)
- [units](../units/README.md)

## Guidance for coding agents

Before implementing a change in this folder, read this guide and inspect its barrel, implementation, types, and focused tests. Reuse neighboring domain helpers where their semantics match. Preserve explicit units, currencies, timing, assumptions, and bounded-work behavior; do not silently infer missing business policy.
