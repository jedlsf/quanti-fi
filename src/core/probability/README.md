# Probability

> **Classification:** Mathematical foundation  
> **Location:** `src/core/probability/`

## Purpose and ownership

Probability mass, probability density, and cumulative distribution functions for supported discrete and continuous distributions.

This folder owns the calculation or infrastructure responsibility described above. Select it based on the question the application must answer—not merely because one of its formulas appears somewhere in a larger workflow.

## Industry and workflow fit

**Industries and teams:** Actuarial science, risk modelling, statistics, quantitative finance, reliability, and scientific analysis.

**Best used when:** Choose this when a model requires the probability or density under a supported distribution, or a quantile/CDF calculation.

## Capabilities

- Bernoulli, binomial, and Poisson discrete probabilities and CDFs.
- Normal density, approximate normal CDF, and normal quantile.
- Lognormal, uniform, and exponential density/CDF helpers.

## Typical implementation workflow

Choose a distribution that matches the assumed process, validate parameter meanings and support, and understand documented approximation behavior (notably for the normal CDF).

## Public surface and source map

Distribution functions from `probability/index.ts`.

- **Domain barrel:** `src/core/probability/index.ts` (where the folder has a public barrel).
- **Implementation:** inspect the adjacent `.ts` modules for the exact method signatures, input validation, formula conventions, and result types.
- **Package imports:** prefer named exports from `@thezelijah/quanti-fi` or a package subpath explicitly declared in `package.json` `exports`. Never deep-import an implementation file from a consumer application.


## Boundaries and non-goals

A distribution helper does not establish that real-world data follow that distribution. Use `statistics` to summarize observations and `quantitative-analysis` for seeded simulation and model workflows.

## Related domains

- [statistics](../statistics/README.md)
- [quantitative-analysis](../quantitative-analysis/README.md)
- [risk-management](../risk-management/README.md)
- [derivatives](../derivatives/README.md)

## Guidance for coding agents

Before implementing a change in this folder, read this guide and inspect its barrel, implementation, types, and focused tests. Reuse neighboring domain helpers where their semantics match. Preserve explicit units, currencies, timing, assumptions, and bounded-work behavior; do not silently infer missing business policy.
