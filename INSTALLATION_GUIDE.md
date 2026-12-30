# Installation Guide

This guide shows how to add QuantiFi to an existing JavaScript or TypeScript application. You do not need to understand the library's internal numerical implementation to use its public calculation methods.

## 1. Check your Node.js version

QuantiFi supports the Node.js versions declared in the package metadata:

- Node.js 22.12.x and later 22.x releases
- Node.js 24.x
- Node.js 26 and later

Check your installed version:

```sh
node --version
npm --version
```

## 2. Install QuantiFi

Install QuantiFi and Majik Money:

```sh
npm install @thezelijah/quanti-fi @thezelijah/majik-money
```

QuantiFi uses Majik Money for currency amounts. Installing it directly lets your application create money values and pass them to QuantiFi methods.

## 3. Create your first calculation

Create a file named `index.mjs`:

```js
import { CostAccounting, Pricing } from "@thezelijah/quanti-fi";
import { MajikMoney } from "@thezelijah/majik-money";

// Create PHP amounts using decimal strings.
const php = (amount) => MajikMoney.fromMajor(amount, "PHP");

// Add direct costs and allocated overhead, then divide by the unit count.
const unitCost = CostAccounting.allocatedCostPerUnit({
  directCosts: [php("6000"), php("2000")],
  allocatedOverhead: php("2000"),
  units: "1000",
});

// Apply a 40% markup to the calculated unit cost.
const quote = Pricing.costPlusPrice({
  unitCost,
  markupRate: "0.4",
});

console.log("Unit cost:", unitCost.toMajorDecimal().toString(), "PHP");
console.log("Suggested unit price:", quote.unitPrice.toMajorDecimal().toString(), "PHP");
```

Run the file:

```sh
node index.mjs
```

This example uses the same public methods as the repository's [commerce integration example](examples/commerce-product-service.mjs).

## 4. Choose the import style

You can import several calculation domains from the package root:

```ts
import { BasicFinance, Pricing, TimeValueOfMoney } from "@thezelijah/quanti-fi";
```

Or import only the domain you need:

```ts
import { Pricing } from "@thezelijah/quanti-fi/pricing";
import { TimeValueOfMoney } from "@thezelijah/quanti-fi/time-value";
```

The package also provides reusable mathematical entrypoints such as `/numeric`, `/statistics`, `/probability`, `/linear-algebra`, `/units`, `/calculus`, `/interpolation`, `/optimization`, `/curves`, `/dates`, `/rates`, and `/cash-flow`. See the complete list in the [API Reference](API_REFERENCE.md).

Use the documented package entrypoints. Do not import files directly from internal `src/core/**` paths.

## 5. Understand the input conventions

### Money

Use `MajikMoney` for values that represent currency. Create amounts with decimal strings where possible:

```ts
import { MajikMoney } from "@thezelijah/majik-money";

const revenue = MajikMoney.fromMajor("125000.50", "PHP");
```

Do not replace money values with a plain number. QuantiFi checks currencies where a calculation combines multiple monetary values and does not guess a conversion rate.

### Rates and percentages

Rates are decimal fractions. For example:

- `"0.05"` means 5%.
- `"0.125"` means 12.5%.
- `"1"` means 100%.

Use decimal strings for rates and other high-precision financial scalar inputs. A method's JSDoc describes whether a rate is annual, per-period, continuous, or otherwise defined.

### Dates and time

Dated formulas require explicit date strings and, where applicable, a day-count convention. Period-based formulas use explicit period values. The library does not silently choose a convention based on a country or instrument.

### Physical units

The units module handles physical dimensions and units. It is separate from currency and does not perform foreign-exchange conversion.

## 6. Use TypeScript

QuantiFi includes declaration files in its package build, so your TypeScript editor can provide types and JSDoc as you write code.

The same installation and imports work in TypeScript:

```ts
import { Pricing, type DecimalInput } from "@thezelijah/quanti-fi";
import { MajikMoney } from "@thezelijah/majik-money";

const unitCost = MajikMoney.fromMajor("80", "PHP");
const markup: DecimalInput = "0.25";

const result = Pricing.costPlusPrice({
  unitCost,
  markupRate: markup,
});

console.log(result.unitPrice.toMajorDecimal().toString());
```

Use an ESM-compatible TypeScript build configuration in your application. QuantiFi's public package paths are defined in `package.json` and provide both JavaScript and TypeScript declaration targets.

## 7. Handle calculation errors

Invalid input, currency mismatches, unsupported dates, and exceeded resource limits are reported through typed errors. You can inspect the error code:

```ts
import { QuantiFiError } from "@thezelijah/quanti-fi";

try {
  // Call a QuantiFi calculation here.
} catch (error) {
  if (error instanceof QuantiFiError) {
    console.error(error.code, error.message, error.context);
  } else {
    throw error;
  }
}
```

Do not treat a successful calculation as proof that the assumptions or source data are correct. Validate inputs in your application and review formulas against the conventions that apply to your use case.

## More examples

- [Finance and accounting](examples/finance-accounting.mjs)
- [Commerce, costing, and pricing](examples/commerce-product-service.mjs)
- [Subscription and SaaS economics](examples/subscription-saas.mjs)
- [Investment and quantitative calculations](examples/investment-quantitative.mjs)
- [API Reference](API_REFERENCE.md)


## Use QuantiFi from a terminal

You can execute the library's calculations without writing a JavaScript file. Run directly with npm:

```sh
npx --yes @thezelijah/quanti-fi --help
npx --yes @thezelijah/quanti-fi domains
npx --yes @thezelijah/quanti-fi basic-finance ratio --numerator 12 --denominator 4
```

Or install the package globally and use the `quantifi` command:

```sh
npm install --global @thezelijah/quanti-fi
quantifi --help
quantifi operations risk-management
```

The CLI uses the same exported calculation methods as the SDK, supports JSON input files and command-line parameters, and can return human-readable output, raw JSON, or both on separate output streams. Currency inputs can be supplied using the tagged `$money` JSON form documented in [CLI_README.md](CLI_README.md).

Formula metadata can also be queried from the terminal without invoking a calculation:

```sh
quantifi catalog get-formula-descriptor --formula-id BF.CAGR --json
quantifi catalog search-formula-catalog --query "annual growth" --json
quantifi catalog get-formula-catalog-stats --json
```

The catalogue describes formulas and their public API/type metadata; it is not a dynamic formula executor. Use the owning domain command to perform a calculation.
