# Solvers

> **Classification:** Mathematical foundation  
> **Location:** `src/core/solvers/`

## Purpose and ownership

Bounded scalar root finding with explicit convergence options and diagnostics.

This folder owns the calculation or infrastructure responsibility described above. Select it based on the question the application must answer—not merely because one of its formulas appears somewhere in a larger workflow.

## Industry and workflow fit

**Industries and teams:** Quantitative finance, engineering, calibration, actuarial modelling, and numerical analysis.

**Best used when:** Choose this when a scalar equation must be solved for a root over a known sign-changing interval.

## Capabilities

- Bisection root solving over an explicit bracket.
- Configurable tolerance and maximum midpoint evaluations.
- Result diagnostics that distinguish convergence from a non-converged result.

## Typical implementation workflow

Define a continuous scalar function, find a bracket whose endpoint values have opposite signs, set tolerance/work limits, and inspect the full result status and residual.

## Public surface and source map

`solveBisection`, `BisectionOptions`, and `RootSolveResult` from `solvers/index.ts`.

- **Domain barrel:** `src/core/solvers/index.ts` (where the folder has a public barrel).
- **Implementation:** inspect the adjacent `.ts` modules for the exact method signatures, input validation, formula conventions, and result types.
- **Package imports:** prefer named exports from `@thezelijah/quanti-fi` or a package subpath explicitly declared in `package.json` `exports`. Never deep-import an implementation file from a consumer application.


## Boundaries and non-goals

Bisection requires a valid sign-changing interval and does not discover all roots. Use `time-value` for IRR/XIRR candidate discovery, `loans-credit` for supported APR/EIR solves, and `fixed-income` for bond yields.

## Related domains

- [time-value](../time-value/README.md)
- [fixed-income](../fixed-income/README.md)
- [loans-credit](../loans-credit/README.md)
- [optimization](../optimization/README.md)

## Guidance for coding agents

Before implementing a change in this folder, read this guide and inspect its barrel, implementation, types, and focused tests. Reuse neighboring domain helpers where their semantics match. Preserve explicit units, currencies, timing, assumptions, and bounded-work behavior; do not silently infer missing business policy.

## Command-line interface

This folder is available through the QuantiFi CLI namespace `solvers`. The CLI calls the same public runtime API as TypeScript consumers; it does not maintain a second implementation of these calculations.

| Task | Command pattern | Example |
|---|---|---|
| Open this namespace's help | `quantifi solvers --help` | `quantifi solvers --help` |
| List available operations | `quantifi operations solvers --json` | `quantifi operations solvers --json` |
| Inspect one operation's signature | `quantifi describe solvers <operation> --json` | `quantifi describe solvers <operation> --json` |
| Run with named inputs | `quantifi solvers <operation> --params-json '<json-object>' --json` | `quantifi solvers <operation> --params-json '<json-object>' --json` |
| Run with positional inputs | `quantifi run solvers <operation> --args-json '<json-array>' --json` | `quantifi run solvers <operation> --args-json '<json-array>' --json` |

The `operations` command returns the exact runtime operation names. Use `describe` before invocation to confirm the parameter names and input shape; replace `<operation>`, `<json-object>`, and `<json-array>` with values from that output. For decimal-sensitive calculations, pass decimal strings. See the [CLI Guide](../../../CLI_README.md) for money/BigInt markers, output streams, exit codes, and more examples.
