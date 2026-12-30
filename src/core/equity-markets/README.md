# Equity Markets

> **Classification:** Applied investment domain  
> **Location:** `src/core/equity-markets/`

## Purpose and ownership

Equity security metrics including price and log returns, distributions per share, EPS, valuation multiples, dividend yield, historical volatility, and beta.

This folder owns the calculation or infrastructure responsibility described above. Select it based on the question the application must answer—not merely because one of its formulas appears somewhere in a larger workflow.

## Industry and workflow fit

**Industries and teams:** Public equities, equity research, investment management, brokerage analytics, and corporate investor relations.

**Best used when:** Choose this when the unit of analysis is a share/security or listed equity and the task concerns its price, return, yield, volatility, beta, or market multiple.

## Capabilities

- Simple price returns and continuously compounded log returns.
- Dividend per share, basic/diluted EPS, P/E, dividend yield, price-to-book, and price-to-sales.
- Historical sample volatility, annualized volatility, and historical beta against an aligned benchmark.

## Typical implementation workflow

Provide aligned and ordered price, return, dividend, share-count, benchmark, and market-cap data. Identify trailing/forward or basic/diluted basis and annualization frequency explicitly.

## Public surface and source map

`EquityMarkets` static façade and typed equity-market inputs/results.

- **Domain barrel:** `src/core/equity-markets/index.ts` (where the folder has a public barrel).
- **Implementation:** inspect the adjacent `.ts` modules for the exact method signatures, input validation, formula conventions, and result types.
- **Package imports:** prefer named exports from `@thezelijah/quanti-fi` or a package subpath explicitly declared in `package.json` `exports`. Never deep-import an implementation file from a consumer application.


## Boundaries and non-goals

The module calculates from supplied observations; it does not retrieve quotes, corporate actions, dividends, analyst estimates, or peer data. Use `investment` for portfolio/investment performance and `valuation` for intrinsic value models.

## Related domains

- [investment](../investment/README.md)
- [valuation](../valuation/README.md)
- [portfolio-management](../portfolio-management/README.md)
- [risk-management](../risk-management/README.md)

## Guidance for coding agents

Before implementing a change in this folder, read this guide and inspect its barrel, implementation, types, and focused tests. Reuse neighboring domain helpers where their semantics match. Preserve explicit units, currencies, timing, assumptions, and bounded-work behavior; do not silently infer missing business policy.

## Command-line interface

This folder is available through the QuantiFi CLI namespace `equity-markets`. The CLI calls the same public runtime API as TypeScript consumers; it does not maintain a second implementation of these calculations.

| Task | Command pattern | Example |
|---|---|---|
| Open this namespace's help | `quantifi equity-markets --help` | `quantifi equity-markets --help` |
| List available operations | `quantifi operations equity-markets --json` | `quantifi operations equity-markets --json` |
| Inspect one operation's signature | `quantifi describe equity-markets <operation> --json` | `quantifi describe equity-markets <operation> --json` |
| Run with named inputs | `quantifi equity-markets <operation> --params-json '<json-object>' --json` | `quantifi equity-markets <operation> --params-json '<json-object>' --json` |
| Run with positional inputs | `quantifi run equity-markets <operation> --args-json '<json-array>' --json` | `quantifi run equity-markets <operation> --args-json '<json-array>' --json` |

The `operations` command returns the exact runtime operation names. Use `describe` before invocation to confirm the parameter names and input shape; replace `<operation>`, `<json-object>`, and `<json-array>` with values from that output. For decimal-sensitive calculations, pass decimal strings. See the [CLI Guide](../../../CLI_README.md) for money/BigInt markers, output streams, exit codes, and more examples.
