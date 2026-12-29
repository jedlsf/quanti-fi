# Fixed Income

> **Classification:** Applied investment domain  
> **Location:** `src/core/fixed-income/`

## Purpose and ownership

Bond cash-flow generation, accrued interest, clean/dirty prices, current/YTM/YTC/YTW yield calculations, duration, convexity, DV01, and explicit discount-curve queries.

This folder owns the calculation or infrastructure responsibility described above. Select it based on the question the application must answer—not merely because one of its formulas appears somewhere in a larger workflow.

## Industry and workflow fit

**Industries and teams:** Bond markets, banking, treasury, asset management, fixed-income research, and interest-rate risk.

**Best used when:** Choose this when the instrument is a bond or fixed-income cash-flow schedule and the task concerns price, yield, accrued interest, duration, or discounting.

## Capabilities

- Generates bond coupon and principal cash flows from explicit accrual/payment periods.
- Calculates accrued interest, dirty and clean price, current yield, YTM, YTC, and YTW.
- Calculates Macaulay/modified duration, convexity, and first-order DV01.
- Creates discount curves from supplied positive discount factors and queries discount factors, zero rates, and forward rates.

## Typical implementation workflow

Provide security cash-flow dates, settlement date, coupon terms, redemption, payment frequency, day-count convention, quote basis, and supplied curve/discount factors. Inspect solver status and yield bracketing diagnostics.

## Public surface and source map

`FixedIncome` static façade and typed contracts in `types.ts`.

- **Domain barrel:** `src/core/fixed-income/index.ts` (where the folder has a public barrel).
- **Implementation:** inspect the adjacent `.ts` modules for the exact method signatures, input validation, formula conventions, and result types.
- **Package imports:** prefer named exports from `@thezelijah/quanti-fi` or a package subpath explicitly declared in `package.json` `exports`. Never deep-import an implementation file from a consumer application.


## Boundaries and non-goals

The module does not bootstrap curves from market instruments, source quotes, infer calendars, or choose collateral/curve policy. It uses caller-supplied conventions and curve inputs.

## Related domains

- [dates](../dates/README.md)
- [curves](../curves/README.md)
- [rates](../rates/README.md)
- [solvers](../solvers/README.md)
- [risk-management](../risk-management/README.md)

## Guidance for coding agents

Before implementing a change in this folder, read this guide and inspect its barrel, implementation, types, and focused tests. Reuse neighboring domain helpers where their semantics match. Preserve explicit units, currencies, timing, assumptions, and bounded-work behavior; do not silently infer missing business policy.
