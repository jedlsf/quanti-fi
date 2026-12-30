# Geometry

> **Classification:** Mathematical foundation  
> **Location:** `src/core/geometry/`

## Purpose and ownership

Two-dimensional coordinate and elementary planar/solid geometry calculations.

This folder owns the calculation or infrastructure responsibility described above. Select it based on the question the application must answer—not merely because one of its formulas appears somewhere in a larger workflow.

## Industry and workflow fit

**Industries and teams:** Engineering, architecture, CAD-adjacent calculations, manufacturing, education, and physical modelling.

**Best used when:** Choose this when the problem involves geometric dimensions, areas, perimeters, distances, midpoints, slopes, or simple volumes/surface areas.

## Capabilities

- Circle, rectangle, and triangle area/perimeter; triangle area from sides.
- Cuboid, sphere, and cylinder volume and surface area.
- 2D distance, midpoint, and slope helpers.

## Typical implementation workflow

Supply finite lengths in consistent units, validate geometric constraints, and keep the original unit alongside the numeric result.

## Public surface and source map

Geometry functions and `Point2D` type exported from `geometry/index.ts`.

- **Domain barrel:** `src/core/geometry/index.ts` (where the folder has a public barrel).
- **Implementation:** inspect the adjacent `.ts` modules for the exact method signatures, input validation, formula conventions, and result types.
- **Package imports:** prefer named exports from `@thezelijah/quanti-fi` or a package subpath explicitly declared in `package.json` `exports`. Never deep-import an implementation file from a consumer application.


## Boundaries and non-goals

Functions operate on values and do not perform unit conversion or dimensional analysis automatically. Use `units` for explicit compatible quantity conversions and arithmetic.

## Related domains

- [units](../units/README.md)
- [trigonometry](../trigonometry/README.md)
- [arithmetic](../arithmetic/README.md)

## Guidance for coding agents

Before implementing a change in this folder, read this guide and inspect its barrel, implementation, types, and focused tests. Reuse neighboring domain helpers where their semantics match. Preserve explicit units, currencies, timing, assumptions, and bounded-work behavior; do not silently infer missing business policy.

## Command-line interface

This folder is available through the QuantiFi CLI namespace `geometry`. The CLI calls the same public runtime API as TypeScript consumers; it does not maintain a second implementation of these calculations.

| Task | Command pattern | Example |
|---|---|---|
| Open this namespace's help | `quantifi geometry --help` | `quantifi geometry --help` |
| List available operations | `quantifi operations geometry --json` | `quantifi operations geometry --json` |
| Inspect one operation's signature | `quantifi describe geometry <operation> --json` | `quantifi describe geometry <operation> --json` |
| Run with named inputs | `quantifi geometry <operation> --params-json '<json-object>' --json` | `quantifi geometry <operation> --params-json '<json-object>' --json` |
| Run with positional inputs | `quantifi run geometry <operation> --args-json '<json-array>' --json` | `quantifi run geometry <operation> --args-json '<json-array>' --json` |

The `operations` command returns the exact runtime operation names. Use `describe` before invocation to confirm the parameter names and input shape; replace `<operation>`, `<json-object>`, and `<json-array>` with values from that output. For decimal-sensitive calculations, pass decimal strings. See the [CLI Guide](../../../CLI_README.md) for money/BigInt markers, output streams, exit codes, and more examples.
