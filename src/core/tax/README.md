# Tax

> **Classification:** Cross-cutting financial domain  
> **Location:** `src/core/tax/`

## Purpose and ownership

Explicit percentage or progressive tax calculations selected through caller-owned tax contexts, profiles, rules, versions, and applications.

This folder owns the calculation or infrastructure responsibility described above. Select it based on the question the application must answer—not merely because one of its formulas appears somewhere in a larger workflow.

## Industry and workflow fit

**Industries and teams:** Tax-enabled invoicing and commerce, accounting systems, financial planning, payroll-adjacent calculations, and jurisdiction-aware fintech.

**Best used when:** Choose this when a financial workflow needs to calculate tax from a rule that the caller has explicitly selected and configured.

## Capabilities

- Percentage and progressive bracket calculations against an explicit taxable base.
- Tax rules, profiles, contexts, effective dates/versions, source metadata, and explicit override/application selection.
- Returns amount and rate/result metadata for the selected rule.

## Typical implementation workflow

Obtain the correct jurisdictional rule and taxable base from an authoritative business/legal process. Build or resolve an explicit tax context, select the applicable rule/version, pass it through a `TaxApplication`, and retain the rule metadata with the result.

## Public surface and source map

`Tax`, `TaxProfile`, `TaxContext`, and exported tax input/result/rule types.

- **Domain barrel:** `src/core/tax/index.ts` (where the folder has a public barrel).
- **Implementation:** inspect the adjacent `.ts` modules for the exact method signatures, input validation, formula conventions, and result types.
- **Package imports:** prefer named exports from `@thezelijah/quanti-fi` or a package subpath explicitly declared in `package.json` `exports`. Never deep-import an implementation file from a consumer application.


## Boundaries and non-goals

No jurisdiction, date, rate, taxable base, exemption, deduction, filing status, taxability, recognition, or offsetting is inferred. Numeric output is not legal or tax advice and does not certify compliance. Never hard-code a rate based on assumed locale.

## Related domains

- [pricing](../pricing/README.md)
- [accounting](../accounting/README.md)
- [business-finance](../business-finance/README.md)
- [valuation](../valuation/README.md)

## Guidance for coding agents

Before implementing a change in this folder, read this guide and inspect its barrel, implementation, types, and focused tests. Reuse neighboring domain helpers where their semantics match. Preserve explicit units, currencies, timing, assumptions, and bounded-work behavior; do not silently infer missing business policy.

## Command-line interface

This folder is available through the QuantiFi CLI namespace `tax`. The CLI calls the same public runtime API as TypeScript consumers; it does not maintain a second implementation of these calculations.

| Task | Command pattern | Example |
|---|---|---|
| Open this namespace's help | `quantifi tax --help` | `quantifi tax --help` |
| List available operations | `quantifi operations tax --json` | `quantifi operations tax --json` |
| Inspect one operation's signature | `quantifi describe tax <operation> --json` | `quantifi describe tax <operation> --json` |
| Run with named inputs | `quantifi tax <operation> --params-json '<json-object>' --json` | `quantifi tax <operation> --params-json '<json-object>' --json` |
| Run with positional inputs | `quantifi run tax <operation> --args-json '<json-array>' --json` | `quantifi run tax <operation> --args-json '<json-array>' --json` |

The `operations` command returns the exact runtime operation names. Use `describe` before invocation to confirm the parameter names and input shape; replace `<operation>`, `<json-object>`, and `<json-array>` with values from that output. For decimal-sensitive calculations, pass decimal strings. See the [CLI Guide](../../../CLI_README.md) for money/BigInt markers, output streams, exit codes, and more examples.
