# Combinatorics

> **Classification:** Mathematical foundation  
> **Location:** `src/core/combinatorics/`

## Purpose and ownership

Exact counting of ordered and unordered selections, with and without replacement.

This folder owns the calculation or infrastructure responsibility described above. Select it based on the question the application must answer—not merely because one of its formulas appears somewhere in a larger workflow.

## Industry and workflow fit

**Industries and teams:** Operations research, probability, logistics, experimentation, education, and algorithmic applications.

**Best used when:** Choose this when the business or research question asks how many possible arrangements or selections exist.

## Capabilities

- Exact factorials using `bigint`.
- Permutations with and without replacement.
- Combinations with and without replacement.
- Bounded work for exact integer operations.

## Typical implementation workflow

Translate the problem into n available items and r selected positions/items. Decide whether order matters and whether an item may be reused, then select the corresponding function.

## Public surface and source map

`factorial`, `permutations`, `permutationsWithRepetition`, `combinations`, and `combinationsWithRepetition`.

- **Domain barrel:** `src/core/combinatorics/index.ts` (where the folder has a public barrel).
- **Implementation:** inspect the adjacent `.ts` modules for the exact method signatures, input validation, formula conventions, and result types.
- **Package imports:** prefer named exports from `@thezelijah/quanti-fi` or a package subpath explicitly declared in `package.json` `exports`. Never deep-import an implementation file from a consumer application.


## Boundaries and non-goals

Counting does not assign probabilities or simulate outcomes. For event likelihoods use `probability`; for observed data use `statistics`.

## Related domains

- [probability](../probability/README.md)
- [number-theory](../number-theory/README.md)
- [quantitative-analysis](../quantitative-analysis/README.md)

## Guidance for coding agents

Before implementing a change in this folder, read this guide and inspect its barrel, implementation, types, and focused tests. Reuse neighboring domain helpers where their semantics match. Preserve explicit units, currencies, timing, assumptions, and bounded-work behavior; do not silently infer missing business policy.
