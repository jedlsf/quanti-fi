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

- [x] Immutable TaxProfile creation with defensive copying and frozen rule snapshots.
- [x] Copy-on-write profile updates for rules and metadata.
- [x] Immutable TaxContext with caller-supplied default date and no global state or implicit current date.
- [x] Percentage and progressive marginal tax-rule models.
- [x] Rule/version validation, unique version IDs, and non-overlapping inclusive effective windows.
- [x] Deterministic effective-date resolution with per-call date precedence and typed errors for missing/unmatched rules.
- [x] Per-call calculation override without profile/context mutation.
- [x] Decimal calculations with MajikMoney currency boundaries and final currency rounding.
- [x] Explicit Tax.calculate API with typed result, effective/marginal rates, and rule metadata.
- [x] Treatment metadata kept separate from pricing inclusive/exclusive semantics.
- [x] Focused tests for immutability, progressive calculations, overrides, date boundaries, zero/negative bases, and currency mismatch.
- [x] Root exports, QuantiFi.Tax, and explicit /tax package verification coverage.
- [ ] Run test/core/tax/tax.test.ts, the full npm run check, and packed-package verification in a clean environment.

### Later domain integration — tracked by formula phases

- [ ] Add explicit TaxApplication to tax-aware Pricing methods when Pricing formulas are implemented.
- [ ] Add explicit tax application or a mutually exclusive documented scalar assumption to CorporateFinance WACC/after-tax debt methods.
- [ ] Add explicit taxable-base and TaxApplication handling to supported Valuation NOPAT/FCFF/FCFE methods.
- [ ] Add other after-tax/withholding calculations only where the formula defines their taxable base, timing, and treatment.

## Basic finance and time value of money — Phase 2

- [x] Implement BasicFinance percentages, percentage change, ratios, profit margin, and absolute/relative growth.
- [x] Implement simple/compound growth, CAGR, discount factors, and inflation adjustment by rate or price index.
- [x] Implement exact Fisher real/nominal rate conversion and named nominal/effective/periodic/continuous rate conversions.
- [x] Implement single-value PV/FV and ordinary-annuity PV/FV.
- [x] Implement annuity-due PV/FV, deferred annuity PV, level/growing perpetuities, and growing-annuity PV/FV.
- [x] Implement continuous-compounding PV/FV.
- [x] Implement periodic NPV and dated XNPV with explicit valuation date and day-count convention.
- [x] Implement bounded IRR/XIRR root discovery with multiple-root, no-root, and non-convergence diagnostics.
- [x] Implement MIRR with explicit finance and reinvestment rates.
- [x] Preserve MajikMoney as the currency abstraction and Decimal precision until final currency output.
- [x] Add BasicFinance and TimeValueOfMoney formula tests and public-root API coverage.
- [x] Add stable formula IDs, source traceability, and public JSDoc for Phase 2 methods.
- [ ] Execute focused BasicFinance and TimeValueOfMoney tests; resolve all failures.
- [ ] Run npm run check and verify all package exports from the packed artifact.

## Formula domains

| Domain | Placeholder | Formula implementation | Reference tests | Public API / docs |
|---|---:|---:|---:|---:|
| BasicFinance | [x] | [x] | [x] | [x] |
| TimeValueOfMoney | [x] | [x] | [x] | [x] |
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

Phase 0, Phase 1, Phase 1.5, and Phase 2 source implementations and focused test files are present on the current development line. Test execution, npm run check, and packed-package verification remain outstanding; implementation checkboxes do not mean the validation gates have passed.
