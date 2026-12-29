# Risk Management

> **Classification:** Applied risk domain  
> **Location:** `src/core/risk-management/`

## Purpose and ownership

Loss quantiles and tail risk, drawdown, downside deviation, one-factor sensitivity, linear stress tests, scenario analysis, EWMA volatility, and VaR backtesting.

This folder owns the calculation or infrastructure responsibility described above. Select it based on the question the application must answer—not merely because one of its formulas appears somewhere in a larger workflow.

## Industry and workflow fit

**Industries and teams:** Banks, asset managers, insurers, treasury, enterprise risk, investment risk, and quantitative risk teams.

**Best used when:** Choose this when the question asks how much may be lost, how a portfolio/exposure responds to shocks, or how a risk forecast performs against observed outcomes.

## Capabilities

- Historical, normal-parametric, and simulation VaR; empirical expected shortfall.
- Maximum drawdown, downside deviation, and EWMA volatility.
- One-factor sensitivity, linear factor stress tests, and named scenario analysis.
- VaR backtesting with strict exceedances and Kupiec unconditional-coverage likelihood-ratio test.

## Typical implementation workflow

Define the loss/P&L convention, horizon, confidence level, observation ordering, factor exposures, shocks, and scenario assumptions. Distinguish a loss distribution from a return distribution and examine backtest diagnostics.

## Public surface and source map

`RiskManagement` static façade and typed risk inputs/results.

- **Domain barrel:** `src/core/risk-management/index.ts` (where the folder has a public barrel).
- **Implementation:** inspect the adjacent `.ts` modules for the exact method signatures, input validation, formula conventions, and result types.
- **Package imports:** prefer named exports from `@thezelijah/quanti-fi` or a package subpath explicitly declared in `package.json` `exports`. Never deep-import an implementation file from a consumer application.


## Boundaries and non-goals

Risk metrics are model-dependent and not guarantees or regulatory capital determinations. Linear stress functions are first-order approximations; do not imply nonlinear repricing for large shocks. Use `derivatives` for contract repricing and `portfolio-management` for allocation/risk contribution.

## Related domains

- [portfolio-management](../portfolio-management/README.md)
- [investment](../investment/README.md)
- [quantitative-analysis](../quantitative-analysis/README.md)
- [derivatives](../derivatives/README.md)
- [fixed-income](../fixed-income/README.md)

## Guidance for coding agents

Before implementing a change in this folder, read this guide and inspect its barrel, implementation, types, and focused tests. Reuse neighboring domain helpers where their semantics match. Preserve explicit units, currencies, timing, assumptions, and bounded-work behavior; do not silently infer missing business policy.
