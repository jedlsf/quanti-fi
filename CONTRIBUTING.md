# Contributing to QuantiFi

Thank you for helping improve QuantiFi. Contributions should keep the package accurate, predictable, well-tested, and easy for JavaScript and TypeScript developers to use.

## Before you start

QuantiFi is an ESM TypeScript package. Use a supported Node.js version:

- Node.js 22.12 or newer within the 22.x line
- Node.js 24.x
- Node.js 26 or newer

Clone the repository, install the exact dependency tree from `package-lock.json`, and run the complete check:

```sh
git clone https://github.com/jedlsf/quanti-fi.git
cd quanti-fi
npm ci
npm run check
```

## Making a change

1. Keep general-purpose calculations in the shared core rather than duplicating them in a domain.
2. Use `MajikMoney` for currency values and QuantiFi's isolated Decimal context for financial scalar calculations.
3. Make units, rates, periods, dates, rounding, and model assumptions explicit.
4. Validate untrusted inputs and bound collections, allocations, recursion, and computational work.
5. Keep public APIs strongly typed and avoid inferred or explicit `any`.
6. Add tests for normal results, edge cases, invalid inputs, and adversarial inputs where relevant.
7. Add JSDoc to every exported declaration and public method. Explain what the method calculates, its units and assumptions, its parameters, and its result.
8. Update the public documentation when a method, type, export path, convention, or limitation changes.

Do not add a dependency on a higher-level Majikah product or industry engine. The dependency direction must remain one-way.

The formula-catalogue generator, typecheck, and build use the same TypeScript package declared in `devDependencies`. The generator imports the JavaScript Compiler API from `typescript`, while npm scripts resolve the matching local `tsc` executable. Keep TypeScript as the single compiler dependency; do not add a compiler alias or a second TypeScript installation.

## Tests and checks

Run the narrow test file while developing, then run the full check before opening a pull request:

```sh
npm run typecheck
npm test
npm run build
npm run verify:package
npm run verify:architecture
npm run examples
npm run check
```

`npm run check` runs the package's full validation sequence. Include the actual command output or clearly state what could not be run. A test file existing is not evidence that it passes.

## Pull requests

Please include:

- A summary of the problem and the change.
- The public API or behavior affected.
- Tests added or updated.
- The verification commands you ran and their results.
- Any compatibility, numerical, security, or documentation considerations.

Keep unrelated refactors out of a focused change. Do not commit `dist`, local credentials, personal environment files, or generated artifacts.

## Reporting bugs

For calculation issues, include a minimal reproducible input, the observed result, the expected result, and the relevant units or conventions. Do not include private customer data, credentials, or confidential financial records in an issue.
