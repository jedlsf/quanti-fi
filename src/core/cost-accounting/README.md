# Cost Accounting

> **Classification:** Applied financial domain  
> **Location:** `src/core/cost-accounting/`

## Purpose and ownership

Cost classification, cost behavior, overhead allocation, manufacturing and activity-based costing, cost variance, cost-volume-profit analysis, unit cost, and inventory issue costing.

This folder owns the calculation or infrastructure responsibility described above. Select it based on the question the application must answer—not merely because one of its formulas appears somewhere in a larger workflow.

## Industry and workflow fit

**Industries and teams:** Manufacturing, product businesses, services, distribution, inventory operations, and management accounting.

**Best used when:** Choose this when a workflow needs to understand or allocate the cost of producing, purchasing, or delivering a product or service.

## Capabilities

- Direct/indirect and fixed/variable/mixed cost classification and variable/mixed cost at an activity level.
- Cost-volume-profit, overhead allocation, absorption costing, activity-based costing, standard cost, and cost variance.
- Batch cost, unit cost, allocated cost per unit, FIFO inventory costing, and periodic weighted-average inventory costing.

## Typical implementation workflow

Classify costs explicitly, select the cost driver/allocation base, define the batch or cost object, and supply actual or standard activity. For per-unit work provide positive output volume and preserve same-currency consistency.

## Public surface and source map

`CostAccounting` static façade and typed input/result contracts.

- **Domain barrel:** `src/core/cost-accounting/index.ts` (where the folder has a public barrel).
- **Implementation:** inspect the adjacent `.ts` modules for the exact method signatures, input validation, formula conventions, and result types.
- **Package imports:** prefer named exports from `@thezelijah/quanti-fi` or a package subpath explicitly declared in `package.json` `exports`. Never deep-import an implementation file from a consumer application.


## Boundaries and non-goals

It does not set a selling price, infer cost classifications, or choose inventory accounting policy. Use `pricing` to derive a price from cost and market assumptions; use `accounting` for financial statement and measurement arithmetic.

## Related domains

- [pricing](../pricing/README.md)
- [business-finance](../business-finance/README.md)
- [accounting](../accounting/README.md)
- [units](../units/README.md)

## Guidance for coding agents

Before implementing a change in this folder, read this guide and inspect its barrel, implementation, types, and focused tests. Reuse neighboring domain helpers where their semantics match. Preserve explicit units, currencies, timing, assumptions, and bounded-work behavior; do not silently infer missing business policy.

## Command-line interface

This folder is available through the QuantiFi CLI namespace `cost-accounting`. The CLI calls the same public runtime API as TypeScript consumers; it does not maintain a second implementation of these calculations.

| Task | Command pattern | Example |
|---|---|---|
| Open this namespace's help | `quantifi cost-accounting --help` | `quantifi cost-accounting --help` |
| List available operations | `quantifi operations cost-accounting --json` | `quantifi operations cost-accounting --json` |
| Inspect one operation's signature | `quantifi describe cost-accounting <operation> --json` | `quantifi describe cost-accounting <operation> --json` |
| Run with named inputs | `quantifi cost-accounting <operation> --params-json '<json-object>' --json` | `quantifi cost-accounting <operation> --params-json '<json-object>' --json` |
| Run with positional inputs | `quantifi run cost-accounting <operation> --args-json '<json-array>' --json` | `quantifi run cost-accounting <operation> --args-json '<json-array>' --json` |

The `operations` command returns the exact runtime operation names. Use `describe` before invocation to confirm the parameter names and input shape; replace `<operation>`, `<json-object>`, and `<json-array>` with values from that output. For decimal-sensitive calculations, pass decimal strings. See the [CLI Guide](../../../CLI_README.md) for money/BigInt markers, output streams, exit codes, and more examples.
