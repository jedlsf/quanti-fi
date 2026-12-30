# Rates

> **Classification:** Shared financial foundation  
> **Location:** `src/core/rates/`

## Purpose and ownership

Generic unit rates, average rates of change, and compounding-frequency conversions between nominal, effective annual, periodic, and continuous rates.

This folder owns the calculation or infrastructure responsibility described above. Select it based on the question the application must answer—not merely because one of its formulas appears somewhere in a larger workflow.

## Industry and workflow fit

**Industries and teams:** Banking, lending, treasury, investment, fixed income, pricing, and general time-based financial models.

**Best used when:** Choose this when the question is about rate basis or converting a rate to a compatible compounding period before a domain calculation.

## Capabilities

- Unit rate and average rate of change calculations.
- Nominal annual to effective annual and the reverse.
- Effective annual to periodic, periodic to effective annual, and continuous/effective annual conversions.

## Typical implementation workflow

Record whether a rate is nominal, effective, periodic, or continuous; supply the compounding/period frequency; express rates as decimal fractions; and align them with the cash-flow period.

## Public surface and source map

Rate conversion and general rate functions from `rates/index.ts`.

- **Domain barrel:** `src/core/rates/index.ts` (where the folder has a public barrel).
- **Implementation:** inspect the adjacent `.ts` modules for the exact method signatures, input validation, formula conventions, and result types.
- **Package imports:** prefer named exports from `@thezelijah/quanti-fi` or a package subpath explicitly declared in `package.json` `exports`. Never deep-import an implementation file from a consumer application.


## Boundaries and non-goals

Rate conversion does not determine contractual APR/EIR rules or a loan's legally required disclosure. Use `loans-credit` for its explicit supported lending workflows and `fixed-income` for bond yield/curve calculations.

## Related domains

- [basic-finance](../basic-finance/README.md)
- [time-value](../time-value/README.md)
- [loans-credit](../loans-credit/README.md)
- [fixed-income](../fixed-income/README.md)

## Guidance for coding agents

Before implementing a change in this folder, read this guide and inspect its barrel, implementation, types, and focused tests. Reuse neighboring domain helpers where their semantics match. Preserve explicit units, currencies, timing, assumptions, and bounded-work behavior; do not silently infer missing business policy.

## Command-line interface

This folder is available through the QuantiFi CLI namespace `rates`. The CLI calls the same public runtime API as TypeScript consumers; it does not maintain a second implementation of these calculations.

| Task | Command pattern | Example |
|---|---|---|
| Open this namespace's help | `quantifi rates --help` | `quantifi rates --help` |
| List available operations | `quantifi operations rates --json` | `quantifi operations rates --json` |
| Inspect one operation's signature | `quantifi describe rates <operation> --json` | `quantifi describe rates <operation> --json` |
| Run with named inputs | `quantifi rates <operation> --params-json '<json-object>' --json` | `quantifi rates <operation> --params-json '<json-object>' --json` |
| Run with positional inputs | `quantifi run rates <operation> --args-json '<json-array>' --json` | `quantifi run rates <operation> --args-json '<json-array>' --json` |

The `operations` command returns the exact runtime operation names. Use `describe` before invocation to confirm the parameter names and input shape; replace `<operation>`, `<json-object>`, and `<json-array>` with values from that output. For decimal-sensitive calculations, pass decimal strings. See the [CLI Guide](../../../CLI_README.md) for money/BigInt markers, output streams, exit codes, and more examples.
