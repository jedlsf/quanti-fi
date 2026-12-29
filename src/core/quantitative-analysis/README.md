# Quantitative Analysis

> **Classification:** Applied quantitative domain  
> **Location:** `src/core/quantitative-analysis/`

## Purpose and ownership

Higher-level statistical and numerical analysis combining distributions, deterministic random sequences, Monte Carlo estimation, geometric Brownian motion, regression, integration, optimization, rolling statistics, and autocorrelation.

This folder owns the calculation or infrastructure responsibility described above. Select it based on the question the application must answer—not merely because one of its formulas appears somewhere in a larger workflow.

## Industry and workflow fit

**Industries and teams:** Quantitative research, finance, risk teams, analytics, engineering, and scientific modelling.

**Best used when:** Choose this when the workflow is an analytical model or research calculation that combines statistical data, simulation, regression, or numerical methods.

## Capabilities

- Distribution and quantile calculations plus deterministic seeded uniform/normal random sequences.
- Monte Carlo estimate with a normal-approximation confidence interval and GBM simulation.
- Ordinary least squares using column-pivoted modified Gram-Schmidt QR.
- Trapezoidal integration, bounded scalar minimization, rolling statistics, and autocorrelation.

## Typical implementation workflow

Define the statistical model, units, time step, seed, sample size, confidence/approximation assumptions, and input alignment. Prefer deterministic seeds for reproducible tests and review solver/simulation limits.

## Public surface and source map

`QuantitativeAnalysis` static façade and typed quant-analysis contracts.

- **Domain barrel:** `src/core/quantitative-analysis/index.ts` (where the folder has a public barrel).
- **Implementation:** inspect the adjacent `.ts` modules for the exact method signatures, input validation, formula conventions, and result types.
- **Package imports:** prefer named exports from `@thezelijah/quanti-fi` or a package subpath explicitly declared in `package.json` `exports`. Never deep-import an implementation file from a consumer application.


## Boundaries and non-goals

It does not source data, infer that a model is statistically valid, or replace specialized financial semantics. Use `portfolio-management` for portfolio allocation and `risk-management` for named financial risk outputs.

## Related domains

- [statistics](../statistics/README.md)
- [probability](../probability/README.md)
- [linear-algebra](../linear-algebra/README.md)
- [optimization](../optimization/README.md)
- [risk-management](../risk-management/README.md)

## Guidance for coding agents

Before implementing a change in this folder, read this guide and inspect its barrel, implementation, types, and focused tests. Reuse neighboring domain helpers where their semantics match. Preserve explicit units, currencies, timing, assumptions, and bounded-work behavior; do not silently infer missing business policy.
