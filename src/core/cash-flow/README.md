# Cash Flow

> **Classification:** Shared financial foundation  
> **Location:** `src/core/cash-flow/`

## Purpose and ownership

Validated signed cash-flow records and immutable single-currency collections that use either period-based or date-based timing.

This folder owns the calculation or infrastructure responsibility described above. Select it based on the question the application must answer—not merely because one of its formulas appears somewhere in a larger workflow.

## Industry and workflow fit

**Industries and teams:** Cross-industry finance workflows: lending, investment, project finance, corporate planning, and valuation.

**Best used when:** Choose this when a workflow needs a reusable, validated cash-flow representation before applying NPV, IRR, amortization, or valuation logic.

## Capabilities

- Creates immutable cash-flow entries with signed amount, explicit date or period timing, and optional label.
- Builds ordered cash-flow series with one currency and one timeline type.
- Aggregates same-timing flows and calculates totals without unnecessary intermediate currency rounding.

## Typical implementation workflow

Represent inflows as positive and outflows as negative. Use one consistent currency and a consistent timeline type. Validate ordering and dates before passing the series into a downstream finance domain.

## Public surface and source map

`createCashFlow`, `CashFlowSeries`, and associated input contracts from `cash-flow/index.ts`.

- **Domain barrel:** `src/core/cash-flow/index.ts` (where the folder has a public barrel).
- **Implementation:** inspect the adjacent `.ts` modules for the exact method signatures, input validation, formula conventions, and result types.
- **Package imports:** prefer named exports from `@thezelijah/quanti-fi` or a package subpath explicitly declared in `package.json` `exports`. Never deep-import an implementation file from a consumer application.


## Boundaries and non-goals

This folder models cash-flow data; it does not decide which items qualify as operating, investing, or financing cash flows, and it does not calculate project value or investment returns by itself.

## Related domains

- [time-value](../time-value/README.md)
- [loans-credit](../loans-credit/README.md)
- [corporate-finance](../corporate-finance/README.md)
- [valuation](../valuation/README.md)
- [startup-finance](../startup-finance/README.md)

## Guidance for coding agents

Before implementing a change in this folder, read this guide and inspect its barrel, implementation, types, and focused tests. Reuse neighboring domain helpers where their semantics match. Preserve explicit units, currencies, timing, assumptions, and bounded-work behavior; do not silently infer missing business policy.

## Command-line interface

This folder is available through the QuantiFi CLI namespace `cash-flow`. The CLI calls the same public runtime API as TypeScript consumers; it does not maintain a second implementation of these calculations.

| Task | Command pattern | Example |
|---|---|---|
| Open this namespace's help | `quantifi cash-flow --help` | `quantifi cash-flow --help` |
| List available operations | `quantifi operations cash-flow --json` | `quantifi operations cash-flow --json` |
| Inspect one operation's signature | `quantifi describe cash-flow <operation> --json` | `quantifi describe cash-flow <operation> --json` |
| Run with named inputs | `quantifi cash-flow <operation> --params-json '<json-object>' --json` | `quantifi cash-flow <operation> --params-json '<json-object>' --json` |
| Run with positional inputs | `quantifi run cash-flow <operation> --args-json '<json-array>' --json` | `quantifi run cash-flow <operation> --args-json '<json-array>' --json` |

The `operations` command returns the exact runtime operation names. Use `describe` before invocation to confirm the parameter names and input shape; replace `<operation>`, `<json-object>`, and `<json-array>` with values from that output. For decimal-sensitive calculations, pass decimal strings. See the [CLI Guide](../../../CLI_README.md) for money/BigInt markers, output streams, exit codes, and more examples.
