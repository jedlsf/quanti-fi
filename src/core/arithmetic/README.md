# Arithmetic

> **Classification:** Mathematical foundation  
> **Location:** `src/core/arithmetic/`

## Purpose and ownership

General scalar arithmetic and elementary real functions using QuantiFi's numeric representation and validation conventions.

This folder owns the calculation or infrastructure responsibility described above. Select it based on the question the application must answer—not merely because one of its formulas appears somewhere in a larger workflow.

## Industry and workflow fit

**Industries and teams:** Cross-industry; financial software, business applications, engineering, analytics, and general-purpose numerical computation.

**Best used when:** Choose this for an isolated scalar operation such as powers, roots, logarithms, absolute values, or explicit rounding.

## Capabilities

- Absolute value, powers, square and nth roots, exponentials, natural/common/arbitrary-base logarithms.
- Floor, ceiling, truncation, and decimal-place rounding using QuantiFi's documented half-even policy.
- Domain validation for operations with positive-base, positive-log-argument, or valid-root requirements.

## Typical implementation workflow

Identify the mathematical operation and input domain, normalize values using the documented Decimal input contract, call the scalar helper, and propagate validation failures rather than silently coercing invalid inputs.

## Public surface and source map

Named scalar functions exported by `arithmetic/index.ts`.

- **Domain barrel:** `src/core/arithmetic/index.ts` (where the folder has a public barrel).
- **Implementation:** inspect the adjacent `.ts` modules for the exact method signatures, input validation, formula conventions, and result types.
- **Package imports:** prefer named exports from `@thezelijah/quanti-fi` or a package subpath explicitly declared in `package.json` `exports`. Never deep-import an implementation file from a consumer application.


## Boundaries and non-goals

This is not a finance façade. Do not use it to build separate currency arithmetic or rate conventions; use `MajikMoney`, `numeric`, `rates`, `basic-finance`, or the applicable financial domain.

## Related domains

- [numeric](../numeric/README.md)
- [basic-finance](../basic-finance/README.md)
- [algebra](../algebra/README.md)
- [trigonometry](../trigonometry/README.md)

## Guidance for coding agents

Before implementing a change in this folder, read this guide and inspect its barrel, implementation, types, and focused tests. Reuse neighboring domain helpers where their semantics match. Preserve explicit units, currencies, timing, assumptions, and bounded-work behavior; do not silently infer missing business policy.

## Command-line interface

This folder is available through the QuantiFi CLI namespace `arithmetic`. The CLI calls the same public runtime API as TypeScript consumers; it does not maintain a second implementation of these calculations.

| Task | Command pattern | Example |
|---|---|---|
| Open this namespace's help | `quantifi arithmetic --help` | `quantifi arithmetic --help` |
| List available operations | `quantifi operations arithmetic --json` | `quantifi operations arithmetic --json` |
| Inspect one operation's signature | `quantifi describe arithmetic <operation> --json` | `quantifi describe arithmetic <operation> --json` |
| Run with named inputs | `quantifi arithmetic <operation> --params-json '<json-object>' --json` | `quantifi arithmetic <operation> --params-json '<json-object>' --json` |
| Run with positional inputs | `quantifi run arithmetic <operation> --args-json '<json-array>' --json` | `quantifi run arithmetic <operation> --args-json '<json-array>' --json` |

The `operations` command returns the exact runtime operation names. Use `describe` before invocation to confirm the parameter names and input shape; replace `<operation>`, `<json-object>`, and `<json-array>` with values from that output. For decimal-sensitive calculations, pass decimal strings. See the [CLI Guide](../../../CLI_README.md) for money/BigInt markers, output streams, exit codes, and more examples.
