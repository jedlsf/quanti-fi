# API Reference

This document describes the public package surface and the conventions shared across QuantiFi. It complements the method-level JSDoc in the TypeScript source and generated declaration files. For formula-by-formula coverage and notes, see the [Formula Catalogue](docs/FORMULA_CATALOG.md).

## Package format

- Package: `@thezelijah/quanti-fi`
- Module format: ESM
- Type declarations: shipped with the package build
- Node.js: `^22.12.0 || ^24.0.0 || >=26.0.0`
- Currency abstraction: `@thezelijah/majik-money`

Use the package root or one of the documented subpaths below. Internal `src/**` files are not public import paths.

## Main entrypoint

The package root exports the named public APIs and the `QuantiFi` static façade.

```ts
import {
  QuantiFi,
  BasicFinance,
  TimeValueOfMoney,
  CostAccounting,
  Pricing,
  Tax,
  TaxContext,
  TaxProfile,
  QuantiFiError,
} from "@thezelijah/quanti-fi";
```

`QuantiFi` exposes readonly namespaces for these financial domains:

- `BasicFinance`
- `TimeValueOfMoney`
- `LoansAndCredit`
- `Accounting`
- `BusinessFinance`
- `Pricing`
- `CostAccounting`
- `StartupFinance`
- `SaaSEconomics`
- `CorporateFinance`
- `Valuation`
- `Investment`
- `EquityMarkets`
- `FixedIncome`
- `Derivatives`
- `PortfolioManagement`
- `QuantitativeAnalysis`
- `RiskManagement`

It also exposes readonly references to the shared mathematical namespaces: `Numeric`, `Statistics`, `Probability`, `LinearAlgebra`, `Solvers`, `Units`, `Calculus`, `Interpolation`, `Optimization`, `Curves`, `Dates`, `Rates`, `CashFlow`, `Modeling`, `Arithmetic`, `Algebra`, `Combinatorics`, `NumberTheory`, `Geometry`, and `Trigonometry`.

The tax capability is available as `Tax`, `TaxProfile`, and `TaxContext`. It is cross-cutting rather than a nineteenth financial formula domain.

## Public subpaths

Import only from these explicit package entrypoints.

### Financial domains

| Import path | Main façade |
|---|---|
| `@thezelijah/quanti-fi/basic-finance` | `BasicFinance` |
| `@thezelijah/quanti-fi/time-value` | `TimeValueOfMoney` |
| `@thezelijah/quanti-fi/loans-credit` | `LoansAndCredit` |
| `@thezelijah/quanti-fi/accounting` | `Accounting` |
| `@thezelijah/quanti-fi/business-finance` | `BusinessFinance` |
| `@thezelijah/quanti-fi/pricing` | `Pricing` |
| `@thezelijah/quanti-fi/cost-accounting` | `CostAccounting` |
| `@thezelijah/quanti-fi/startup-finance` | `StartupFinance` |
| `@thezelijah/quanti-fi/saas-economics` | `SaaSEconomics` |
| `@thezelijah/quanti-fi/corporate-finance` | `CorporateFinance` |
| `@thezelijah/quanti-fi/valuation` | `Valuation` |
| `@thezelijah/quanti-fi/investment` | `Investment` |
| `@thezelijah/quanti-fi/equity-markets` | `EquityMarkets` |
| `@thezelijah/quanti-fi/fixed-income` | `FixedIncome` |
| `@thezelijah/quanti-fi/derivatives` | `Derivatives` |
| `@thezelijah/quanti-fi/portfolio-management` | `PortfolioManagement` |
| `@thezelijah/quanti-fi/quantitative-analysis` | `QuantitativeAnalysis` |
| `@thezelijah/quanti-fi/risk-management` | `RiskManagement` |

### Shared foundations and utilities

| Import path | Purpose |
|---|---|
| `@thezelijah/quanti-fi/numeric` | Decimal input normalization, Decimal context, and money adapters |
| `@thezelijah/quanti-fi/statistics` | Descriptive and paired-sample statistics |
| `@thezelijah/quanti-fi/probability` | Probability distributions and quantiles |
| `@thezelijah/quanti-fi/linear-algebra` | Vector and matrix operations |
| `@thezelijah/quanti-fi/solvers` | Root finding and convergence diagnostics |
| `@thezelijah/quanti-fi/units` | Unit definitions, dimensions, and quantity conversions |
| `@thezelijah/quanti-fi/calculus` | Numerical differentiation and integration |
| `@thezelijah/quanti-fi/interpolation` | Linear and log-linear interpolation |
| `@thezelijah/quanti-fi/optimization` | Bounded scalar optimization |
| `@thezelijah/quanti-fi/curves` | Generic immutable curves |
| `@thezelijah/quanti-fi/dates` | Date-only arithmetic and day-count conventions |
| `@thezelijah/quanti-fi/rates` | Rate conversions, compounding, and general rate calculations |
| `@thezelijah/quanti-fi/cash-flow` | Cash-flow inputs, immutable series, and aggregation |
| `@thezelijah/quanti-fi/modeling` | Assumptions, forecasts, periods, and scenarios |
| `@thezelijah/quanti-fi/arithmetic` | Real arithmetic and elementary functions |
| `@thezelijah/quanti-fi/algebra` | Polynomial and equation operations |
| `@thezelijah/quanti-fi/combinatorics` | Factorials, permutations, and combinations |
| `@thezelijah/quanti-fi/number-theory` | Divisibility, modular arithmetic, and integer sequences |
| `@thezelijah/quanti-fi/geometry` | Planar and solid geometry calculations |
| `@thezelijah/quanti-fi/trigonometry` | Trigonometric functions and triangle relations |
| `@thezelijah/quanti-fi/tax` | Caller-defined tax profiles, rules, and calculations |
| `@thezelijah/quanti-fi/utils` | Versioned payload, inspection, migration, and factory utilities |

Each entrypoint exports its own documented functions and types. The root entrypoint re-exports the public API for applications that prefer one import.

## Calculation conventions

### Currency

Currency-bearing values use `MajikMoney`. Create monetary values with `MajikMoney` and pass them to QuantiFi; do not pass JavaScript numbers where a currency value is required. Currency conversion is never inferred.

```ts
import { MajikMoney } from "@thezelijah/majik-money";
import { BasicFinance } from "@thezelijah/quanti-fi/basic-finance";

const principal = MajikMoney.fromMajor("1000", "PHP");
const interest = BasicFinance.percentageOf(principal, "0.05");
```

### Decimal values and rates

Financial scalar inputs accept the declared `DecimalInput` type. Decimal strings are recommended where exact decimal representation matters. Rates are decimal fractions: `"0.05"` means 5%, not 0.05%.

QuantiFi uses its isolated Decimal context for scalar calculations. Convert a decimal result to a string for display or serialization rather than relying on implicit JavaScript number conversion.

### Dates, periods, and cash flows

Use explicit date strings and day-count conventions for dated calculations. Periodic and date-based cash-flow timelines are separate; do not mix them in one `CashFlowSeries`. Cash-flow amounts are signed: positive values are inflows and negative values are outflows.

### Units

Physical quantities use explicit unit definitions and dimension vectors. They are not currency values. QuantiFi does not infer an exchange rate from a unit conversion.

### Tax

Tax calculations require a caller-owned profile, versioned rules, and an explicit selection context. The package does not ship statutory rate tables or silently select a jurisdiction's tax treatment.

## Errors

Input and calculation errors are reported as `QuantiFiError` instances. The `code` property is a stable machine-readable discriminator; `message` is intended for people and `context` provides structured diagnostics.

The current error-code union includes:

- Input and numerical errors: `INVALID_ARGUMENT`, `INVALID_NUMBER`, `NON_FINITE_NUMBER`, `RESOURCE_LIMIT_EXCEEDED`, `DIVISION_BY_ZERO`, `INVALID_PERIOD`, and `INVALID_DATE`.
- Currency and matrix errors: `CURRENCY_MISMATCH`, `EMPTY_COLLECTION`, `INVALID_MATRIX`, `NOT_POSITIVE_DEFINITE`, and `SINGULAR_MATRIX`.
- Solver errors: `INVALID_BRACKET`.
- Payload and migration errors: `INVALID_PAYLOAD`, `UNKNOWN_PAYLOAD_KIND`, `UNSUPPORTED_PAYLOAD_VERSION`, `MIGRATION_NOT_FOUND`, `AMBIGUOUS_MIGRATION`, and `MIGRATION_FAILED`.
- Tax errors: `INVALID_TAX_PROFILE`, `INVALID_TAX_RULE`, `INVALID_TAX_CONTEXT`, `INVALID_TAX_APPLICATION`, `TAX_RULE_NOT_FOUND`, `TAX_RULE_AMBIGUOUS`, `TAX_EFFECTIVE_DATE_REQUIRED`, and `UNSUPPORTED_TAX_BASE`.

## Resource limits

Inputs and expensive operations are bounded to reduce accidental or malicious resource exhaustion. Limits include decimal representation length, exponent range, exact BigInt bit length, collection sizes, matrix dimensions, solver work, payload size and depth, and domain-specific schedule or evaluation budgets. See [Security](SECURITY.md) for a summary and the implementation's JSDoc/constants for the exact limits.

## Canonical API details

For exact method signatures, parameter documentation, return types, and formula-specific assumptions, use editor IntelliSense or inspect the JSDoc on the exported declarations in `src/core`. The build emits TypeScript declaration files from these contracts. The [Formula Catalogue](docs/FORMULA_CATALOG.md) provides the broader formula-by-formula coverage index.


## Command-line interface

The package exposes the Commander CLI through the `quanti-fi` and `quantifi` binaries and the `@thezelijah/quanti-fi/cli` ESM subpath. The CLI discovers callable operations from the public `QuantiFi` façade and package-root exports. Its public program builders are `createProgram()` and `runProgram()`, which are useful for embedding and tests. See [CLI_README.md](CLI_README.md) for syntax, input conventions, output formats, and examples.

## Formula catalogue API

QuantiFi exposes a generated, immutable formula catalogue through the package root and the `@thezelijah/quanti-fi/catalog` subpath.

The catalogue is metadata, not an executable dispatch registry. It identifies formula IDs, domains, public API references, parameter and result types, assumptions, conventions, source references, implementation status, validation status, and the shape of operations that may require a consumer-owned adapter. It never exports function objects or invokes formulas.

```ts
import {
  getFormulaCatalog,
  getFormulaDescriptor,
  listFormulaCatalog,
  listFormulaDomains,
  searchFormulaCatalog,
  getFormulaCatalogStats,
} from "@thezelijah/quanti-fi/catalog";

const cagr = getFormulaDescriptor("BF.CAGR");
const financeFormulas = listFormulaCatalog({ domainId: "basic-finance" });
const matches = searchFormulaCatalog("annual growth");
const domains = listFormulaDomains();
const stats = getFormulaCatalogStats();
```

### Public functions

| Function | Purpose |
|---|---|
| `getFormulaCatalog()` | Returns the immutable catalogue snapshot. |
| `getFormulaDescriptor(id)` | Finds a formula descriptor by stable formula ID. |
| `listFormulaCatalog(options?)` | Lists descriptors with optional domain, implementation, validation, and compatibility filters. |
| `searchFormulaCatalog(query, options?)` | Case-insensitive search over IDs, names, summaries, domains, API references, and source IDs. |
| `listFormulaDomains()` | Lists financial domains, mathematical foundations, and the cross-cutting Tax capability with formula counts. |
| `getFormulaCatalogStats()` | Returns the schema version and aggregate catalogue counts. |

### Generated metadata lifecycle

`docs/FORMULA_CATALOG.md` remains the human-maintained formula scope and convention source. The build-time generator reads that catalogue and the actual TypeScript declarations/JSDoc, then emits a static TypeScript snapshot. Markdown is never parsed at runtime. Use `npm run catalog:generate` after editing formula documentation or public APIs; `npm run catalog:check` verifies that the generated snapshot is current.

The generated snapshot is produced before typecheck, unit tests, and builds through npm lifecycle hooks. Consumers import the published package; they do not need the generator or repository Markdown.

### Type and serialization metadata

- Decimal inputs and outputs use a decimal-string wire representation.
- `MajikMoney` uses an explicit amount string and currency code.
- `bigint` uses a base-10 integer string.
- Dates use explicit ISO representations.
- Nested structured types are described recursively within bounded depth/property limits.
- Callback signatures, opaque class instances, unresolved references, and unsupported shapes are marked as requiring a specialized adapter or unsupported; they are not advertised as directly JSON-compatible.

Formula implementation status and validation status are separate. An implemented formula is not automatically marked validated. The catalogue does not imply accounting-standard, tax, or regulatory certification.

## Formula catalogue API

QuantiFi exposes a generated, immutable formula catalogue through the package root and the `@thezelijah/quanti-fi/catalog` subpath.

The catalogue is metadata, not an executable dispatch registry. It identifies formula IDs, domains, public API references, parameter and result types, assumptions, conventions, source references, implementation status, validation status, and operation wire compatibility. It never exports function objects or invokes formulas.

```ts
import {
  getFormulaCatalog,
  getFormulaDescriptor,
  listFormulaCatalog,
  listFormulaDomains,
  searchFormulaCatalog,
  getFormulaCatalogStats,
} from "@thezelijah/quanti-fi/catalog";

const cagr = getFormulaDescriptor("BF.CAGR");
const financeFormulas = listFormulaCatalog({ domainId: "basic-finance" });
const matches = searchFormulaCatalog("annual growth");
const domains = listFormulaDomains();
const stats = getFormulaCatalogStats();
```

### Public functions

| Function | Purpose |
|---|---|
| `getFormulaCatalog()` | Returns the immutable catalogue snapshot. |
| `getFormulaDescriptor(id)` | Finds a descriptor by its stable formula ID. |
| `listFormulaCatalog(options?)` | Filters by domain, implementation, validation, and compatibility. |
| `searchFormulaCatalog(query, options?)` | Searches IDs, names, descriptions, domains, API references, and source IDs. |
| `listFormulaDomains()` | Lists financial domains, mathematical foundations, and Tax with formula counts. |
| `getFormulaCatalogStats()` | Returns schema version and aggregate counts. |

### Generated metadata lifecycle

`docs/FORMULA_CATALOG.md` remains the human-maintained source for formula scope, IDs, descriptions, conventions, and research references. The build-time generator reads that document and actual TypeScript declarations/JSDoc, then emits a static TypeScript snapshot. Markdown is never parsed at runtime.

Run `npm run catalog:generate` after editing formula documentation or public APIs. Run `npm run catalog:check` to verify that generated output is current. The generated file is recreated before typecheck, Vitest, and build through npm lifecycle hooks; consumers of the published package do not need the repository Markdown or generator.

### Type and serialization metadata

- Decimal inputs and outputs use decimal-string representations.
- `MajikMoney` uses an amount string and explicit currency code.
- `bigint` uses a base-10 integer string.
- Dates use explicit ISO representations.
- Nested structures are described recursively within bounded depth/property limits.
- Callback signatures, opaque class instances, unresolved references, and unsupported shapes are marked as requiring a specialized adapter or unsupported.

Implementation and validation status are independent. An implemented method is not automatically validated. The catalogue does not imply accounting-standard, tax, or regulatory certification.

### TypeScript compiler compatibility

The build-time declaration generator uses the TypeScript 6.0.2 Compiler API via the `typescript-compiler-api` npm alias. The package's normal compiler/typecheck remains TypeScript 7.1.2; npm scripts invoke that compiler through `node_modules/typescript/bin/tsc` directly. This keeps the generator's required legacy compiler API separate from the project's native compiler.
