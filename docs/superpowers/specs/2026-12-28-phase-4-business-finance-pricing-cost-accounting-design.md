# Phase 4 — Business Finance, Pricing, and Cost Accounting Design

**Status:** Phase 4 domain APIs, typed contracts, and focused tests are added on the Phase 4 branch. Test execution, full package validation, and packed-package verification remain open.

## Purpose

Phase 4 implements the existing `BusinessFinance`, `Pricing`, and `CostAccounting` formula domains. It builds on the isolated QuantiFi Decimal context, MajikMoney adapters, typed validation, and the explicit cross-cutting Tax engine. No new currency abstraction or duplicated tax engine is introduced.

## Shared mathematical and currency boundary

- Every currency-bearing input and output is `MajikMoney`.
- Decimal calculations use QuantiFi's isolated Decimal constructor and major-unit strings; do not round through JavaScript numbers.
- Intermediate sums, allocations, ratios, and per-unit calculations retain Decimal precision. Round only when converting a result to MajikMoney.
- Same-currency constraints are validated before monetary aggregation.
- Rates, margins, discounts, growth, elasticity, and allocation shares are decimal fractions or signed ratios, never percentage points.
- Cost classifications, activity-driver choices, accounting classifications, and assumptions are caller-supplied. The SDK does not infer them.

An internal shared money-calculation module provides sum, add/subtract, non-negative money validation, and money ratio operations. Domain APIs remain independently exported from their existing package subpaths.

## BusinessFinance

### Revenue, expense, and profit

- Revenue and expense totals sum non-empty, caller-classified collections in one currency.
- Gross profit = revenue − cost of goods sold.
- Operating profit = revenue − COGS − operating expenses.
- Net profit = operating profit + other income − other expenses − interest expense − income-tax expense.
- Gross, operating, and net margins divide the corresponding profit by positive revenue; all are distinct metrics.
- After-tax profit is separately named and requires both a caller-selected taxable base and explicit `TaxApplication`. The taxable base is not inferred to equal accounting profit. Exactly one selected tax rule is calculated by the existing Tax engine.

### Contribution and operating metrics

- Contribution amount = revenue − variable costs.
- Contribution margin ratio = contribution / revenue.
- Contribution per unit = selling price per unit − variable cost per unit.
- Break-even units = fixed costs / contribution per unit.
- Break-even revenue = fixed costs / contribution margin ratio.
- Target-profit units = (fixed costs + target operating profit) / contribution per unit.
- Degree of operating leverage = contribution margin / operating income. A zero operating-income denominator is rejected.
- Revenue growth compares positive previous-period revenue with current-period revenue; expense-to-revenue ratio uses positive revenue.

The break-even and target-profit unit methods return theoretical Decimal quantities rather than applying an implicit whole-unit ceiling. A caller may choose its own production or sales rounding policy.

## Pricing

- Cost-plus price = unit cost × (1 + markup rate).
- Markup is defined relative to cost; gross margin is defined relative to selling price. Named conversion methods preserve the distinction.
- Target gross-margin price = unit cost / (1 − target gross margin).
- Target contribution price = variable cost per unit / (1 − target contribution margin).
- Single and stacked discounts are sequential. Stacked rates compound against the running price; rates are not added together.
- Tax-exclusive decomposition starts with an explicit taxable base and TaxApplication. The selected rule must explicitly declare additive treatment before its tax amount can be added to a price; withholding, deduction, informational, or unspecified treatment is rejected. Tax-inclusive decomposition additionally requires a supplied inclusive total and explicit taxable base; the calculated rounded components must reconcile exactly to that total. Tax is never inferred from the product, locale, or price.
- Volume pricing supports all-units tier selection and graduated bands. Tiers are ordered by strictly increasing upper quantity and end with an unbounded tier.
- Point elasticity uses (dQ/dP) × (P/Q). Arc elasticity uses the midpoint percentage-change convention and preserves its sign.
- Linear-demand revenue maximum is provided only for the explicit model Q = a − bP, with positive intercept and slope.
- Value-based pricing interpolates between a caller-supplied reference price and perceived customer value using a caller-supplied value-capture fraction.

## CostAccounting

- Periodic COGS = opening inventory + purchases − purchase returns + freight-in − closing inventory.
- Direct/indirect traceability and fixed/variable/mixed cost behavior are recorded only from caller-supplied classifications.
- Variable cost and mixed cost calculations require explicit activity units and rates.
- Single-product cost-volume-profit reconciles revenue, variable cost, contribution, fixed costs, operating income, contribution margin ratio, and break-even volume.
- Overhead allocation is proportional to caller-selected non-negative allocation bases. The final positive-base allocation absorbs currency rounding residue so allocated amounts reconcile to the overhead pool.
- Absorption costing combines direct materials, direct labor, variable manufacturing overhead, and fixed manufacturing overhead, then divides by positive production units.
- Activity-based costing allocates explicit cost pools using explicit driver totals and each cost object's driver consumption. Consumption cannot exceed the pool's declared total driver quantity; unused pool cost is reported as unallocated.
- Standard cost is the sum of standard quantity × standard rate. Cost variance is actual less standard; positive cost variance is unfavorable and negative is favorable.
- Batch, unit, and allocated per-product/service unit cost methods use explicit caller inputs.

The methods are arithmetic and management-accounting models. They do not determine inventory policy, relevant range, cost-driver suitability, overhead absorption policy, or reporting-standard compliance.

## Tax and regulatory boundary

Tax-aware Pricing and BusinessFinance methods require `TaxApplication` and a taxable base selected by the caller. The tax module's rule resolution, effective-date, version, and currency checks remain authoritative. No statutory rates or jurisdiction are inferred, and tax calculations do not decide whether a transaction is taxable or how the price must be presented.

## Explicit non-goals

- No automatic classification of direct/indirect, fixed/variable/mixed, or cost drivers.
- No multi-product sales-mix optimizer or nonlinear cost-volume-profit model.
- No causal inference from observed price elasticity.
- No universal value-based pricing formula; customer value and capture rate remain explicit assumptions.
- No tax lookup, tax filing, or regulatory/accounting compliance determination.
- No inventory ledger, general ledger, or transaction persistence.
- No currency conversion or FX assumptions.

## Public API and validation

Each domain exports a static façade plus its input/result types from the existing subpath. Root named exports and the existing `QuantiFi` namespace continue to reference those same façade classes.

Focused tests cover reference arithmetic, boundaries, currencies, cost allocation reconciliation, tax selection/reconciliation, tier modes, and public API identity. Before merge, run the focused Phase 4 suites, the full `npm run check`, and packed-package verification for root plus all three domain subpaths.
