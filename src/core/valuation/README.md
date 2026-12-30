# Valuation

> **Classification:** Applied financial domain  
> **Location:** `src/core/valuation/`

## Purpose and ownership

Enterprise and equity valuation arithmetic covering NOPAT, FCFF/FCFE, terminal values, discounted cash-flow models, dividend discount models, comparables, and enterprise-to-equity bridges.

This folder owns the calculation or infrastructure responsibility described above. Select it based on the question the application must answer—not merely because one of its formulas appears somewhere in a larger workflow.

## Industry and workflow fit

**Industries and teams:** Corporate development, investment banking, equity research, private equity, venture capital, and financial modelling.

**Best used when:** Choose this when the desired output is enterprise value, equity value, intrinsic per-share value, free cash flow, or a DCF/comparable-company sensitivity.

## Capabilities

- NOPAT using an explicit tax application; FCFF and FCFE construction.
- Gordon-growth and exit-multiple terminal values; FCFF/WACC and FCFE/cost-of-equity DCF.
- Multi-period dividend discount model and Gordon-growth sensitivity grids.
- Comparable-multiple implied enterprise value, EV-to-equity bridge, per-share value, EV/EBITDA, and EV/revenue.

## Typical implementation workflow

Select the valuation basis (FCFF or FCFE), build explicit forecast cash flows, choose a consistent per-period discount rate, specify terminal assumptions, and keep enterprise versus equity value distinct. For tax inputs pass an explicit `TaxApplication`.

## Public surface and source map

`Valuation` static façade and typed input/result contracts.

- **Domain barrel:** `src/core/valuation/index.ts` (where the folder has a public barrel).
- **Implementation:** inspect the adjacent `.ts` modules for the exact method signatures, input validation, formula conventions, and result types.
- **Package imports:** prefer named exports from `@thezelijah/quanti-fi` or a package subpath explicitly declared in `package.json` `exports`. Never deep-import an implementation file from a consumer application.


## Boundaries and non-goals

The module does not forecast operating assumptions, select comparable peers/multiples, source market data, determine discount rates, or guarantee an investment value. FCFF is discounted at WACC; FCFE is discounted at cost of equity.

## Related domains

- [corporate-finance](../corporate-finance/README.md)
- [tax](../tax/README.md)
- [time-value](../time-value/README.md)
- [investment](../investment/README.md)
- [startup-finance](../startup-finance/README.md)

## Guidance for coding agents

Before implementing a change in this folder, read this guide and inspect its barrel, implementation, types, and focused tests. Reuse neighboring domain helpers where their semantics match. Preserve explicit units, currencies, timing, assumptions, and bounded-work behavior; do not silently infer missing business policy.

## Command-line interface

This folder is available through the QuantiFi CLI namespace `valuation`. The CLI calls the same public runtime API as TypeScript consumers; it does not maintain a second implementation of these calculations.

| Task | Command pattern | Example |
|---|---|---|
| Open this namespace's help | `quantifi valuation --help` | `quantifi valuation --help` |
| List available operations | `quantifi operations valuation --json` | `quantifi operations valuation --json` |
| Inspect one operation's signature | `quantifi describe valuation <operation> --json` | `quantifi describe valuation <operation> --json` |
| Run with named inputs | `quantifi valuation <operation> --params-json '<json-object>' --json` | `quantifi valuation <operation> --params-json '<json-object>' --json` |
| Run with positional inputs | `quantifi run valuation <operation> --args-json '<json-array>' --json` | `quantifi run valuation <operation> --args-json '<json-array>' --json` |

The `operations` command returns the exact runtime operation names. Use `describe` before invocation to confirm the parameter names and input shape; replace `<operation>`, `<json-object>`, and `<json-array>` with values from that output. For decimal-sensitive calculations, pass decimal strings. See the [CLI Guide](../../../CLI_README.md) for money/BigInt markers, output streams, exit codes, and more examples.
