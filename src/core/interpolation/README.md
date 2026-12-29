# Interpolation

> **Classification:** Mathematical foundation  
> **Location:** `src/core/interpolation/`

## Purpose and ownership

Interpolation over ordered numeric knots using linear interpolation or log-linear interpolation, with an explicit policy for values outside the observed range.

This folder owns the calculation or infrastructure responsibility described above. Select it based on the question the application must answer—not merely because one of its formulas appears somewhere in a larger workflow.

## Industry and workflow fit

**Industries and teams:** Fixed income, market data, actuarial models, engineering, scientific data, and time-series estimation.

**Best used when:** Choose this when a value between known ordered observations must be estimated under a defined interpolation rule.

## Capabilities

- Normalizes and validates interpolation points.
- Linear interpolation in x/y space and log-linear interpolation in log(y) space.
- Explicit extrapolation policies instead of hidden out-of-range behavior.

## Typical implementation workflow

Provide at least the required ordered knots, choose linear or log-linear interpolation, verify positivity for log-linear values, and decide whether out-of-range requests should reject or follow an explicit policy.

## Public surface and source map

`linearInterpolate`, `logLinearInterpolate`, and interpolation point/policy types.

- **Domain barrel:** `src/core/interpolation/index.ts` (where the folder has a public barrel).
- **Implementation:** inspect the adjacent `.ts` modules for the exact method signatures, input validation, formula conventions, and result types.
- **Package imports:** prefer named exports from `@thezelijah/quanti-fi` or a package subpath explicitly declared in `package.json` `exports`. Never deep-import an implementation file from a consumer application.


## Boundaries and non-goals

Interpolation is not forecasting, regression, curve calibration, or a probability distribution. Use `statistics` or `quantitative-analysis` for statistical modelling and `curves` for an immutable reusable curve object.

## Related domains

- [curves](../curves/README.md)
- [statistics](../statistics/README.md)
- [quantitative-analysis](../quantitative-analysis/README.md)
- [fixed-income](../fixed-income/README.md)

## Guidance for coding agents

Before implementing a change in this folder, read this guide and inspect its barrel, implementation, types, and focused tests. Reuse neighboring domain helpers where their semantics match. Preserve explicit units, currencies, timing, assumptions, and bounded-work behavior; do not silently infer missing business policy.
