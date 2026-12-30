# Linear Algebra

> **Classification:** Mathematical foundation  
> **Location:** `src/core/linear-algebra/`

## Purpose and ownership

Decimal-based matrix and vector operations used in quantitative models, portfolio optimization, regression, and numerical systems.

This folder owns the calculation or infrastructure responsibility described above. Select it based on the question the application must answer—not merely because one of its formulas appears somewhere in a larger workflow.

## Industry and workflow fit

**Industries and teams:** Quantitative finance, machine learning-adjacent numeric work, engineering, science, and operations research.

**Best used when:** Choose this when a numerical workflow requires explicit matrix/vector operations or linear-system solutions.

## Capabilities

- Matrix normalization, identity, transpose, addition, subtraction, scaling, multiplication, trace, rank, determinant, and inverse.
- Vector addition, subtraction, scaling, dot product, and Euclidean norm.
- Linear-system solving and Cholesky decomposition with validation of matrix structure.

## Typical implementation workflow

Validate dimensions and matrix properties, choose a solve/decomposition method appropriate to the input, and avoid explicitly inverting a matrix when a direct linear-system solve is available.

## Public surface and source map

Matrix and vector primitives exported from `linear-algebra/index.ts`.

- **Domain barrel:** `src/core/linear-algebra/index.ts` (where the folder has a public barrel).
- **Implementation:** inspect the adjacent `.ts` modules for the exact method signatures, input validation, formula conventions, and result types.
- **Package imports:** prefer named exports from `@thezelijah/quanti-fi` or a package subpath explicitly declared in `package.json` `exports`. Never deep-import an implementation file from a consumer application.


## Boundaries and non-goals

This is a low-level numerical layer, not an industry workflow. Prefer `portfolio-management` or `quantitative-analysis` for complete business or statistical tasks already covered by a façade.

## Related domains

- [quantitative-analysis](../quantitative-analysis/README.md)
- [portfolio-management](../portfolio-management/README.md)
- [optimization](../optimization/README.md)
- [statistics](../statistics/README.md)

## Guidance for coding agents

Before implementing a change in this folder, read this guide and inspect its barrel, implementation, types, and focused tests. Reuse neighboring domain helpers where their semantics match. Preserve explicit units, currencies, timing, assumptions, and bounded-work behavior; do not silently infer missing business policy.

## Command-line interface

This folder is available through the QuantiFi CLI namespace `linear-algebra`. The CLI calls the same public runtime API as TypeScript consumers; it does not maintain a second implementation of these calculations.

| Task | Command pattern | Example |
|---|---|---|
| Open this namespace's help | `quantifi linear-algebra --help` | `quantifi linear-algebra --help` |
| List available operations | `quantifi operations linear-algebra --json` | `quantifi operations linear-algebra --json` |
| Inspect one operation's signature | `quantifi describe linear-algebra <operation> --json` | `quantifi describe linear-algebra <operation> --json` |
| Run with named inputs | `quantifi linear-algebra <operation> --params-json '<json-object>' --json` | `quantifi linear-algebra <operation> --params-json '<json-object>' --json` |
| Run with positional inputs | `quantifi run linear-algebra <operation> --args-json '<json-array>' --json` | `quantifi run linear-algebra <operation> --args-json '<json-array>' --json` |

The `operations` command returns the exact runtime operation names. Use `describe` before invocation to confirm the parameter names and input shape; replace `<operation>`, `<json-object>`, and `<json-array>` with values from that output. For decimal-sensitive calculations, pass decimal strings. See the [CLI Guide](../../../CLI_README.md) for money/BigInt markers, output streams, exit codes, and more examples.
