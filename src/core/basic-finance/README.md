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

## Command-line interface

This folder is available through the QuantiFi CLI namespace `basic-finance`. The CLI calls the same public runtime API as TypeScript consumers; it does not maintain a second implementation of these calculations.

| Task | Command pattern | Example |
|---|---|---|
| Open this namespace's help | `quantifi basic-finance --help` | `quantifi basic-finance --help` |
| List available operations | `quantifi operations basic-finance --json` | `quantifi operations basic-finance --json` |
| Inspect one operation's signature | `quantifi describe basic-finance <operation> --json` | `quantifi describe basic-finance <operation> --json` |
| Run with named inputs | `quantifi basic-finance <operation> --params-json '<json-object>' --json` | `quantifi basic-finance <operation> --params-json '<json-object>' --json` |
| Run with positional inputs | `quantifi run basic-finance <operation> --args-json '<json-array>' --json` | `quantifi run basic-finance <operation> --args-json '<json-array>' --json` |

The `operations` command returns the exact runtime operation names. Use `describe` before invocation to confirm the parameter names and input shape; replace `<operation>`, `<json-object>`, and `<json-array>` with values from that output. For decimal-sensitive calculations, pass decimal strings. See the [CLI Guide](../../../CLI_README.md) for money/BigInt markers, output streams, exit codes, and more examples.
