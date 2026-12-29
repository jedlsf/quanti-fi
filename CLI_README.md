# Command-line usage

## There is no standalone QuantiFi CLI

QuantiFi is published as a TypeScript/JavaScript library. The package does not currently install a `quanti-fi` executable, does not expose a `bin` entry, and does not provide an interactive command shell. Commands such as `npx quanti-fi` are therefore not part of the supported interface.

Use QuantiFi from a JavaScript or TypeScript program. The shortest route is to create an ESM file and run it with Node.js.

## Run a calculation from a script

Install the packages:

```sh
npm install @thezelijah/quanti-fi @thezelijah/majik-money
```

Create `example.mjs`:

```js
import { BasicFinance } from "@thezelijah/quanti-fi";
import { MajikMoney } from "@thezelijah/majik-money";

const startingAmount = MajikMoney.fromMajor("1000", "PHP");
const interest = BasicFinance.percentageOf(startingAmount, "0.05");

console.log(interest.toMajorDecimal().toString());
```

Run it:

```sh
node example.mjs
```

## Repository commands

The following npm scripts are for contributors working from the QuantiFi source repository. They are not commands installed by the published library.

| Command | Purpose |
|---|---|
| `npm run typecheck` | Check TypeScript types |
| `npm test` | Run the Vitest test suite |
| `npm run build` | Build JavaScript and declaration files |
| `npm run verify:package` | Check the package export map and build output |
| `npm run verify:architecture` | Check dependency direction |
| `npm run examples` | Run the consumer examples |
| `npm run check` | Run the complete validation sequence |

For installation details and more examples, see the [Installation Guide](INSTALLATION_GUIDE.md).
