# Validation

> **Classification:** Shared infrastructure  
> **Location:** `src/core/validation/`

## Purpose and ownership

Reusable runtime validation for scalar numeric values, currency identity/compatibility, and period values.

This folder owns the calculation or infrastructure responsibility described above. Select it based on the question the application must answer—not merely because one of its formulas appears somewhere in a larger workflow.

## Industry and workflow fit

**Industries and teams:** Every SDK and financial workflow; package maintainers and application developers.

**Best used when:** Choose this when implementing a public boundary or domain helper that must consistently validate an amount, currency, scalar range, or period index.

## Capabilities

- Finite, positive, non-negative, and non-zero numeric assertions.
- MajikMoney instance/currency validation and same-currency checks.
- Whole-number period count/index validation with explicit option rules.

## Typical implementation workflow

Validate as close as possible to the public boundary, reuse the existing assertion for consistent errors, and preserve the semantic difference between positive, non-negative, and non-zero values.

## Public surface and source map

`assertFinite`, `assertPositive`, `assertNonNegative`, `assertNonZero`, `assertMoney`, `assertSameCurrency`, and `assertPeriod`.

- **Domain barrel:** `src/core/validation/index.ts` (where the folder has a public barrel).
- **Implementation:** inspect the adjacent `.ts` modules for the exact method signatures, input validation, formula conventions, and result types.
- **Package imports:** prefer named exports from `@thezelijah/quanti-fi` or a package subpath explicitly declared in `package.json` `exports`. Never deep-import an implementation file from a consumer application.


## Boundaries and non-goals

Validation helpers enforce input invariants; they do not choose business policy or compute a result. Prefer a domain-specific typed API over exposing low-level validation calls to consumers.

## Related domains

- [numeric](../numeric/README.md)
- [errors](../errors/README.md)
- [types](../types/README.md)
- [financial](../financial/README.md)

## Guidance for coding agents

Before implementing a change in this folder, read this guide and inspect its barrel, implementation, types, and focused tests. Reuse neighboring domain helpers where their semantics match. Preserve explicit units, currencies, timing, assumptions, and bounded-work behavior; do not silently infer missing business policy.

## Command-line interface

This is a shared infrastructure folder, not a separate QuantiFi domain namespace. The CLI intentionally exposes public calculation namespaces and package-root callables rather than every internal helper, validation rule, or type definition in `src/core`.

| Task | Command | Example |
|---|---|---|
| List callable package-root exports | `quantifi operations core --json` | `quantifi operations core --json` |
| Inspect a root-exported operation | `quantifi describe core <operation> --json` | `quantifi describe core <operation> --json` |
| Run a root-exported operation | `quantifi core <operation> --args-json '<json-array>' --json` | `quantifi core <operation> --args-json '<json-array>' --json` |
| List an owning domain's calculations | `quantifi operations <domain> --json` | `quantifi operations accounting --json` |

Only operations shown by `quantifi operations core --json` are callable through the `core` group. Validation helpers not exported from the package root remain internal and are not CLI commands. See the [CLI Guide](../../../CLI_README.md) for invocation and input details.
