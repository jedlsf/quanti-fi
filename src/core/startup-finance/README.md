# Startup Finance

> **Classification:** Applied business domain  
> **Location:** `src/core/startup-finance/`

## Purpose and ownership

Startup cash planning and simple priced-equity financing calculations: burn, runway, cash-flow forecasts, reserve shortfalls, funding requirements, round dilution, and basic pro-forma cap tables.

This folder owns the calculation or infrastructure responsibility described above. Select it based on the question the application must answer—not merely because one of its formulas appears somewhere in a larger workflow.

## Industry and workflow fit

**Industries and teams:** Early-stage startups, founders, CFOs, venture studios, accelerators, and venture investors.

**Best used when:** Choose this when the workflow concerns a startup's cash survival, hiring/spend forecast, runway, next funding need, or simple priced-equity round.

## Capabilities

- Gross/net burn and average burn from historical or forecast cash flows.
- Constant-burn runway and time-varying cash forecasts with minimum cash reserves.
- Maximum external funding requirement to maintain a reserve through forecast periods.
- Simple priced-equity round dilution and pro forma fully diluted cap table.

## Typical implementation workflow

Set opening cash and reserve thresholds, classify period cash inflows/outflows, model explicit forecast assumptions, identify the first reserve breach and maximum funding gap, then model dilution from stated pre-money/post-money and share inputs.

## Public surface and source map

`StartupFinance` static façade and typed startup-finance contracts.

- **Domain barrel:** `src/core/startup-finance/index.ts` (where the folder has a public barrel).
- **Implementation:** inspect the adjacent `.ts` modules for the exact method signatures, input validation, formula conventions, and result types.
- **Package imports:** prefer named exports from `@thezelijah/quanti-fi` or a package subpath explicitly declared in `package.json` `exports`. Never deep-import an implementation file from a consumer application.


## Boundaries and non-goals

Runway is a scenario estimate, not a funding recommendation. The priced round helpers are deliberately simplified and do not model options, convertibles, pool changes, or full legal cap-table terms.

## Related domains

- [modeling](../modeling/README.md)
- [cash-flow](../cash-flow/README.md)
- [saas-economics](../saas-economics/README.md)
- [business-finance](../business-finance/README.md)
- [valuation](../valuation/README.md)

## Guidance for coding agents

Before implementing a change in this folder, read this guide and inspect its barrel, implementation, types, and focused tests. Reuse neighboring domain helpers where their semantics match. Preserve explicit units, currencies, timing, assumptions, and bounded-work behavior; do not silently infer missing business policy.
