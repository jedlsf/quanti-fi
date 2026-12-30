# Algebra

> **Classification:** Mathematical foundation  
> **Location:** `src/core/algebra/`

## Purpose and ownership

Real-number equation and polynomial operations used when a task reduces to solving or manipulating linear and quadratic expressions.

This folder owns the calculation or infrastructure responsibility described above. Select it based on the question the application must answer—not merely because one of its formulas appears somewhere in a larger workflow.

## Industry and workflow fit

**Industries and teams:** Cross-industry; education, engineering, scientific computing, operations research, and quantitative application development.

**Best used when:** Choose this for direct linear or quadratic equation solving and polynomial arithmetic, not for domain-specific financial models that already expose a named façade.

## Capabilities

- Solves linear equations and quadratic equations over the real numbers, including supported degenerate cases.
- Evaluates polynomials and adds, subtracts, or multiplies coefficient arrays ordered from highest degree to constant.
- Returns real roots only; complex roots are deliberately outside the represented result contract.

## Typical implementation workflow

Normalize the equation into the documented coefficient form, call the relevant solver or polynomial operation, and handle degenerate/no-real-root outcomes explicitly. Confirm coefficient ordering before evaluating or combining polynomials.

## Public surface and source map

Named functions and result types exported by `algebra/index.ts`, including `solveLinearEquation`, `solveQuadraticEquation`, and polynomial operations.

- **Domain barrel:** `src/core/algebra/index.ts` (where the folder has a public barrel).
- **Implementation:** inspect the adjacent `.ts` modules for the exact method signatures, input validation, formula conventions, and result types.
- **Package imports:** prefer named exports from `@thezelijah/quanti-fi` or a package subpath explicitly declared in `package.json` `exports`. Never deep-import an implementation file from a consumer application.


## Boundaries and non-goals

Not a symbolic algebra system, theorem prover, or complex-number package. Do not recreate loan, pricing, or valuation formulas with raw algebra when an applied domain already owns that workflow.

## Related domains

- [arithmetic](../arithmetic/README.md)
- [number-theory](../number-theory/README.md)
- [linear-algebra](../linear-algebra/README.md)
- [solvers](../solvers/README.md)

## Guidance for coding agents

Before implementing a change in this folder, read this guide and inspect its barrel, implementation, types, and focused tests. Reuse neighboring domain helpers where their semantics match. Preserve explicit units, currencies, timing, assumptions, and bounded-work behavior; do not silently infer missing business policy.

## Command-line interface

This folder is available through the QuantiFi CLI namespace `algebra`. The CLI calls the same public runtime API as TypeScript consumers; it does not maintain a second implementation of these calculations.

| Task | Command pattern | Example |
|---|---|---|
| Open this namespace's help | `quantifi algebra --help` | `quantifi algebra --help` |
| List available operations | `quantifi operations algebra --json` | `quantifi operations algebra --json` |
| Inspect one operation's signature | `quantifi describe algebra <operation> --json` | `quantifi describe algebra <operation> --json` |
| Run with named inputs | `quantifi algebra <operation> --params-json '<json-object>' --json` | `quantifi algebra <operation> --params-json '<json-object>' --json` |
| Run with positional inputs | `quantifi run algebra <operation> --args-json '<json-array>' --json` | `quantifi run algebra <operation> --args-json '<json-array>' --json` |

The `operations` command returns the exact runtime operation names. Use `describe` before invocation to confirm the parameter names and input shape; replace `<operation>`, `<json-object>`, and `<json-array>` with values from that output. For decimal-sensitive calculations, pass decimal strings. See the [CLI Guide](../../../CLI_README.md) for money/BigInt markers, output streams, exit codes, and more examples.
