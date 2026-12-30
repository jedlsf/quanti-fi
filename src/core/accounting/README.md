# Accounting

> **Classification:** Applied financial domain  
> **Location:** `src/core/accounting/`

## Purpose and ownership

Accounting arithmetic for depreciation and amortization, accruals and deferrals, working capital, liquidity ratios, simplified financial statements, cash-flow statements, EPS, amortized-cost roll-forwards, inventory measurement, impairment, and deferred-tax balances.

This folder owns the calculation or infrastructure responsibility described above. Select it based on the question the application must answer—not merely because one of its formulas appears somewhere in a larger workflow.

## Industry and workflow fit

**Industries and teams:** All industries with financial reporting needs; finance teams, controllers, bookkeepers, accountants, auditors, and financial-system developers.

**Best used when:** Choose this when the question is about accounting measurements or statement arithmetic using classifications and inputs already determined by the caller.

## Capabilities

- Straight-line, declining-balance, double-declining, sum-of-years-digits, and units-of-production depreciation; finite-life intangible amortization.
- Expense and revenue accruals; prepaid expense and deferred revenue recognition arithmetic.
- Net and operating working capital, current and quick ratios, and simplified income, balance-sheet, and cash-flow statements.
- Basic EPS, amortized-cost roll-forward, lower of cost and net realizable value, impairment assessment and reversal, and temporary-difference deferred-tax balances.

## Typical implementation workflow

Start with the accounting output required (for example, one depreciation period, an accrual, a statement, or a measurement). Supply caller-classified amounts, matching currencies, useful lives, period indices, and assumptions. Use the typed input/result contracts from this folder and preserve the returned monetary totals and diagnostics.

## Public surface and source map

`Accounting` static façade; typed contracts exported from `types.ts`.

- **Domain barrel:** `src/core/accounting/index.ts` (where the folder has a public barrel).
- **Implementation:** inspect the adjacent `.ts` modules for the exact method signatures, input validation, formula conventions, and result types.
- **Package imports:** prefer named exports from `@thezelijah/quanti-fi` or a package subpath explicitly declared in `package.json` `exports`. Never deep-import an implementation file from a consumer application.


## Boundaries and non-goals

This module does not choose recognition or measurement policy, classify accounts, determine useful lives, assess legal compliance, or certify IFRS, PFRS, or US GAAP reporting. It computes from supplied assumptions. Tax recognition and offsetting are not inferred.

## Related domains

- [cost-accounting](../cost-accounting/README.md)
- [business-finance](../business-finance/README.md)
- [tax](../tax/README.md)
- [cash-flow](../cash-flow/README.md)
- [fixed-income](../fixed-income/README.md)

## Guidance for coding agents

Before implementing a change in this folder, read this guide and inspect its barrel, implementation, types, and focused tests. Reuse neighboring domain helpers where their semantics match. Preserve explicit units, currencies, timing, assumptions, and bounded-work behavior; do not silently infer missing business policy.

## Command-line interface

This folder is available through the QuantiFi CLI namespace `accounting`. The CLI calls the same public runtime API as TypeScript consumers; it does not maintain a second implementation of these calculations.

| Task | Command pattern | Example |
|---|---|---|
| Open this namespace's help | `quantifi accounting --help` | `quantifi accounting --help` |
| List available operations | `quantifi operations accounting --json` | `quantifi operations accounting --json` |
| Inspect one operation's signature | `quantifi describe accounting <operation> --json` | `quantifi describe accounting <operation> --json` |
| Run with named inputs | `quantifi accounting <operation> --params-json '<json-object>' --json` | `quantifi accounting <operation> --params-json '<json-object>' --json` |
| Run with positional inputs | `quantifi run accounting <operation> --args-json '<json-array>' --json` | `quantifi run accounting <operation> --args-json '<json-array>' --json` |

The `operations` command returns the exact runtime operation names. Use `describe` before invocation to confirm the parameter names and input shape; replace `<operation>`, `<json-object>`, and `<json-array>` with values from that output. For decimal-sensitive calculations, pass decimal strings. See the [CLI Guide](../../../CLI_README.md) for money/BigInt markers, output streams, exit codes, and more examples.
