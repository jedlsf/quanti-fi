# Calculus

> **Classification:** Mathematical foundation  
> **Location:** `src/core/calculus/`

## Purpose and ownership

Numerical differentiation and integration for scalar functions and tabulated observations.

This folder owns the calculation or infrastructure responsibility described above. Select it based on the question the application must answer—not merely because one of its formulas appears somewhere in a larger workflow.

## Industry and workflow fit

**Industries and teams:** Engineering, physics, science, actuarial work, quantitative finance, and numerical simulation.

**Best used when:** Choose this when a model needs a numerical derivative, a numerical integral, or an area estimate from ordered data points.

## Capabilities

- First and second derivatives using a five-point central finite-difference stencil.
- Composite trapezoidal and Simpson integration for scalar functions over explicit bounds.
- Composite trapezoidal integration over strictly increasing sampled x/y observations.

## Typical implementation workflow

Supply a deterministic scalar function or ordered sample points, explicit integration bounds, and numerical resolution settings. Check smoothness, interval requirements, and approximation error for the problem at hand.

## Public surface and source map

`differentiate`, `differentiateSecond`, and integration functions exported by `calculus/index.ts`.

- **Domain barrel:** `src/core/calculus/index.ts` (where the folder has a public barrel).
- **Implementation:** inspect the adjacent `.ts` modules for the exact method signatures, input validation, formula conventions, and result types.
- **Package imports:** prefer named exports from `@thezelijah/quanti-fi` or a package subpath explicitly declared in `package.json` `exports`. Never deep-import an implementation file from a consumer application.


## Boundaries and non-goals

Results are numerical approximations, not symbolic derivatives or exact integrals. For sampled regression/time-series analysis use `quantitative-analysis` or `statistics`; for curve lookup use `interpolation` or `curves`.

## Related domains

- [statistics](../statistics/README.md)
- [interpolation](../interpolation/README.md)
- [optimization](../optimization/README.md)
- [quantitative-analysis](../quantitative-analysis/README.md)

## Guidance for coding agents

Before implementing a change in this folder, read this guide and inspect its barrel, implementation, types, and focused tests. Reuse neighboring domain helpers where their semantics match. Preserve explicit units, currencies, timing, assumptions, and bounded-work behavior; do not silently infer missing business policy.

## Command-line interface

This folder is available through the QuantiFi CLI namespace `calculus`. The CLI calls the same public runtime API as TypeScript consumers; it does not maintain a second implementation of these calculations.

| Task | Command pattern | Example |
|---|---|---|
| Open this namespace's help | `quantifi calculus --help` | `quantifi calculus --help` |
| List available operations | `quantifi operations calculus --json` | `quantifi operations calculus --json` |
| Inspect one operation's signature | `quantifi describe calculus <operation> --json` | `quantifi describe calculus <operation> --json` |
| Run with named inputs | `quantifi calculus <operation> --params-json '<json-object>' --json` | `quantifi calculus <operation> --params-json '<json-object>' --json` |
| Run with positional inputs | `quantifi run calculus <operation> --args-json '<json-array>' --json` | `quantifi run calculus <operation> --args-json '<json-array>' --json` |

The `operations` command returns the exact runtime operation names. Use `describe` before invocation to confirm the parameter names and input shape; replace `<operation>`, `<json-object>`, and `<json-array>` with values from that output. For decimal-sensitive calculations, pass decimal strings. See the [CLI Guide](../../../CLI_README.md) for money/BigInt markers, output streams, exit codes, and more examples.
