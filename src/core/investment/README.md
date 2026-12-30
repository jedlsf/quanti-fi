# Investment

> **Classification:** Applied investment domain  
> **Location:** `src/core/investment/`

## Purpose and ownership

Investment and portfolio performance metrics: holding-period and total return, ROI, ROIC/ROE/ROA, time- and money-weighted return, risk-adjusted ratios, alpha, and DuPont decomposition.

This folder owns the calculation or infrastructure responsibility described above. Select it based on the question the application must answer—not merely because one of its formulas appears somewhere in a larger workflow.

## Industry and workflow fit

**Industries and teams:** Asset management, wealth management, investment research, corporate finance, and performance reporting.

**Best used when:** Choose this when measuring the performance or efficiency of an investment, portfolio, or invested-capital base over explicit periods.

## Capabilities

- Holding-period return, total return/ROI, ROIC, ROE, and ROA.
- Geometrically linked time-weighted return and dated money-weighted return/XIRR candidate analysis.
- Sharpe, Treynor, information, Jensen alpha, and Sortino ratios.
- Three-factor DuPont ROE decomposition and CAGR-related return analysis.

## Typical implementation workflow

Choose the measurement basis (investor cash flows or portfolio sub-period returns), supply chronological observations, align the benchmark/risk-free rate to the same periodicity, and handle multiple IRR candidates explicitly.

## Public surface and source map

`Investment` static façade and typed return inputs/results.

- **Domain barrel:** `src/core/investment/index.ts` (where the folder has a public barrel).
- **Implementation:** inspect the adjacent `.ts` modules for the exact method signatures, input validation, formula conventions, and result types.
- **Package imports:** prefer named exports from `@thezelijah/quanti-fi` or a package subpath explicitly declared in `package.json` `exports`. Never deep-import an implementation file from a consumer application.


## Boundaries and non-goals

Performance metrics do not guarantee future outcomes and do not source or validate investment data. Use `portfolio-management` for portfolio weights/optimization and `risk-management` for loss quantiles and stress analysis.

## Related domains

- [portfolio-management](../portfolio-management/README.md)
- [equity-markets](../equity-markets/README.md)
- [risk-management](../risk-management/README.md)
- [time-value](../time-value/README.md)

## Guidance for coding agents

Before implementing a change in this folder, read this guide and inspect its barrel, implementation, types, and focused tests. Reuse neighboring domain helpers where their semantics match. Preserve explicit units, currencies, timing, assumptions, and bounded-work behavior; do not silently infer missing business policy.

## Command-line interface

This folder is available through the QuantiFi CLI namespace `investment`. The CLI calls the same public runtime API as TypeScript consumers; it does not maintain a second implementation of these calculations.

| Task | Command pattern | Example |
|---|---|---|
| Open this namespace's help | `quantifi investment --help` | `quantifi investment --help` |
| List available operations | `quantifi operations investment --json` | `quantifi operations investment --json` |
| Inspect one operation's signature | `quantifi describe investment <operation> --json` | `quantifi describe investment <operation> --json` |
| Run with named inputs | `quantifi investment <operation> --params-json '<json-object>' --json` | `quantifi investment <operation> --params-json '<json-object>' --json` |
| Run with positional inputs | `quantifi run investment <operation> --args-json '<json-array>' --json` | `quantifi run investment <operation> --args-json '<json-array>' --json` |

The `operations` command returns the exact runtime operation names. Use `describe` before invocation to confirm the parameter names and input shape; replace `<operation>`, `<json-object>`, and `<json-array>` with values from that output. For decimal-sensitive calculations, pass decimal strings. See the [CLI Guide](../../../CLI_README.md) for money/BigInt markers, output streams, exit codes, and more examples.
