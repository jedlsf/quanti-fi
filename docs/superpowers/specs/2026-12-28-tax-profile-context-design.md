# QuantiFi Tax Profile and Calculation Context Design

**Date:** 2026-12-28  
**Status:** Finalized design; Phase 1.5 runtime implementation delivered on feat/phase-1-5-tax-engine; full repository validation pending  
**Package:** `@thezelijah/quanti-fi`  
**Public package subpath:** `@thezelijah/quanti-fi/tax`  
**Source module:** `src/core/tax/`

## 1. Intent

QuantiFi must let consuming applications define, own, and reuse their tax assumptions across financial calculations without hardcoding a country's rates into the SDK or forcing every calculation to repeat a full tax configuration.

The capability is for financial mathematics and modelling. It is not a tax law database, tax filing system, legal interpretation engine, bookkeeping product, or guarantee of tax compliance.

The selected design is an immutable `TaxProfile` bound to an immutable reusable `TaxContext`. A tax-aware formula receives an explicit `TaxApplication` selecting the applicable rule. A consumer can create the profile/context once and reuse it across calls, accounts, and domain methods without setting process-global configuration.

## 2. Goals

1. Let callers define tax rules and settings without requiring QuantiFi to ship jurisdiction-specific rates.
2. Let a caller create one profile/context and reuse it across applicable formula calls.
3. Support versioned rules and deterministic effective-date resolution.
4. Separate tax calculation mechanics from the formula-specific meaning of a tax result.
5. Support an initial percentage rule and marginal progressive-bracket rule.
6. Keep currency-bearing bases, thresholds, and tax amounts on `@thezelijah/majik-money`; use QuantiFi's isolated Decimal context for rates and intermediate arithmetic.
7. Expose a dedicated public `./tax` package subpath and root façade reference `QuantiFi.Tax`.
8. Preserve explicit inputs, immutable state, testability, tenant isolation, and tree-shakeable ESM exports.

## 3. Non-goals

- Store, fetch, or maintain current tax law, tax rates, or tax tables.
- Infer a tax regime from IP address, machine locale, device settings, current location, or currency.
- File returns, calculate official tax liabilities, provide legal advice, or claim universal IFRS/PFRS/US GAAP/tax compliance.
- Automatically apply every rule in a profile to every amount.
- Force tax configuration into methods that have no meaningful tax component.
- Replace the invoice-line taxation behavior in `@majikah/majik-invoice`.
- Implement a full tax accounting framework, deferred tax standard, tax treaty engine, or cascading tax engine in the first pass.

## 4. Approaches considered

### A. Process-global initialization — rejected

A consumer could call `QuantiFi.initialize({ taxProfile })` once and allow formula methods to read the active profile implicitly.

This is convenient for simple single-user scripts but creates hidden dependencies, makes concurrent tenants and parallel calculations unsafe, complicates tests, and leaves behavior dependent on initialization order. It conflicts with QuantiFi's rule that domain methods are static façades over pure functions with no hidden mutable state.

### B. Full tax settings repeated on every method call — rejected

Every tax-aware method could receive a full profile/rule array and all preferences independently.

This is explicit but repetitive, makes it easy for related calculations to drift, and imposes unnecessary configuration payloads on each call.

### C. Immutable TaxProfile + reusable TaxContext + explicit TaxApplication — selected

The caller creates a profile once, binds it to a context, and passes a small application selector to only those formula methods that need tax. The context is reused; each calculation remains explicit about which rule it uses.

This balances configuration reuse with deterministic pure calculations, multi-tenant safety, and readable domain method inputs.

## 5. Public module and endpoint contract

The dedicated source folder is:

```text
src/core/tax/
  index.ts
  tax.ts
  tax-profile.ts
  tax-context.ts
  tax-rule.ts
  tax-resolver.ts
  tax-engine.ts
  tax-types.ts
```

The package export map must contain an explicit `./tax` entry that resolves to `dist/core/tax/index.js` and its declaration file. Do not use a wildcard export.

Consumers can import the module directly:

```ts
import { Tax, TaxContext, TaxProfile } from "@thezelijah/quanti-fi/tax";
```

A caller creates the profile/context once and reuses the context across tax-aware calls:

```ts
import { MajikMoney } from "@thezelijah/majik-money";
import { Tax, TaxContext, TaxProfile } from "@thezelijah/quanti-fi/tax";

const profile = TaxProfile.create({
  id: "business-default",
  name: "Business Default",
  jurisdiction: { countryCode: "PH" },
  rules: [
    {
      id: "sales-tax",
      version: "2026",
      calculation: { kind: "percentage", rate: "0.075" },
      treatment: "additive",
      effectiveFrom: "2026-01-01",
      effectiveTo: "2026-12-31",
    },
  ],
});

const taxContext = TaxContext.create({ profile });

const result = Tax.calculate({
  taxableBase: MajikMoney.fromMajor("1000", "PHP"),
  application: {
    context: taxContext,
    ruleId: "sales-tax",
    effectiveDate: "2026-06-01",
  },
});
```

The 7.5% rate is illustrative only and is not a Philippine statutory rate or a QuantiFi default. Exact field names and final signatures are finalized in the implementation plan. Tax-aware domain methods reuse the same context but also receive their own explicit price basis or taxable-base semantics where needed.

The root package must also export the same stable classes by name, and the static `QuantiFi` façade must expose the tax façade as `QuantiFi.Tax`. The module is cross-cutting and does not increase the requested 18 formula domains to 19.

This is a package import endpoint/subpath, not an HTTP route or remote service.

## 6. Core concepts

### 6.1 TaxRule

A rule represents caller-supplied calculation assumptions. It has:
- A stable rule identifier and a version identifier.
- A calculation model and its typed parameters.
- Optional treatment metadata.
- Optional jurisdiction metadata or an inherited profile jurisdiction.
- Optional effective-from and effective-through dates.
- Optional source/reference metadata, such as a policy name or source URL.

Multiple versions may share a stable rule ID. Their effective windows must not overlap. An application selects the stable rule ID and the effective date resolver selects exactly one matching version.

Initial calculation models:
- **Percentage:** one decimal-fraction rate (for example, `"0.075"` means 7.5%).
- **Progressive:** marginal brackets with increasing currency thresholds and a rate for each bracket.

Fixed-amount and composite/cascading models are extension points for a later, separately reviewed scope. The first implementation must not guess tax ordering or cascade behavior.

### 6.2 TaxTreatment and price basis

Treatment metadata is one of:
- `additive`
- `withholding`
- `deduction`
- `informational`

Treatment describes the intended economic/settlement role. It does not, by itself, dictate how every financial formula changes its base or output.

Tax-inclusive vs. tax-exclusive is a separate pricing convention. It belongs in the pricing formula's input/contract, because a gross amount, net amount, and a taxable income base have different semantics. Do not overload one enum to represent both treatment and price basis.

### 6.3 TaxProfile

A profile is an immutable, caller-owned collection of tax rule versions plus optional metadata:
- Stable profile ID and human-readable name.
- Optional jurisdiction information (country and subdivisions).
- Rules and versions.
- Optional source notes and revision metadata.

Creation validates and defensively copies the profile data. Update helpers return new profiles. Mutating the original input object/array after profile creation must not mutate the profile.

A profile can be shared by multiple calculations for one business/account/tenant. Different tenants should own different profiles/contexts; QuantiFi itself does not store tenant identity or shared profile state.

### 6.4 TaxContext

A context is an immutable binding to a `TaxProfile`, optionally with a default effective date. It is the reusable calculation environment supplied by the caller.

The context must not read the system clock, environment variables, locale, geolocation, or network. A per-calculation effective date overrides the context's default date. If neither exists, only an undated rule can be resolved; date-bounded rules require an explicit date and otherwise fail with a typed error.

A context is created once and reused. It is not a singleton and does not mutate global QuantiFi configuration.

### 6.5 TaxApplication

A tax-aware formula receives a compact application object that:
- References the reusable `TaxContext`.
- Selects exactly one stable tax rule ID.
- Optionally specifies an effective date for this calculation.
- Optionally supplies a narrow rule override for this calculation only.

The per-call override has precedence over the stored rule values but never mutates the profile or context. Effective-date precedence is per-call date, then context default date, then no date. There is no implicit `new Date()` fallback.

An omitted `tax` application means the formula follows its documented no-tax behavior. A partially specified or unresolved application is an error, not a silent fallback.

## 7. Calculation and numeric contracts

- All currency-bearing taxable bases, progressive thresholds, and tax amounts use `MajikMoney`; QuantiFi must not create another Money type.
- Rates and effective/marginal ratios use the isolated QuantiFi `Decimal` constructor; decimal strings are recommended for exact rate inputs.
- Rate inputs are decimal fractions, not whole percentage points.
- Percentage and progressive calculations use Decimal intermediates and convert the final currency amount to MajikMoney at the documented output boundary.
- Taxable base currency and progressive bracket threshold currency must match. No implicit FX conversion is permitted.
- The engine calculates only the selected rule. The caller/domain determines the applicable taxable base and how the tax result is consumed.
- No blanket maximum tax rate is hardcoded as a statement of law. Values must be finite and valid for the selected calculation model; any domain-specific bounds must be documented and tested.
- Zero and negative taxable bases must have explicit, tested behavior. The initial tax engine should reject unsupported negative taxable bases rather than invent refunds, loss carryforwards, or credits.
- Rounding occurs only at the documented currency boundary, using the QuantiFi rounding contract.
- Invalid rules, invalid brackets, ambiguous effective dates, missing rule IDs, incompatible currencies, and unsupported bases return typed QuantiFi errors.

## 8. Domain integration rules

Tax is opt-in and formula-specific. The profile is not applied indiscriminately.

| Domain | Planned integration | Important boundary |
|---|---|---|
| Pricing | Tax-inclusive/exclusive price decomposition and tax-added prices | The method must receive an explicit selected rule and explicit price basis. |
| Business finance | After-tax profit/net-income variants | Revenue, deductible costs, and taxable base must be explicit. |
| Startup finance | Tax assumptions included in cash-flow forecasts | Only caller-supplied tax assumptions enter projections. |
| Corporate finance | After-tax cost of debt, WACC tax shield, and related assumptions | Interest deductibility and the selected rate/basis are explicit. |
| Valuation | NOPAT, tax-adjusted FCFF, and supported FCFE methods | Tax applies to a defined taxable base; FCFF/FCFE and discount-rate conventions remain paired. |
| Investment, equity, fixed income, derivatives | Separately named/configured after-tax return, dividend/withholding, yield, or payoff calculations | Add only after the formula's cash-flow timing and jurisdictional assumptions are designed. |
| Accounting | Explicit tax arithmetic where supported | No deferred tax accounting engine or claim of framework compliance. |
| SaaS economics | Separate gross collections, taxes collected, and recognized revenue | Sales/VAT collected for a tax authority must not silently inflate recognized revenue. |
| Loans and credit | Include tax/fees only when a named method requires them | Generic APR/EIR and jurisdictional disclosure formulas must retain their own legal inclusion rules. |

A formula without a tax component must not accept a meaningless tax argument. An existing scalar tax-rate input may coexist with a profile-based application only through a clearly typed mutually exclusive input contract; the implementation plan must not silently combine both sources.

## 9. Relationship to Majik Invoice

The existing Majik Invoice TaxManager provides useful concepts: immutable collection-style management, caller-defined tax details, additive/withholding/informational behavior, and explicit inheritance of invoice defaults by line items.

QuantiFi should reuse those design lessons, not import TaxManager or depend on @majikah/majik-invoice. Invoice tax calculation includes line-item-specific price inclusivity, discounts, tax bases, and withholding settlement rules; those semantics are not universal to WACC, DCF, investment return, or other financial formulas.

A future Majik Invoice adapter may translate its invoice tax details to QuantiFi rules or move shared arithmetic into QuantiFi, but that is a separate compatibility task with its own tests and migration review. QuantiFi remains a lower-level dependency.

## 10. Security, isolation, and determinism

- Tax profiles and contexts are immutable snapshots.
- No mutable module singleton, hidden initialization, or cross-request state is allowed.
- A calculation's tax application must be visible in the input object and reproducible from the profile, rule version, effective date, and override.
- Effective-date resolution is deterministic and never guesses based on current time.
- Caller-provided metadata is data only; it cannot execute code or trigger a network fetch.
- No jurisdiction is inferred from currency code, locale, browser, or location.
- Package core must not access storage, external APIs, or tax providers.

## 11. Acceptance criteria

- `src/core/tax/` has focused modules, a barrel, and co-located tests.
- `TaxProfile`, `TaxContext`, `TaxRule`, `TaxApplication`, `Tax`, and result types have complete JSDoc and strict TypeScript contracts.
- Profile creation defensively copies data and immutable updates do not mutate previous profiles.
- Rule IDs and versions resolve deterministically by an explicit effective date; overlapping or ambiguous versions are rejected.
- Percentage and progressive rules produce independently verified tax amounts and rates with MajikMoney/Decimal precision boundaries.
- Tax calculations reject currency mismatches and unsupported negative bases.
- No date, jurisdiction, location, or rate is inferred.
- Tax-aware domain methods explicitly identify rule, base, date, and effect; unrelated methods remain tax-free.
- The package publishes `./tax`, named root exports, and `QuantiFi.Tax`; packed-package imports verify all of them.
- No dependency from QuantiFi to Majik Invoice or higher-level Majikah SDKs is introduced.
- The roadmap, formula catalogue, README, and implementation plan consistently describe the same cross-cutting module.

## 12. Implementation boundary

The architecture and package boundary are finalized and the Phase 1.5 runtime implementation is present. The module now exposes immutable TaxProfile and TaxContext factories, validated versioned TaxRule models, deterministic date-based rule resolution, call-local calculation overrides, and Tax.calculate for percentage and progressive marginal rules. Focused tests cover profile/context immutability, effective-date selection, calculation boundaries, and currency constraints. The engine does not add statutory rule data or default rates. Formula-specific integrations in Pricing, CorporateFinance, Valuation, and other domains remain deferred until those formula APIs are implemented. The full npm validation sequence and packed-package execution must still pass before release.
