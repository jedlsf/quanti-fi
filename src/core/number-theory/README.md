# Number Theory

> **Classification:** Mathematical foundation  
> **Location:** `src/core/number-theory/`

## Purpose and ownership

Integer arithmetic, divisibility, modular arithmetic, greatest common divisor/least common multiple, congruence, and arithmetic/geometric sequences.

This folder owns the calculation or infrastructure responsibility described above. Select it based on the question the application must answer—not merely because one of its formulas appears somewhere in a larger workflow.

## Industry and workflow fit

**Industries and teams:** General mathematics, algorithm engineering, education, cryptographic-adjacent systems, and discrete modelling.

**Best used when:** Choose this for exact integer relationships or modular arithmetic rather than decimal financial calculations.

## Capabilities

- Signed remainder and Euclidean modulo.
- BigInt GCD/LCM, divisibility tests, modular exponentiation, and congruence checks.
- Arithmetic and geometric sequence generation.

## Typical implementation workflow

Distinguish integer inputs from decimal measurements, choose remainder versus Euclidean modulo intentionally, and use BigInt-capable inputs for exact large-integer operations.

## Public surface and source map

Named integer and sequence functions from `number-theory/index.ts`.

- **Domain barrel:** `src/core/number-theory/index.ts` (where the folder has a public barrel).
- **Implementation:** inspect the adjacent `.ts` modules for the exact method signatures, input validation, formula conventions, and result types.
- **Package imports:** prefer named exports from `@thezelijah/quanti-fi` or a package subpath explicitly declared in `package.json` `exports`. Never deep-import an implementation file from a consumer application.


## Boundaries and non-goals

This folder is not a cryptographic implementation or arbitrary-precision rational algebra system. For counting use `combinatorics`; for decimal finance use `numeric` and the financial domain façades.

## Related domains

- [combinatorics](../combinatorics/README.md)
- [arithmetic](../arithmetic/README.md)
- [algebra](../algebra/README.md)
- [numeric](../numeric/README.md)

## Guidance for coding agents

Before implementing a change in this folder, read this guide and inspect its barrel, implementation, types, and focused tests. Reuse neighboring domain helpers where their semantics match. Preserve explicit units, currencies, timing, assumptions, and bounded-work behavior; do not silently infer missing business policy.
