# QuantiFi architecture

## Purpose

QuantiFi is a reusable mathematical and calculation library for JavaScript and TypeScript applications. Its current professional formula collection focuses on finance and business, while its numerical and mathematical foundations are designed for reuse across other fields.

QuantiFi is intentionally a library, not a stateful business application. It calculates from explicit values and assumptions supplied by the consuming application.

## Layer model

| Layer | Responsibility | Examples |
|---|---|---|
| Numerical primitives | Scalar representation, validation, precision, and error contracts | isolated Decimal context, decimal input handling, MajikMoney adapters |
| Universal mathematical foundations | General-purpose calculations independent of an industry workflow | units, calculus, interpolation, curves, statistics, probability, linear algebra, solvers, optimization |
| Reusable formula families | Common mathematical relationships reused by multiple domains | rates, growth, arithmetic, algebra, combinatorics, number theory, geometry, trigonometry |
| Professional formula domains | Calculations with domain-specific inputs, units, and assumptions | accounting, pricing, valuation, fixed income, derivatives, portfolio and risk calculations |
| Consuming applications | Business state, external data, workflows, and policy | accounting, commerce, investment, and subscription applications |

The dependency direction is one-way: consuming applications may depend on QuantiFi, but QuantiFi must not depend on those applications or higher-level SDKs.

## Public API structure

The package root exports the shared API. Explicit subpaths allow applications to import one domain or foundation at a time.

- **Financial domains:** basic finance, time value, loans and credit, accounting, business finance, pricing, cost accounting, startup finance, SaaS economics, corporate finance, valuation, investment, equity markets, fixed income, derivatives, portfolio management, quantitative analysis, and risk management.
- **Cross-cutting tax capability:** caller-owned profiles, versioned rules, calculation contexts, and explicit tax application.
- **Mathematical foundations:** numeric handling, statistics, probability, linear algebra, solvers, units, calculus, interpolation, optimization, curves, dates, rates, cash flows, modeling, arithmetic, algebra, combinatorics, number theory, geometry, and trigonometry.
- **Utilities:** versioned payload construction/parsing, inspection, migrations, and small factories.

The [API Reference](../../API_REFERENCE.md) lists the supported import paths. Internal source files are not part of the public package contract.

## Currency and physical measurement

All currency-bearing values use `@thezelijah/majik-money`. QuantiFi does not introduce a second money abstraction and does not infer foreign-exchange rates.

Physical quantities use explicit dimensions and unit definitions. A length, mass, or duration is not a currency value, and a unit conversion must not be treated as currency conversion.

## Numerical policy

- Financial scalar calculations use QuantiFi's isolated Decimal context, configured for 100 significant digits and half-even rounding.
- Decimal inputs can be provided as strings. Decimal strings are recommended for high-precision financial values.
- Rates, periods, units, and dates are explicit. A method must not silently assume a compounding frequency or day-count basis.
- Numerical algorithms expose their assumptions, bounds, and convergence information where relevant.
- Inputs, arrays, payloads, and computational work are bounded to reduce accidental or hostile resource exhaustion.
- Binary floating-point algorithms are used only where their numerical behavior is explicit and appropriate for the method.

## Design principles

1. Prefer small, reusable, deterministic functions over duplicated calculations.
2. Keep domain formulas separate from business workflows and external data acquisition.
3. Make units, sign conventions, dates, rates, and rounding explicit.
4. Use immutable snapshots where caller mutation could otherwise alter an in-progress calculation.
5. Document public APIs with JSDoc and verify them with focused tests.
6. Treat formula coverage as a documented scope, not as certification or proof of regulatory compliance.

## Boundaries

QuantiFi does not fetch market data, connect to brokerages, execute trades, process payments, maintain ledgers, file tax returns, select statutory tax rates, or provide legal/accounting/investment advice. It does not authenticate input data or provide cryptographic provenance. Those responsibilities belong to the application and its trusted data sources.

## Formula catalogue metadata layer

The package includes a metadata-only formula catalogue API. A build-time generator joins the human formula catalogue with actual TypeScript declarations and JSDoc. It is not a calculation layer or invocation registry. See [Formula Catalogue API Architecture](FORMULA_CATALOG_API.md).

## Command-line interface

The package includes a Commander CLI that discovers callable operations from the public `QuantiFi` façade and package-root exports. Each domain/foundation README identifies its CLI namespace and discovery commands. The CLI executes the same public calculation methods as SDK consumers; it does not implement a parallel formula layer. See [CLI Guide](../../CLI_README.md).
