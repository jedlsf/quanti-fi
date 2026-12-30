# Loans and Credit

> **Classification:** Applied financial domain  
> **Location:** `src/core/loans-credit/`

## Purpose and ownership

Loan payment, amortization, balance, payoff, effective/nominal rate, accrued interest, APR/EIR, collateral leverage, debt-service coverage, and simplified expected-credit-loss calculations.

This folder owns the calculation or infrastructure responsibility described above. Select it based on the question the application must answer—not merely because one of its formulas appears somewhere in a larger workflow.

## Industry and workflow fit

**Industries and teams:** Banks, lenders, fintech, consumer and commercial credit, loan servicing, and credit-risk modelling.

**Best used when:** Choose this when the primary object is a loan, repayment schedule, borrower obligation, lending disclosure rate, or credit exposure.

## Capabilities

- Payment and amortization schedules, total interest, remaining balance, balloon payment, and payoff amount.
- Effective/nominal rate conversions and dated accrued interest under explicit day-count conventions.
- A limited US closed-end Reg Z APR calculation and a Philippine BSP bank EIR workflow from dated cash flows/net proceeds.
- Loan-to-value, debt-service coverage ratio, and simplified PD × LGD × EAD expected-loss estimate.

## Typical implementation workflow

Define principal/net proceeds, payment amount/frequency, rate basis, payment dates, day-count, fees, settlement, and contractual conventions. Review the implementation's supported APR/EIR scope before using a result for disclosure.

## Public surface and source map

`LoansAndCredit` static façade, amortization helpers, and typed contracts.

- **Domain barrel:** `src/core/loans-credit/index.ts` (where the folder has a public barrel).
- **Implementation:** inspect the adjacent `.ts` modules for the exact method signatures, input validation, formula conventions, and result types.
- **Package imports:** prefer named exports from `@thezelijah/quanti-fi` or a package subpath explicitly declared in `package.json` `exports`. Never deep-import an implementation file from a consumer application.


## Boundaries and non-goals

The APR implementation is limited to the documented equally spaced US closed-end periodic case; Philippine BSP EIR uses actual dated loan cash flows and is not a universal statutory APR. Simplified expected credit loss is not a complete IFRS 9 model. Do not infer legal compliance from a numeric result.

## Related domains

- [time-value](../time-value/README.md)
- [dates](../dates/README.md)
- [rates](../rates/README.md)
- [risk-management](../risk-management/README.md)
- [cash-flow](../cash-flow/README.md)

## Guidance for coding agents

Before implementing a change in this folder, read this guide and inspect its barrel, implementation, types, and focused tests. Reuse neighboring domain helpers where their semantics match. Preserve explicit units, currencies, timing, assumptions, and bounded-work behavior; do not silently infer missing business policy.

## Command-line interface

This folder is available through the QuantiFi CLI namespace `loans-and-credit`. The CLI calls the same public runtime API as TypeScript consumers; it does not maintain a second implementation of these calculations.

| Task | Command pattern | Example |
|---|---|---|
| Open this namespace's help | `quantifi loans-and-credit --help` | `quantifi loans-and-credit --help` |
| List available operations | `quantifi operations loans-and-credit --json` | `quantifi operations loans-and-credit --json` |
| Inspect one operation's signature | `quantifi describe loans-and-credit <operation> --json` | `quantifi describe loans-and-credit <operation> --json` |
| Run with named inputs | `quantifi loans-and-credit <operation> --params-json '<json-object>' --json` | `quantifi loans-and-credit <operation> --params-json '<json-object>' --json` |
| Run with positional inputs | `quantifi run loans-and-credit <operation> --args-json '<json-array>' --json` | `quantifi run loans-and-credit <operation> --args-json '<json-array>' --json` |

The `operations` command returns the exact runtime operation names. Use `describe` before invocation to confirm the parameter names and input shape; replace `<operation>`, `<json-object>`, and `<json-array>` with values from that output. For decimal-sensitive calculations, pass decimal strings. See the [CLI Guide](../../../CLI_README.md) for money/BigInt markers, output streams, exit codes, and more examples.
