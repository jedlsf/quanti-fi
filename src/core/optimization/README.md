# Optimization

> **Classification:** Mathematical foundation  
> **Location:** `src/core/optimization/`

## Purpose and ownership

Bounded scalar minimization and maximization for an explicitly supplied unimodal objective.

This folder owns the calculation or infrastructure responsibility described above. Select it based on the question the application must answer—not merely because one of its formulas appears somewhere in a larger workflow.

## Industry and workflow fit

**Industries and teams:** Operations research, pricing, quantitative finance, engineering design, and parameter tuning.

**Best used when:** Choose this when one scalar decision variable must optimize a deterministic objective over a known closed interval.

## Capabilities

- Bounded minimization and maximization with explicit lower/upper bounds.
- Typed optimization options and result contracts.
- Bounded iterative evaluation for predictable resource usage.

## Typical implementation workflow

Define a deterministic objective, a valid closed interval, and the expected unimodal region. Inspect the returned optimum and stopping behavior; compare with domain constraints and independently validate the result.

## Public surface and source map

`minimizeBounded`, `maximizeBounded`, and associated options/result types.

- **Domain barrel:** `src/core/optimization/index.ts` (where the folder has a public barrel).
- **Implementation:** inspect the adjacent `.ts` modules for the exact method signatures, input validation, formula conventions, and result types.
- **Package imports:** prefer named exports from `@thezelijah/quanti-fi` or a package subpath explicitly declared in `package.json` `exports`. Never deep-import an implementation file from a consumer application.


## Boundaries and non-goals

The generic optimizer does not guarantee global optimality for multimodal or discontinuous functions and does not define business constraints automatically. Use specialized portfolio or quant analysis methods when available.

## Related domains

- [solvers](../solvers/README.md)
- [quantitative-analysis](../quantitative-analysis/README.md)
- [portfolio-management](../portfolio-management/README.md)
- [pricing](../pricing/README.md)

## Guidance for coding agents

Before implementing a change in this folder, read this guide and inspect its barrel, implementation, types, and focused tests. Reuse neighboring domain helpers where their semantics match. Preserve explicit units, currencies, timing, assumptions, and bounded-work behavior; do not silently infer missing business policy.
