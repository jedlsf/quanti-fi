# QuantiFi

[![Developed by Zelijah](https://img.shields.io/badge/Developed%20by-Zelijah-red?logo=github&logoColor=white&style=for-the-badge)](https://thezelijah.world) ![GitHub Sponsors](https://img.shields.io/github/sponsors/jedlsf?style=for-the-badge&label=Sponsors&link=https%3A%2F%2Fgithub.com%2Fsponsors%2Fjedlsf)

![npm](https://img.shields.io/npm/v/@thezelijah/quanti-fi) ![npm downloads](https://img.shields.io/npm/dm/@thezelijah/quanti-fi) [![Socket Badge](https://badge.socket.dev/npm/package/@thezelijah/quanti-fi)](https://badge.socket.dev/npm/package/@thezelijah/quanti-fi) [![License](https://img.shields.io/badge/License-Apache_2.0-blue.svg)](https://opensource.org/licenses/Apache-2.0) ![TypeScript](https://img.shields.io/badge/TypeScript-Ready-blue)

**QuantiFi** is a TypeScript library for reusable mathematics, numerical methods, quantitative finance, and business-finance calculations. It provides shared calculation primitives and explicit formula APIs that application developers can use without rebuilding common mathematics in every product.

- **Package:** `@thezelijah/quanti-fi`
- **Language:** TypeScript
- **Module format:** ESM
- **Currency values:** `@thezelijah/majik-money`
- **Numerical calculations:** isolated Decimal context

QuantiFi is designed as a calculation library. It works with the inputs and assumptions supplied by your application; it does not manage business records, fetch market data, or choose financial policy for you.

<img width="340" height="227" alt="Thats my quant my math specialist!" src="https://github.com/user-attachments/assets/b52fc385-7a6c-4f06-a00a-96bf11d69fa6" />


[![Click here for the full API reference](https://img.shields.io/badge/Click_here_for_the_full_API_reference-EA7F05?style=for-the-badge)](./API_REFERENCE.md)

---

## Install

Requires Node.js `^22.12.0 || ^24.0.0 || >=26.0.0`.

```sh
npm install @thezelijah/quanti-fi @thezelijah/majik-money
```

See the [Installation Guide](INSTALLATION_GUIDE.md) for a copy-ready example and setup notes.

### Command line

Run QuantiFi directly with npm or install its executables globally:

```sh
npx --yes @thezelijah/quanti-fi --help
npm install --global @thezelijah/quanti-fi
quantifi domains
quantifi basic-finance ratio --numerator 12 --denominator 4
```

The CLI exposes the package calculation surface, supports human-readable output and raw JSON, and is documented in the [CLI Guide](CLI_README.md).

## Quick start

This JavaScript ESM example calculates an allocated unit cost and then applies a cost-plus markup.

```js
import { CostAccounting, Pricing } from "@thezelijah/quanti-fi";
import { MajikMoney } from "@thezelijah/majik-money";

const php = (amount) => MajikMoney.fromMajor(amount, "PHP");

const unitCost = CostAccounting.allocatedCostPerUnit({
  directCosts: [php("6000"), php("2000")],
  allocatedOverhead: php("2000"),
  units: "1000",
});

const quote = Pricing.costPlusPrice({
  unitCost,
  markupRate: "0.4",
});

console.log({
  unitCost: unitCost.toMajorDecimal().toString(),
  suggestedUnitPrice: quote.unitPrice.toMajorDecimal().toString(),
});
```

Save this as `index.mjs` and run it with `node index.mjs`.

## What it includes

**Financial and professional calculations**
- Basic finance and time value of money
- Loans, credit, amortization, and accounting calculations
- Business finance, pricing, and cost accounting
- Startup finance, SaaS economics, and corporate finance
- Investment, equity markets, valuation, and fixed income
- Derivatives, portfolio management, quantitative analysis, and risk management
- A caller-configured tax calculation capability

**Reusable mathematical foundations**
- Decimal normalization and numerical validation
- Statistics, probability, vectors, and matrices
- Units and dimensional analysis
- Numerical differentiation, integration, interpolation, curves, and optimization
- Date calculations, day-count conventions, rates, and cash-flow series
- Arithmetic, algebra, combinatorics, number theory, geometry, and trigonometry

## Documentation

| Document | What it covers |
|---|---|
| [Installation Guide](INSTALLATION_GUIDE.md) | Install the package and use it in a real project |
| [CLI Guide](CLI_README.md) | Run financial and mathematical calculations from a terminal |
| [API Reference](API_REFERENCE.md) | Public entrypoints, API conventions, and error handling |
| [Formula Catalogue](docs/FORMULA_CATALOG.md) | Formula coverage, inputs, outputs, and calculation notes |
| [Architecture](docs/architecture/UNIVERSAL_MATHEMATICAL_SDK.md) | Package layers, numerical policy, and dependency direction |
| [Professional Coverage Matrix](docs/architecture/PROFESSIONAL_COVERAGE_MATRIX.md) | Current professional formula coverage and limitations |
| [Examples](examples/README.md) | Runnable consumer-side examples |
| [Contributing](CONTRIBUTING.md) | Local setup, code standards, and pull requests |
| [Security](SECURITY.md) | Security reporting and implemented resource boundaries |

Additional research notes and source references are indexed in [the documentation guide](docs/README.md).

## Important conventions

- Use `MajikMoney` for every currency-bearing input and result.
- Supply rates as decimal fractions: `"0.05"` means five percent.
- Prefer decimal strings for financial scalar inputs when exact decimal representation matters.
- Supply dates, day-count conventions, periods, units, and model assumptions explicitly.
- Physical quantities and currency amounts are separate types of values.
- Read the method-level JSDoc for each formula's assumptions, limits, and return type.

## What QuantiFi does not do

QuantiFi does not retrieve live prices or economic data, connect to brokers, execute trades, process payments, maintain an accounting ledger, file tax returns, or provide legal, accounting, tax, or investment advice. It does not automatically decide which accounting standard, tax rule, yield convention, or business assumption applies. Your application must supply the relevant inputs and policies.

## Development checks

For contributors working from a repository checkout:

```sh
npm install
npm run check
```

The complete check runs TypeScript validation, unit and integration tests, a build, package-export verification, dependency-direction verification, and the runnable examples. See [Contributing](CONTRIBUTING.md).

## Contributing

Contributions are welcome. Start with [CONTRIBUTING.md](./CONTRIBUTING.md) for the development setup and pull-request process. Please report security vulnerabilities using the private process in [SECURITY.md](./SECURITY.md), not a public issue.

---

## License

QuantiFi is distributed under the [Apache License 2.0](LICENSE).

---

## Author

Developed by **Josef Elijah Fabian (Zelijah)** | [Majikah Solutions OPC](https://majikah.solutions/about)

- **Developer**: [Josef Elijah Fabian](https://github.com/jedlsf)
- **GitHub**: [https://github.com/jedlsf](https://github.com/jedlsf)
- **Project Repository**: [https://github.com/jedlsf/quanti-fi](https://github.com/jedlsf/quanti-fi)

---

## Contact

- **Business Email**: [business@majikah.solutions](mailto:business@majikah.solutions)
- **Official Website**: [https://www.thezelijah.world](https://www.thezelijah.world)
- **Majikah Ecosystem**: [https://majikah.solutions](https://majikah.solutions)

## Machine-readable formula catalogue

The package exports a generated, immutable formula catalogue through `@thezelijah/quanti-fi/catalog` and `QuantiFi.Catalog`. It describes formula identity, domains, public method references, parameter/result shapes, assumptions, conventions, source IDs, and implementation/validation status. It is metadata only; QuantiFi continues to own and execute every calculation.

See [Formula Catalogue API Architecture](docs/architecture/FORMULA_CATALOG_API.md) and [API Reference](API_REFERENCE.md).

## Machine-readable formula catalogue

The package exports a generated, immutable formula catalogue through `@thezelijah/quanti-fi/catalog` and `QuantiFi.Catalog`. It describes formula identity, domains, public API references, parameter/result shapes, assumptions, conventions, source IDs, and implementation/validation status. It is metadata only; QuantiFi continues to own and execute every calculation.

See [Formula Catalogue API Architecture](docs/architecture/FORMULA_CATALOG_API.md) and [API Reference](API_REFERENCE.md).
