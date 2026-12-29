# Portfolio Management

> **Classification:** Applied investment domain  
> **Location:** `src/core/portfolio-management/`

## Purpose and ownership

Portfolio return series, expected return, variance/volatility, covariance/correlation, tracking error, beta, risk contributions, diversification, mean-variance optimization/frontier, and Brinson-Fachler attribution.

This folder owns the calculation or infrastructure responsibility described above. Select it based on the question the application must answer—not merely because one of its formulas appears somewhere in a larger workflow.

## Industry and workflow fit

**Industries and teams:** Asset managers, wealth managers, pension funds, investment research, and portfolio analytics.

**Best used when:** Choose this when the unit of analysis is a multi-asset portfolio and the task concerns weighting, allocation, portfolio risk, attribution, or benchmark-relative analysis.

## Capabilities

- Weighted portfolio returns, expected return, covariance/correlation matrices, variance, and volatility.
- Tracking error, portfolio beta, marginal/component risk contributions, and diversification ratio.
- Fully invested box-constrained minimum-variance allocation and mean-variance frontier sampling.
- Single-period Brinson-Fachler allocation, selection, and interaction effects.

## Typical implementation workflow

Align asset return observations by period, define current or candidate weights and bounds, validate covariance assumptions, then select a measurement, optimization, or attribution method. Review constraints and optimizer convergence.

## Public surface and source map

`PortfolioManagement` static façade and typed portfolio input/result contracts.

- **Domain barrel:** `src/core/portfolio-management/index.ts` (where the folder has a public barrel).
- **Implementation:** inspect the adjacent `.ts` modules for the exact method signatures, input validation, formula conventions, and result types.
- **Package imports:** prefer named exports from `@thezelijah/quanti-fi` or a package subpath explicitly declared in `package.json` `exports`. Never deep-import an implementation file from a consumer application.


## Boundaries and non-goals

This module does not choose securities, fetch prices, define investment mandates, or provide a guarantee of an efficient global portfolio. Use `equity-markets` for individual security metrics, `investment` for performance ratios, and `risk-management` for VaR/stress workflows.

## Related domains

- [investment](../investment/README.md)
- [equity-markets](../equity-markets/README.md)
- [risk-management](../risk-management/README.md)
- [linear-algebra](../linear-algebra/README.md)
- [quantitative-analysis](../quantitative-analysis/README.md)

## Guidance for coding agents

Before implementing a change in this folder, read this guide and inspect its barrel, implementation, types, and focused tests. Reuse neighboring domain helpers where their semantics match. Preserve explicit units, currencies, timing, assumptions, and bounded-work behavior; do not silently infer missing business policy.
