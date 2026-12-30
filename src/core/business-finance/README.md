# Business Finance

> **Classification:** Applied financial domain  
> **Location:** `src/core/business-finance/`

## Purpose and ownership

Operating-performance and managerial-finance calculations: revenue and expense totals, gross/operating/net profit and margins, contribution analysis, break-even, target profit, operating leverage, revenue growth, and working-capital operating metrics.

This folder owns the calculation or infrastructure responsibility described above. Select it based on the question the application must answer—not merely because one of its formulas appears somewhere in a larger workflow.

## Industry and workflow fit

**Industries and teams:** Small and medium businesses, commerce, services, distribution, management accounting, FP&A, and finance operations.

**Best used when:** Choose this for questions about how a business earns profit, the margin profile of its operations, break-even volume, cash conversion, or working-capital needs.

## Capabilities

- Revenue and expense totals; gross, operating, and net profit; corresponding margins and after-tax profit using an explicit tax rule.
- Contribution margin amount, ratio, and per-unit contribution; break-even units and revenue; target-profit units and degree of operating leverage.
- Revenue growth and expense-to-revenue ratio.
- Cash conversion cycle and working-capital forecasts driven by explicit turnover-day assumptions.

## Typical implementation workflow

Define the reporting period and keep revenue, costs, and expenses consistently classified. For contribution and break-even work identify fixed versus variable costs and per-unit values. For cash conversion, provide matched balance and flow data and explicit DSO, DIO, and DPO assumptions.

## Public surface and source map

`BusinessFinance` static façade and typed contracts from `types.ts`.

- **Domain barrel:** `src/core/business-finance/index.ts` (where the folder has a public barrel).
- **Implementation:** inspect the adjacent `.ts` modules for the exact method signatures, input validation, formula conventions, and result types.
- **Package imports:** prefer named exports from `@thezelijah/quanti-fi` or a package subpath explicitly declared in `package.json` `exports`. Never deep-import an implementation file from a consumer application.


## Boundaries and non-goals

It does not replace a general ledger, accounting policy engine, inventory-costing system, or pricing policy. Use `cost-accounting` for cost allocation and manufacturing cost build-up; `pricing` for price-setting mechanics.

## Related domains

- [accounting](../accounting/README.md)
- [cost-accounting](../cost-accounting/README.md)
- [pricing](../pricing/README.md)
- [startup-finance](../startup-finance/README.md)
- [saas-economics](../saas-economics/README.md)

## Guidance for coding agents

Before implementing a change in this folder, read this guide and inspect its barrel, implementation, types, and focused tests. Reuse neighboring domain helpers where their semantics match. Preserve explicit units, currencies, timing, assumptions, and bounded-work behavior; do not silently infer missing business policy.

## Command-line interface

This folder is available through the QuantiFi CLI namespace `business-finance`. The CLI calls the same public runtime API as TypeScript consumers; it does not maintain a second implementation of these calculations.

| Task | Command pattern | Example |
|---|---|---|
| Open this namespace's help | `quantifi business-finance --help` | `quantifi business-finance --help` |
| List available operations | `quantifi operations business-finance --json` | `quantifi operations business-finance --json` |
| Inspect one operation's signature | `quantifi describe business-finance <operation> --json` | `quantifi describe business-finance <operation> --json` |
| Run with named inputs | `quantifi business-finance <operation> --params-json '<json-object>' --json` | `quantifi business-finance <operation> --params-json '<json-object>' --json` |
| Run with positional inputs | `quantifi run business-finance <operation> --args-json '<json-array>' --json` | `quantifi run business-finance <operation> --args-json '<json-array>' --json` |

The `operations` command returns the exact runtime operation names. Use `describe` before invocation to confirm the parameter names and input shape; replace `<operation>`, `<json-object>`, and `<json-array>` with values from that output. For decimal-sensitive calculations, pass decimal strings. See the [CLI Guide](../../../CLI_README.md) for money/BigInt markers, output streams, exit codes, and more examples.
