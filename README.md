# QuantiFi

**QuantiFi** is a modular TypeScript library for financial mathematics, quantitative finance, business finance, and financial modelling.

- Package: @thezelijah/quanti-fi
- Language: TypeScript
- Runtime: ESM / NodeNext
- Money abstraction: @thezelijah/majik-money
- Numerical arithmetic: isolated decimal.js context

> Project status: Phase 0 package foundation, Phase 1 shared mathematical kernel, and Phase 1.5 tax profile/context engine implementation are present. The 18 formula-domain classes remain scaffolds; their financial formula methods are still planned. Run the full validation suite before treating this branch as verified.

## Implemented shared kernel

- Isolated 100-significant-digit Decimal context using half-even rounding.
- MajikMoney major-unit decimal-string adapters.
- Typed QuantiFi errors and shared numeric, period, and currency validation.
- Date-only parsing/arithmetic and ACT/360, ACT/365F, ACT/ACT-ISDA, 30/360 US, and 30E/360 year fractions.
- Signed cash-flow construction, single-currency series, deterministic ordering, and aggregation.
- Nominal/effective/periodic/continuous rate conversions.
- Bisection root finding with convergence diagnostics.
- Decimal-based descriptive statistics, binomial/Poisson probability mass, normal density/CDF approximation, and matrix operations.
- Financial-period, assumption, forecast, and scenario composition primitives.
- Explicit versioned payload builders/parsers, inspection diagnostics, migration/upgrading, and cash-flow/scenario factories.

The 18 formula domains are still implemented as independent static façades whose formula methods will arrive in their domain phases. Tax is a separate cross-cutting module with immutable profiles and contexts, caller-owned versioned rules, percentage and progressive calculations, and an explicit per-call application. Formula-specific tax integrations remain part of the relevant domain phases.

## Dependency caveat

Majik Money 2.2.0 configures its own decimal.js constructor when its module is imported. QuantiFi creates its isolated Decimal constructor before loading the MajikMoney adapters, so QuantiFi calculations retain their own configured context; however, the upstream Majik Money module-load side effect can still change the consumer's shared decimal.js defaults. Resolve this upstream or explicitly accept/document it before the first public release.

## Documentation and project controls

- [Masterplan](MASTERPLAN.md)
- [Roadmap](ROADMAP.md)
- [Project checklist](CHECKLIST.md)
- [Architecture design](docs/superpowers/specs/2026-12-28-quanti-fi-design.md)
- [Tax profile and calculation context design](docs/superpowers/specs/2026-12-28-tax-profile-context-design.md)
- [Formula coverage catalogue](docs/FORMULA_CATALOG.md)
- [Financial formula research](docs/research/FORMULA_RESEARCH.md)
- [Research source register](docs/research/SOURCE_REGISTER.md)
- [Implementation plan](docs/superpowers/plans/2026-12-28-quanti-fi-implementation-plan.md)

## Package setup

~~~sh
npm install
~~~

| Command | Purpose |
|---|---|
| npm run typecheck | Strict TypeScript validation |
| npm test | Run Vitest |
| npm run build | Clean and compile ESM JavaScript and declarations |
| npm run verify:package | Verify root/domain/tax/utils export targets |
| npm run check | Run the complete validation sequence |

## Public entrypoints

The package provides the root entrypoint, 18 formula-domain subpaths, /tax, and /utils. The tax engine requires an explicit application and never infers a date, jurisdiction, rate, or taxable base. For example:

~~~ts
import { QuantiFi, Pricing, Tax, TaxContext, TaxProfile } from "@thezelijah/quanti-fi";
import { Pricing as PricingDomain } from "@thezelijah/quanti-fi/pricing";
import { Tax as TaxDomain } from "@thezelijah/quanti-fi/tax";
import { MajikMoney } from "@thezelijah/majik-money";

const profile = TaxProfile.create({
  id: "business-default",
  name: "Business Default",
  rules: [{
    id: "sales-tax",
    version: "v1",
    calculation: { kind: "percentage", rate: "0.075" },
    treatment: "additive",
  }],
});
const context = TaxContext.create({ profile, defaultEffectiveDate: "2026-06-01" });
const taxResult = Tax.calculate({
  taxableBase: MajikMoney.fromMajor("1000", "USD"),
  application: { context, ruleId: "sales-tax" },
});
import { CashFlowSeries, parseDateOnly, nominalToEffectiveAnnual } from "@thezelijah/quanti-fi";
import { buildPayload, upgradePayload } from "@thezelijah/quanti-fi/utils";
~~~

The classes in the initial domain scaffold are placeholders with no formula methods. Their purpose is to establish module boundaries and stable export paths; they must not be treated as implemented formula APIs.

## Design principles

- One cohesive SDK with independent, tree-shakeable domain entrypoints.
- A strongly typed static façade for every financial domain.
- Shared, reusable, pure implementation primitives under src/core.
- MajikMoney for every currency-bearing value; no competing Money abstraction.
- Decimal arithmetic for financial scalar calculations and explicit numerical policies.
- Strict TypeScript, no explicit or inferred any, and JSDoc for all public APIs.
- Explicit formulas, units, assumptions, conventions, and rounding behavior.
- Immutable caller-defined tax profiles and calculation contexts; no global tax configuration or implicit statutory defaults.

## Planned domains

Basic financial mathematics, time value of money, loans and credit, accounting, business finance, pricing, cost accounting, startup finance, SaaS economics, corporate finance, valuation, investment mathematics, equity markets, fixed income, derivatives, portfolio management, quantitative analysis, and risk management.

Tax is a cross-cutting calculation capability, not a nineteenth formula domain. Its initial percentage/progressive engine does not include statutory rate tables, tax filing, composite/cascading rules, or automatic tax treatment. See the [formula catalogue](docs/FORMULA_CATALOG.md) and [tax design](docs/superpowers/specs/2026-12-28-tax-profile-context-design.md).

## Ecosystem relationship

QuantiFi depends on Majik Money and is intended to be a lower-level calculation dependency for Majik Product, Majik Service, Majik Subscription, and other Majikah SDKs. It must not depend on those higher-level product or service libraries.

## Current limitations

The core package does not fetch live market data, connect to brokerages, process payments, maintain an accounting ledger, file taxes, or make investment recommendations. QuantiFi computes from explicit inputs supplied by the caller; data acquisition and application workflows belong in consuming applications or optional adapters.
