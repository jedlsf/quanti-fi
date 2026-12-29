# Numeric Kernel

> **Classification:** Shared infrastructure  
> **Location:** `src/core/numeric/`

## Purpose and ownership

QuantiFi's isolated Decimal constructor, accepted scalar input contract, conversion helpers, and `MajikMoney` adapters.

This folder owns the calculation or infrastructure responsibility described above. Select it based on the question the application must answer—not merely because one of its formulas appears somewhere in a larger workflow.

## Industry and workflow fit

**Industries and teams:** Every financial and quantitative calculation in the SDK; core library maintainers and application integrators.

**Best used when:** Choose this when implementing a numeric boundary or financial formula and you need to preserve decimal precision, currency semantics, or resource limits.

## Capabilities

- Isolated Decimal constructor and instance type, avoiding mutation of Decimal's process-global settings.
- `DecimalInput` normalization and bounded scalar string/exponent representation.
- Conversions between `MajikMoney` major units and Decimal without a JavaScript number round-trip.
- Currency rounding only at the MajikMoney output boundary.

## Typical implementation workflow

Accept the documented `DecimalInput` shape, normalize through `toDecimal`, retain `QuantiFiDecimal` internally, validate money with shared helpers, and convert back through `decimalToMoney` only at the public currency boundary.

## Public surface and source map

`QuantiFiDecimal`, `DecimalInput`, `toDecimal`, `moneyToDecimal`, and `decimalToMoney`.

- **Domain barrel:** `src/core/numeric/index.ts` (where the folder has a public barrel).
- **Implementation:** inspect the adjacent `.ts` modules for the exact method signatures, input validation, formula conventions, and result types.
- **Package imports:** prefer named exports from `@thezelijah/quanti-fi` or a package subpath explicitly declared in `package.json` `exports`. Never deep-import an implementation file from a consumer application.


## Boundaries and non-goals

Do not instantiate/configure the dependency's global Decimal directly, use binary floating-point for money arithmetic, or create a second money abstraction. Resource limits are representation/workload safeguards, not a low business-value ceiling.

## Related domains

- [financial](../financial/README.md)
- [validation](../validation/README.md)
- [types](../types/README.md)
- [accounting](../accounting/README.md)

## Guidance for coding agents

Before implementing a change in this folder, read this guide and inspect its barrel, implementation, types, and focused tests. Reuse neighboring domain helpers where their semantics match. Preserve explicit units, currencies, timing, assumptions, and bounded-work behavior; do not silently infer missing business policy.
