# Pricing

> **Classification:** Applied business domain  
> **Location:** `src/core/pricing/`

## Purpose and ownership

Price-setting and price-analysis arithmetic for cost-plus/target-margin prices, contribution prices, discounts, tax-inclusive/exclusive decomposition, volume tiers, elasticity, revenue maximization, and value-based pricing.

This folder owns the calculation or infrastructure responsibility described above. Select it based on the question the application must answer—not merely because one of its formulas appears somewhere in a larger workflow.

## Industry and workflow fit

**Industries and teams:** Retail, ecommerce, SaaS, marketplaces, manufacturing, professional services, and commercial strategy.

**Best used when:** Choose this when the output is a selling price, discounted price, tiered price, tax-inclusive breakdown, or price/demand relationship.

## Capabilities

- Cost-plus, markup-to-margin, margin-to-markup, target gross-margin and contribution pricing.
- Single and sequential stacked discounts; all-units and graduated volume pricing.
- Tax-exclusive and tax-inclusive components using an explicit selected tax rule.
- Point/arc price elasticity, linear-demand revenue maximum, and assumption-driven value-based price.

## Typical implementation workflow

Establish unit economics and currency, choose the pricing objective, supply explicit cost/market/customer-value assumptions, and state whether tiers or discounts are sequential. For tax decomposition, select a `TaxApplication` rather than assuming a jurisdiction rate.

## Public surface and source map

`Pricing` static façade and typed pricing contracts.

- **Domain barrel:** `src/core/pricing/index.ts` (where the folder has a public barrel).
- **Implementation:** inspect the adjacent `.ts` modules for the exact method signatures, input validation, formula conventions, and result types.
- **Package imports:** prefer named exports from `@thezelijah/quanti-fi` or a package subpath explicitly declared in `package.json` `exports`. Never deep-import an implementation file from a consumer application.


## Boundaries and non-goals

It does not discover market willingness-to-pay, infer competitive prices, select tax rules, or decide commercial policy. Use `cost-accounting` to produce reliable unit cost, `business-finance` for margins/break-even, and `tax` for explicit rule selection.

## Related domains

- [cost-accounting](../cost-accounting/README.md)
- [business-finance](../business-finance/README.md)
- [tax](../tax/README.md)
- [saas-economics](../saas-economics/README.md)

## Guidance for coding agents

Before implementing a change in this folder, read this guide and inspect its barrel, implementation, types, and focused tests. Reuse neighboring domain helpers where their semantics match. Preserve explicit units, currencies, timing, assumptions, and bounded-work behavior; do not silently infer missing business policy.

## Command-line interface

This folder is available through the QuantiFi CLI namespace `pricing`. The CLI calls the same public runtime API as TypeScript consumers; it does not maintain a second implementation of these calculations.

| Task | Command pattern | Example |
|---|---|---|
| Open this namespace's help | `quantifi pricing --help` | `quantifi pricing --help` |
| List available operations | `quantifi operations pricing --json` | `quantifi operations pricing --json` |
| Inspect one operation's signature | `quantifi describe pricing <operation> --json` | `quantifi describe pricing <operation> --json` |
| Run with named inputs | `quantifi pricing <operation> --params-json '<json-object>' --json` | `quantifi pricing <operation> --params-json '<json-object>' --json` |
| Run with positional inputs | `quantifi run pricing <operation> --args-json '<json-array>' --json` | `quantifi run pricing <operation> --args-json '<json-array>' --json` |

The `operations` command returns the exact runtime operation names. Use `describe` before invocation to confirm the parameter names and input shape; replace `<operation>`, `<json-object>`, and `<json-array>` with values from that output. For decimal-sensitive calculations, pass decimal strings. See the [CLI Guide](../../../CLI_README.md) for money/BigInt markers, output streams, exit codes, and more examples.
