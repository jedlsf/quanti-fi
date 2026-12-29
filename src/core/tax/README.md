# Tax

> **Classification:** Cross-cutting financial domain  
> **Location:** `src/core/tax/`

## Purpose and ownership

Explicit percentage or progressive tax calculations selected through caller-owned tax contexts, profiles, rules, versions, and applications.

This folder owns the calculation or infrastructure responsibility described above. Select it based on the question the application must answer—not merely because one of its formulas appears somewhere in a larger workflow.

## Industry and workflow fit

**Industries and teams:** Tax-enabled invoicing and commerce, accounting systems, financial planning, payroll-adjacent calculations, and jurisdiction-aware fintech.

**Best used when:** Choose this when a financial workflow needs to calculate tax from a rule that the caller has explicitly selected and configured.

## Capabilities

- Percentage and progressive bracket calculations against an explicit taxable base.
- Tax rules, profiles, contexts, effective dates/versions, source metadata, and explicit override/application selection.
- Returns amount and rate/result metadata for the selected rule.

## Typical implementation workflow

Obtain the correct jurisdictional rule and taxable base from an authoritative business/legal process. Build or resolve an explicit tax context, select the applicable rule/version, pass it through a `TaxApplication`, and retain the rule metadata with the result.

## Public surface and source map

`Tax`, `TaxProfile`, `TaxContext`, and exported tax input/result/rule types.

- **Domain barrel:** `src/core/tax/index.ts` (where the folder has a public barrel).
- **Implementation:** inspect the adjacent `.ts` modules for the exact method signatures, input validation, formula conventions, and result types.
- **Package imports:** prefer named exports from `@thezelijah/quanti-fi` or a package subpath explicitly declared in `package.json` `exports`. Never deep-import an implementation file from a consumer application.


## Boundaries and non-goals

No jurisdiction, date, rate, taxable base, exemption, deduction, filing status, taxability, recognition, or offsetting is inferred. Numeric output is not legal or tax advice and does not certify compliance. Never hard-code a rate based on assumed locale.

## Related domains

- [pricing](../pricing/README.md)
- [accounting](../accounting/README.md)
- [business-finance](../business-finance/README.md)
- [valuation](../valuation/README.md)

## Guidance for coding agents

Before implementing a change in this folder, read this guide and inspect its barrel, implementation, types, and focused tests. Reuse neighboring domain helpers where their semantics match. Preserve explicit units, currencies, timing, assumptions, and bounded-work behavior; do not silently infer missing business policy.
