# QuantiFi Project Checklist

The Masterplan defines architecture and boundaries; ROADMAP.md defines delivery order; docs/FORMULA_CATALOG.md is the formula-level coverage register.

## Repository and package foundation

- [x] Establish public package identity @thezelijah/quanti-fi.
- [x] Initialize ESM package.json and explicit export map.
- [x] Add strict TypeScript, build, typecheck, Vitest, and package-verification configuration.
- [x] Create root and shared-core source barrels.
- [x] Create placeholder class and index.ts for all 18 formula domains.
- [x] Create cross-cutting tax and utility entrypoint scaffolds.
- [x] Add QuantiFi static façade and root named exports.
- [x] Add root project controls and pull-request template.
- [ ] Generate and commit package-lock.json after dependency installation.
- [ ] Run npm run check in a clean environment with dependencies installed.
- [ ] Verify every export from the packed package before first publication.

## Shared mathematical kernel

- [ ] Decimal normalization and isolated Decimal context.
- [ ] MajikMoney conversion adapters.
- [ ] Typed errors and common validation.
- [ ] Financial dates and day-count primitives.
- [ ] Rate conversion and compounding conventions.
- [ ] Signed cash-flow series and timeline utilities.
- [ ] Root solvers and convergence diagnostics.
- [ ] Statistics, probability, and linear-algebra primitives.
- [ ] Forecast, assumption, and scenario modelling.
- [ ] Typed versioned payload, factory, inspection, and migration utilities.

## Cross-cutting tax capability

- [ ] Immutable TaxProfile creation, defensive copying, and immutable updates.
- [ ] Immutable TaxContext without global state or implicit current date.
- [ ] Percentage and progressive marginal rules.
- [ ] Deterministic effective-date and rule resolution.
- [ ] Decimal calculations with MajikMoney currency boundaries.
- [ ] Explicit tax application in applicable formula methods.
- [ ] Unit, boundary, immutability, currency, and date-resolution tests.
- [ ] Verify /tax subpath and QuantiFi.Tax from packed package.

## Formula domains

| Domain | Placeholder | Formula implementation | Reference tests | Public API / docs |
|---|---:|---:|---:|---:|
| BasicFinance | [x] | [ ] | [ ] | [ ] |
| TimeValueOfMoney | [x] | [ ] | [ ] | [ ] |
| LoansAndCredit | [x] | [ ] | [ ] | [ ] |
| Accounting | [x] | [ ] | [ ] | [ ] |
| BusinessFinance | [x] | [ ] | [ ] | [ ] |
| Pricing | [x] | [ ] | [ ] | [ ] |
| CostAccounting | [x] | [ ] | [ ] | [ ] |
| StartupFinance | [x] | [ ] | [ ] | [ ] |
| SaaSEconomics | [x] | [ ] | [ ] | [ ] |
| CorporateFinance | [x] | [ ] | [ ] | [ ] |
| Valuation | [x] | [ ] | [ ] | [ ] |
| Investment | [x] | [ ] | [ ] | [ ] |
| EquityMarkets | [x] | [ ] | [ ] | [ ] |
| FixedIncome | [x] | [ ] | [ ] | [ ] |
| Derivatives | [x] | [ ] | [ ] | [ ] |
| PortfolioManagement | [x] | [ ] | [ ] | [ ] |
| QuantitativeAnalysis | [x] | [ ] | [ ] | [ ] |
| RiskManagement | [x] | [ ] | [ ] | [ ] |

## Release readiness

- [ ] Every public class, type, interface, enum, and method has complete JSDoc.
- [ ] Every formula has a stable catalogue ID and source references.
- [ ] Every formula has reference, boundary, and invariant tests where applicable.
- [ ] All subpaths resolve from the packed artifact.
- [ ] README, API reference, migration, and release documentation are current.
- [ ] Dependencies, license metadata, and Node.js support range are reviewed.
- [ ] No unsupported statutory tax, accounting, or regulatory compliance claim is made.
