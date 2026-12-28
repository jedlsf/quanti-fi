# QuantiFi

**QuantiFi** is a planned, modular TypeScript library for financial mathematics, quantitative finance, business finance, and financial modelling.

- **Package:** @thezelijah/quanti-fi
- **Language:** TypeScript
- **Runtime:** ESM
- **Money abstraction:** @thezelijah/majik-money
- **Numerical arithmetic:** decimal.js

> **Project status:** Architecture and implementation planning. The repository began empty; formula implementations have not yet been added.

## Design principles

- One cohesive SDK with independent, tree-shakeable domain entrypoints.
- A strongly typed static class for every financial domain.
- Shared, reusable, pure implementation primitives under src/core.
- MajikMoney for every currency-bearing value; no competing Money abstraction.
- Decimal arithmetic for financial scalar calculations and explicit numerical policies.
- Strict TypeScript, no explicit or inferred any, and JSDoc for all public APIs.
- Versioned, typed payload helpers under src/core/utils.
- Explicit formulas, units, assumptions, conventions, and rounding behavior.

## Documentation

- [Architecture design](docs/superpowers/specs/2026-12-28-quanti-fi-design.md)
- [Tax profile and calculation context design](docs/superpowers/specs/2026-12-28-tax-profile-context-design.md)
- [Implementation plan](docs/superpowers/plans/2026-12-28-quanti-fi-implementation-plan.md)
- [Roadmap](docs/ROADMAP.md)
- [Formula coverage catalogue](docs/FORMULA_CATALOG.md)
- [Financial formula research](docs/research/FORMULA_RESEARCH.md)
- [Research source register](docs/research/SOURCE_REGISTER.md)
- [Research design](docs/superpowers/specs/2026-12-28-financial-formula-research-design.md)
- [Research plan](docs/superpowers/plans/2026-12-28-financial-formula-research-plan.md)

## Planned usage

~~~ts
import { MajikMoney } from "@thezelijah/majik-money";
import { TimeValueOfMoney } from "@thezelijah/quanti-fi/time-value";

const cashFlows = [
  { period: 0, amount: MajikMoney.fromMajor("-100000", "PHP") },
  { period: 1, amount: MajikMoney.fromMajor("60000", "PHP") },
  { period: 2, amount: MajikMoney.fromMajor("60000", "PHP") },
];

const npv = TimeValueOfMoney.netPresentValue({
  cashFlows,
  discountRatePerPeriod: "0.10",
});
~~~

The example illustrates the intended API shape; it is not executable until the corresponding implementation phase is complete.

## Planned domains

Basic financial mathematics, time value of money, loans and credit, accounting, business finance, pricing, cost accounting, startup finance, SaaS economics, corporate finance, valuation, investment mathematics, equity markets, fixed income, derivatives, portfolio management, quantitative analysis, and risk management.

See the [formula catalogue](docs/FORMULA_CATALOG.md) for the complete scope and the [formula research guide](docs/research/FORMULA_RESEARCH.md) for equations, assumptions, convention decisions, and source references.

## Tax configuration (planned)

QuantiFi will provide reusable, immutable tax profiles and calculation contexts through the `@thezelijah/quanti-fi/tax` package subpath. Tax-aware formulas will accept an explicit tax application only where tax is mathematically relevant; no statutory rates, jurisdiction defaults, or global tax configuration will be assumed. See the [tax profile and calculation context design](docs/superpowers/specs/2026-12-28-tax-profile-context-design.md).

## Ecosystem relationship

QuantiFi depends on Majik Money and is intended to be a lower-level calculation dependency for Majik Product, Majik Service, Majik Subscription, and other Majikah SDKs. It must not depend on those higher-level product or service libraries.

## Current limitations

The core package will not fetch live market data, connect to brokerages, process payments, maintain an accounting ledger, file taxes, or make investment recommendations. QuantiFi computes from explicit inputs supplied by the caller; data acquisition and application workflows belong in consuming applications or optional adapters.
