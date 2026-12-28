# Phase 4 — Business Finance, Pricing, and Cost Accounting Implementation Plan

**Status:** Source and focused tests are added; execution and package verification remain unchecked.

## 1. Shared foundation

- [x] Reuse QuantiFi's isolated Decimal context and MajikMoney adapters.
- [x] Add an internal shared money-calculation module for aggregation, arithmetic, ratios, and non-negative validation.
- [x] Keep all monetary outputs at MajikMoney boundaries and scalar results as Decimal values/strings.

## 2. BusinessFinance

- [x] Revenue and expense totals.
- [x] Gross, operating, and net profit.
- [x] Gross, operating, and net margin ratios.
- [x] Contribution amount, contribution margin ratio, and contribution per unit.
- [x] Break-even units/revenue and target-profit units.
- [x] Degree of operating leverage, revenue growth, and expense-to-revenue ratio.
- [x] Explicit after-tax profit calculation using TaxApplication and caller-supplied taxable base.
- [x] Public input/result types, formula IDs, JSDoc, and domain-barrel exports.

## 3. Pricing

- [x] Cost-plus pricing and markup-to-margin / margin-to-markup conversions.
- [x] Target gross-margin and target contribution-margin prices.
- [x] Single and sequential stacked discounts.
- [x] Tax-exclusive components and reconciled tax-inclusive decomposition using TaxApplication.
- [x] All-units and graduated volume tiers.
- [x] Point and midpoint/arc price elasticity.
- [x] Linear-demand revenue-maximizing inputs and explicit value-based pricing assumptions.
- [x] Public input/result types, formula IDs, JSDoc, and domain-barrel exports.

## 4. CostAccounting

- [x] Periodic COGS from inventory and purchasing components.
- [x] Explicit direct/indirect and fixed/variable/mixed classifications.
- [x] Variable/mixed cost behavior and single-product CVP.
- [x] Proportional overhead allocation with currency-residual reconciliation.
- [x] Absorption costing and activity-based costing.
- [x] Standard cost and favorable/unfavorable cost variance.
- [x] Batch, unit, and allocated product/service unit cost.
- [x] Public input/result types, formula IDs, JSDoc, and domain-barrel exports.

## 5. Tests and documentation

- [x] Add focused BusinessFinance, Pricing, and CostAccounting Vitest suites.
- [x] Expand root and domain-barrel public API coverage.
- [x] Update formula catalogue, README, MASTERPLAN, ROADMAP, and CHECKLIST.
- [x] Add this design and implementation plan.
- [ ] Execute all focused Phase 4 tests and fix failures.
- [ ] Run `npm run check` from a clean dependency-installed checkout.
- [ ] Verify root, `/business-finance`, `/pricing`, and `/cost-accounting` imports/types from the packed artifact.

## Exit criteria

Markup and margin are not conflated; discounts compound sequentially; tax is always explicit; CVP, overhead, ABC, and unit-cost outputs reconcile; all domain exports and docs are complete; focused tests, full validation, and packed-package checks pass.
