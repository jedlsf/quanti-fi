# Derivatives

> **Classification:** Applied quantitative-finance domain  
> **Location:** `src/core/derivatives/`

## Purpose and ownership

Pricing and payoff mathematics for forward/futures contracts, European options, binomial-tree options, implied volatility, option Greeks, and interest-rate swap legs.

This folder owns the calculation or infrastructure responsibility described above. Select it based on the question the application must answer—not merely because one of its formulas appears somewhere in a larger workflow.

## Industry and workflow fit

**Industries and teams:** Capital markets, trading, investment banking, derivatives valuation, risk analytics, and quantitative research.

**Best used when:** Choose this when the instrument itself is a derivative and the output is a theoretical contract price, payoff, volatility, Greek, or swap-leg value.

## Capabilities

- Forward and futures pricing/payoffs and intrinsic/time value of options.
- Black-Scholes-Merton European option value and analytic Greeks; bounded implied-volatility solution.
- Seeded Monte Carlo and Cox-Ross-Rubinstein binomial option pricing.
- Fixed/floating swap-leg valuation and par swap rate from explicit dated/coupon inputs.

## Typical implementation workflow

Identify contract type and payoff; supply spot/forward, strike, maturity, rate, carry/dividend, volatility, quantity, and time basis as required. State the model assumptions and check convergence diagnostics for solved or simulated outputs.

## Public surface and source map

`Derivatives` static façade and typed contracts in `types.ts`.

- **Domain barrel:** `src/core/derivatives/index.ts` (where the folder has a public barrel).
- **Implementation:** inspect the adjacent `.ts` modules for the exact method signatures, input validation, formula conventions, and result types.
- **Package imports:** prefer named exports from `@thezelijah/quanti-fi` or a package subpath explicitly declared in `package.json` `exports`. Never deep-import an implementation file from a consumer application.


## Boundaries and non-goals

Model prices are theoretical outputs, not executable quotes. This folder does not fetch market data, determine suitability, generate legal contract terms, or cover every exercise/settlement convention.

## Related domains

- [fixed-income](../fixed-income/README.md)
- [quantitative-analysis](../quantitative-analysis/README.md)
- [probability](../probability/README.md)
- [risk-management](../risk-management/README.md)
- [rates](../rates/README.md)

## Guidance for coding agents

Before implementing a change in this folder, read this guide and inspect its barrel, implementation, types, and focused tests. Reuse neighboring domain helpers where their semantics match. Preserve explicit units, currencies, timing, assumptions, and bounded-work behavior; do not silently infer missing business policy.
