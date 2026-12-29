# Statistics

> **Classification:** Mathematical foundation  
> **Location:** `src/core/statistics/`

## Purpose and ownership

Descriptive statistics and association measures for numerical samples and paired observations.

This folder owns the calculation or infrastructure responsibility described above. Select it based on the question the application must answer—not merely because one of its formulas appears somewhere in a larger workflow.

## Industry and workflow fit

**Industries and teams:** Analytics, business intelligence, experimentation, quantitative finance, actuarial analysis, and scientific research.

**Best used when:** Choose this when summarizing observed data or measuring the relationship, dispersion, or shape of numeric samples.

## Capabilities

- Sum, minimum, maximum, range, mean, median, quantile, and geometric/harmonic means.
- Population/sample variance and standard deviation, mean absolute deviation, skewness, and excess kurtosis.
- Covariance, Pearson correlation, and z-score calculations.

## Typical implementation workflow

Validate sample size, decide sample versus population convention, align paired observations, and handle zero variance or invalid values explicitly. Keep data frequency and units clear.

## Public surface and source map

Statistical functions exported by `statistics/index.ts`.

- **Domain barrel:** `src/core/statistics/index.ts` (where the folder has a public barrel).
- **Implementation:** inspect the adjacent `.ts` modules for the exact method signatures, input validation, formula conventions, and result types.
- **Package imports:** prefer named exports from `@thezelijah/quanti-fi` or a package subpath explicitly declared in `package.json` `exports`. Never deep-import an implementation file from a consumer application.


## Boundaries and non-goals

Descriptive statistics do not infer causality or predict future observations. Use `quantitative-analysis` for regression, seeded simulation, and rolling series; use `probability` for theoretical distributions.

## Related domains

- [probability](../probability/README.md)
- [quantitative-analysis](../quantitative-analysis/README.md)
- [investment](../investment/README.md)
- [portfolio-management](../portfolio-management/README.md)

## Guidance for coding agents

Before implementing a change in this folder, read this guide and inspect its barrel, implementation, types, and focused tests. Reuse neighboring domain helpers where their semantics match. Preserve explicit units, currencies, timing, assumptions, and bounded-work behavior; do not silently infer missing business policy.
