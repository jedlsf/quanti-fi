# Curves

> **Classification:** Shared quantitative foundation  
> **Location:** `src/core/curves/`

## Purpose and ownership

Immutable one-dimensional curves built from ordered knots, an interpolation method, and an explicit out-of-range/extrapolation policy.

This folder owns the calculation or infrastructure responsibility described above. Select it based on the question the application must answer—not merely because one of its formulas appears somewhere in a larger workflow.

## Industry and workflow fit

**Industries and teams:** Fixed income, market risk, engineering, scientific modelling, forecasting, and any system that queries values between known observations.

**Best used when:** Choose this when a domain needs repeatable lookup/interpolation across a one-dimensional set of known points.

## Capabilities

- Creates immutable curves from normalized knots.
- Supports explicit interpolation method selection and explicit extrapolation policy.
- Provides a reusable curve abstraction over the interpolation foundation.

## Typical implementation workflow

Supply unique/ordered knot coordinates and values, choose the interpolation method, and select what happens outside the observed range. Query only after the policy is explicit.

## Public surface and source map

`Curve` from `curves/index.ts`; interpolation and extrapolation types are re-exported from the interpolation contract.

- **Domain barrel:** `src/core/curves/index.ts` (where the folder has a public barrel).
- **Implementation:** inspect the adjacent `.ts` modules for the exact method signatures, input validation, formula conventions, and result types.
- **Package imports:** prefer named exports from `@thezelijah/quanti-fi` or a package subpath explicitly declared in `package.json` `exports`. Never deep-import an implementation file from a consumer application.


## Boundaries and non-goals

A generic curve is not a market curve calibration engine. The fixed-income module can consume discount curves but does not bootstrap market curves from instruments.

## Related domains

- [interpolation](../interpolation/README.md)
- [fixed-income](../fixed-income/README.md)
- [rates](../rates/README.md)
- [dates](../dates/README.md)

## Guidance for coding agents

Before implementing a change in this folder, read this guide and inspect its barrel, implementation, types, and focused tests. Reuse neighboring domain helpers where their semantics match. Preserve explicit units, currencies, timing, assumptions, and bounded-work behavior; do not silently infer missing business policy.
