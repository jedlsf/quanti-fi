# Trigonometry

> **Classification:** Mathematical foundation  
> **Location:** `src/core/trigonometry/`

## Purpose and ownership

Real trigonometric functions, angle conversions, inverse trigonometric functions, and triangle relations.

This folder owns the calculation or infrastructure responsibility described above. Select it based on the question the application must answer—not merely because one of its formulas appears somewhere in a larger workflow.

## Industry and workflow fit

**Industries and teams:** Engineering, robotics, physics, surveying, geometry, signal processing, and education.

**Best used when:** Choose this when a calculation requires trigonometric functions or triangle side/angle relationships.

## Capabilities

- Degrees/radians conversion and sine, cosine, tangent.
- Inverse sine, cosine, tangent, and quadrant-aware `atan2`.
- Law of cosines for sides and angles; triangle area from two sides and included angle.

## Typical implementation workflow

Choose radians or degrees explicitly, convert before calling radian-based functions, validate the domain, and handle near-singular tangent values with care.

## Public surface and source map

Named trigonometric functions exported by `trigonometry/index.ts`.

- **Domain barrel:** `src/core/trigonometry/index.ts` (where the folder has a public barrel).
- **Implementation:** inspect the adjacent `.ts` modules for the exact method signatures, input validation, formula conventions, and result types.
- **Package imports:** prefer named exports from `@thezelijah/quanti-fi` or a package subpath explicitly declared in `package.json` `exports`. Never deep-import an implementation file from a consumer application.


## Boundaries and non-goals

These are scalar real-valued functions, not a symbolic signal-processing or complex-analysis package. Use `geometry` for geometric area/distance and `units` to preserve angle/physical dimensions in a larger model.

## Related domains

- [geometry](../geometry/README.md)
- [arithmetic](../arithmetic/README.md)
- [units](../units/README.md)

## Guidance for coding agents

Before implementing a change in this folder, read this guide and inspect its barrel, implementation, types, and focused tests. Reuse neighboring domain helpers where their semantics match. Preserve explicit units, currencies, timing, assumptions, and bounded-work behavior; do not silently infer missing business policy.
