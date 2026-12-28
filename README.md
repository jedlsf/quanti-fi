# QuantiFi

**QuantiFi** is a modular TypeScript library for financial mathematics, quantitative finance, business finance, and financial modelling.

- Package: @thezelijah/quanti-fi
- Language: TypeScript
- Runtime: ESM / NodeNext
- Money abstraction: @thezelijah/majik-money
- Numerical arithmetic: decimal.js

> Project status: Package foundation scaffold initialized. Public package, domain placeholders, and entrypoints are established; formula implementations are still pending.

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

The package will provide the root entrypoint, 18 formula-domain subpaths, /tax, and /utils. For example:

~~~ts
import { QuantiFi, Pricing, Tax, TaxContext, TaxProfile } from "@thezelijah/quanti-fi";
import { Pricing as PricingDomain } from "@thezelijah/quanti-fi/pricing";
import { Tax as TaxDomain } from "@thezelijah/quanti-fi/tax";
~~~

The classes in the initial scaffold are placeholders with no formula methods. Their purpose is to establish module boundaries and export paths; they must not be treated as implemented calculation APIs.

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

Tax is a cross-cutting calculation capability, not a nineteenth formula domain. See the [formula catalogue](docs/FORMULA_CATALOG.md) and [tax design](docs/superpowers/specs/2026-12-28-tax-profile-context-design.md).

## Ecosystem relationship

QuantiFi depends on Majik Money and is intended to be a lower-level calculation dependency for Majik Product, Majik Service, Majik Subscription, and other Majikah SDKs. It must not depend on those higher-level product or service libraries.

## Current limitations

The core package will not fetch live market data, connect to brokerages, process payments, maintain an accounting ledger, file taxes, or make investment recommendations. QuantiFi computes from explicit inputs supplied by the caller; data acquisition and application workflows belong in consuming applications or optional adapters.
