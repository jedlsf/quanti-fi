# Repository instructions for coding agents

## Project purpose

QuantiFi is a TypeScript ESM calculation library. It provides reusable mathematical foundations and financial/business formula domains for higher-level applications and SDKs.

## Architecture rules

- Keep reusable, deterministic calculation logic in `src/core`.
- Preserve the one-way dependency direction: industry applications and higher-level SDKs may depend on QuantiFi; QuantiFi must not depend on those higher-level packages.
- Use `@thezelijah/majik-money` for all currency-bearing inputs and outputs. Do not introduce another money type or perform implicit currency conversion.
- Use the isolated QuantiFi Decimal context for financial scalar calculations. Do not mutate Decimal's global configuration.
- Keep physical units separate from currency.
- Require callers to supply conventions, dates, tax rules, assumptions, and market inputs. Do not add hidden defaults that imply policy.
- Avoid mutable global calculation state, unsafe coercion, unbounded collections, or unbounded numerical work.
- Preserve strict TypeScript. Do not introduce explicit or inferred `any`.

## Public API and documentation

- Add public exports only through intentional package entrypoints and the `package.json` export map. Do not encourage deep imports from internal source paths.
- Every exported class, type, interface, enum, function, and public method must have useful JSDoc. Document parameters, return values, units, conventions, assumptions, failure cases, and resource limits where relevant.
- Add property-level JSDoc to public object contracts when the field meaning is not self-evident.
- Keep README examples executable and aligned with the published API.
- Update `API_REFERENCE.md`, `INSTALLATION_GUIDE.md`, the formula catalogue, and architecture documentation when the public contract changes.
- Avoid phase trackers or private implementation plans in user-facing documentation.

## Tests and validation

Use focused tests for each changed contract, including invalid and adversarial inputs where applicable. Keep expected-value/reference tests for numerical formulas.

Run from the repository root:

```sh
npm run typecheck
npm test
npm run build
npm run verify:package
npm run verify:architecture
npm run examples
npm run check
```

Run `npm run check` before considering a change release-ready. Report any command that could not be executed; do not describe unexecuted tests as passing.

## Change discipline

Keep pull requests scoped and reviewable. Include a concise summary, compatibility notes, verification output, and relevant documentation updates. Do not commit credentials, local environment files, generated build output, or unrelated changes.
