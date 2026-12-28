# QuantiFi Project Checklist

The Masterplan defines architecture and boundaries; ROADMAP.md defines delivery order; docs/FORMULA_CATALOG.md is the formula-level coverage register.

## Repository and package foundation — Phase 0

- [x] Establish public package identity @thezelijah/quanti-fi.
- [x] Initialize ESM package.json and explicit export map.
- [x] Add strict TypeScript, build, typecheck, Vitest, and package-verification configuration.
- [x] Create root and shared-core source barrels.
- [x] Create placeholder class and index.ts for all 18 formula domains.
- [x] Create cross-cutting tax and utility entrypoint scaffolds.
- [x] Add QuantiFi static façade and root named exports.
- [x] Add root project controls and pull-request template.
- [x] Generate and commit package-lock.json.
- [x] Implement shared error, input, result, numeric, currency, and validation contracts.
- [ ] Run npm run check in a clean environment with dependencies installed.
- [ ] Verify every export from the packed package before publication.

## Shared mathematical kernel — Phase 1

- [x] Decimal normalization and isolated 100-significant-digit Decimal context.
- [x] MajikMoney-to-Decimal and Decimal-to-MajikMoney adapters using major-unit strings.
- [x] Typed errors and common numeric, period, and currency validation.
- [x] Date-only handling and ACT/360, ACT/365F, ACT/ACT-ISDA, 30/360 US, and 30E/360 day-count primitives.
- [x] Signed cash-flow construction, aggregation, and timeline utilities, including explicit period zero.
- [x] Nominal/effective/periodic/continuous rate conversion helpers.
- [x] Bisection root solver and convergence diagnostics.
- [x] Statistical primitives: mean, median, quantile, variance, standard deviation, covariance, and correlation.
- [x] Probability primitives: binomial and Poisson mass, normal density, and approximate normal CDF.
- [x] Decimal-based linear-algebra primitives: matrix validation, identity, transpose, multiplication, determinant, inverse, and linear-system solving.
- [x] Financial periods, caller-owned assumptions, forecasts, and scenario composition.
- [x] Typed versioned payload builder/parser, diagnostics, deterministic migrations/upgrades, and utility factories.
- [x] Add focused unit and boundary tests for the shared kernel.
- [ ] Execute the focused tests and full npm run check; resolve all failures.

## Cross-cutting tax capability — Phase 1.5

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

## Validation note

Implementation and focused test files are present in the consolidated Phase 0/Phase 1 branch. Test execution and packed-package verification remain outstanding and must be completed before the phase exit gates are treated as verified.
