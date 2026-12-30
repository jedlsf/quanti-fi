# SaaS Economics

> **Classification:** Applied business domain  
> **Location:** `src/core/saas-economics/`

## Purpose and ownership

Subscription-business revenue and unit-economics measures including MRR/ARR, MRR bridges/forecasts, ARPA/ARPU, churn, retention, cohorts, CAC, LTV, and CAC payback.

This folder owns the calculation or infrastructure responsibility described above. Select it based on the question the application must answer—not merely because one of its formulas appears somewhere in a larger workflow.

## Industry and workflow fit

**Industries and teams:** SaaS, subscription apps, recurring-revenue services, usage/subscription software, and growth-stage technology businesses.

**Best used when:** Choose this when the business model is recurring subscription revenue and the question concerns retention, recurring revenue quality, acquisition efficiency, or customer economics.

## Capabilities

- MRR, ARR run-rate, annual contract value, MRR movement bridge, and sequential subscription revenue forecast.
- ARPA, ARPU, logo churn, gross MRR churn, gross/net revenue retention, and cohort retention.
- Blended or channel-specific CAC, steady-state and discounted cohort LTV, and CAC payback periods.

## Typical implementation workflow

Define the customer cohort, period length, recurring revenue basis, active customer/user denominator, expansion/reactivation/churn movements, gross margin, acquisition cost pool, and discount/churn assumptions. Compare like-for-like cohorts and periods.

## Public surface and source map

`SaaSEconomics` static façade and typed SaaS metric contracts.

- **Domain barrel:** `src/core/saas-economics/index.ts` (where the folder has a public barrel).
- **Implementation:** inspect the adjacent `.ts` modules for the exact method signatures, input validation, formula conventions, and result types.
- **Package imports:** prefer named exports from `@thezelijah/quanti-fi` or a package subpath explicitly declared in `package.json` `exports`. Never deep-import an implementation file from a consumer application.


## Boundaries and non-goals

This folder calculates metrics from supplied inputs; it does not ingest billing events, define subscription recognition policy, decide cohort attribution, or prescribe a universal LTV formula. Use `accounting` for revenue recognition arithmetic and `startup-finance` for cash runway/funding.

## Related domains

- [startup-finance](../startup-finance/README.md)
- [business-finance](../business-finance/README.md)
- [accounting](../accounting/README.md)
- [pricing](../pricing/README.md)

## Guidance for coding agents

Before implementing a change in this folder, read this guide and inspect its barrel, implementation, types, and focused tests. Reuse neighboring domain helpers where their semantics match. Preserve explicit units, currencies, timing, assumptions, and bounded-work behavior; do not silently infer missing business policy.

## Command-line interface

This folder is available through the QuantiFi CLI namespace `saas-economics`. The CLI calls the same public runtime API as TypeScript consumers; it does not maintain a second implementation of these calculations.

| Task | Command pattern | Example |
|---|---|---|
| Open this namespace's help | `quantifi saas-economics --help` | `quantifi saas-economics --help` |
| List available operations | `quantifi operations saas-economics --json` | `quantifi operations saas-economics --json` |
| Inspect one operation's signature | `quantifi describe saas-economics <operation> --json` | `quantifi describe saas-economics <operation> --json` |
| Run with named inputs | `quantifi saas-economics <operation> --params-json '<json-object>' --json` | `quantifi saas-economics <operation> --params-json '<json-object>' --json` |
| Run with positional inputs | `quantifi run saas-economics <operation> --args-json '<json-array>' --json` | `quantifi run saas-economics <operation> --args-json '<json-array>' --json` |

The `operations` command returns the exact runtime operation names. Use `describe` before invocation to confirm the parameter names and input shape; replace `<operation>`, `<json-object>`, and `<json-array>` with values from that output. For decimal-sensitive calculations, pass decimal strings. See the [CLI Guide](../../../CLI_README.md) for money/BigInt markers, output streams, exit codes, and more examples.
