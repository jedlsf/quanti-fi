# Phase 5 Design — Startup Finance, SaaS Economics, and Corporate Finance

**Date:** 2026-12-28  
**Package:** @thezelijah/quanti-fi  
**Status:** Implementation specification for the Phase 5 consolidated PR

## Intent

Implement the Phase 5 roadmap domains so applications can calculate startup cash consumption and funding needs, subscription-business operating metrics, and corporate cost-of-capital/capital-budgeting metrics from explicit caller-owned inputs.

## Goals

- Deliver gross/net/average burn, constant and forecast runway, reserve-aware cash forecasts, funding requirements, simple priced-round dilution, and a pro forma fully diluted cap table.
- Deliver normalized MRR, annualized run-rate ARR, annual recurring contract value, movement bridges, sequential MRR forecasting, ARPA/ARPU, logo and MRR churn, GRR/NRR, cohort retention, CAC, simple and discounted cohort LTV, and CAC payback.
- Deliver CAPM cost of equity, after-tax cost of debt, market-value capital structure weights, WACC, leverage ratios, Hamada-style beta unlevering/relevering, project NPV, and an explicit debt/equity cost comparison.
- Expose typed public input/result contracts and method JSDoc through existing domain barrels, root exports, and the QuantiFi façade.
- Add deterministic reference, invariant, and boundary tests; update all project tracking and formula documentation.

## Non-goals

- No legal, tax, securities, accounting, or investment advice; no compliance certification or statutory assumptions.
- No SAFE/convertible-note conversion, liquidation preferences, option-pool top-ups, warrant exercise, or multi-class waterfall. The initial cap-table model is a simple priced common-equity round over supplied fully diluted shares.
- No automatic customer cohort construction, CRM/billing ingestion, revenue recognition, FX, channel attribution, or benchmarks. Callers classify and provide inputs.
- No startup valuation, enterprise/equity valuation, DCF terminal value, or market data retrieval; those are assigned to later phases.
- No new runtime dependencies and no CI workflow changes.

## Approaches considered

1. **One combined finance engine:** place all Phase 5 logic in a generic modelling module. Rejected because startup cash, SaaS KPI definitions, and corporate capital costs have different units and assumptions; it would hide public semantics.
2. **Three static domain façades with typed contracts and shared kernel reuse — selected:** keep formula families within their existing src/core domain boundaries, preserve shared MajikMoney/Decimal/tax primitives, and export classes/types through each domain barrel. This matches the existing package architecture.
3. **Separate helper module for every formula:** rejected for this phase because each set can remain cohesive inside its domain without premature internal API fragmentation.

## Architecture and contracts

- Currency-bearing inputs and outputs use MajikMoney; no alternate money abstraction is introduced.
- Scalar rates, ratios, shares, and quantities use the isolated QuantiFiDecimal context. Currency conversion and rounding occur only at documented MajikMoney output boundaries.
- Period indexes, billing intervals, reporting windows, discount rates, and metric conventions are caller-supplied. No calendar or interval is inferred.
- Startup cash projections model each period as aggregated inflows and outflows; timing and composition are supplied by the caller. Constant-burn runway is distinct from period forecast runway.
- SaaS MRR inputs are pre-classified recurring contract items. Billing interval is expressed in months; tax, one-time fees, variable usage, discounts, and delinquency are not inferred. The result records whether contract inputs are net of recurring discounts or pre-discount.
- Annualized ARR is explicitly 12 × MRR; annual recurring contract value is separate.
- Retention uses the opening cohort only. Reactivation is an explicit movement input; new customers do not enter the opening-cohort numerator. GRR excludes expansion; NRR can exceed 100%.
- LTV methods are distinct: steady-state ARPA × gross margin ÷ monthly churn approximation, and an explicit survival-weighted discounted cohort model.
- CAPM components and periodicity must be consistent by caller choice. Capital-structure weights use market values, never silently substitute book values.
- After-tax debt cost requires explicit no-tax, scalar tax-rate, or TaxApplication input with an explicit taxable income before the interest deduction. No default rate or legal deductibility is inferred.
- Beta unlever/relever uses a named Hamada-style approximation and explicit tax-rate assumption.
- Project NPV uses periodic cash flows with index zero at time zero and a discount rate per period.

## Public API scope

### StartupFinance
grossBurn, netBurn, averageBurn, constantBurnRunway, cashFlowForecast, timeVaryingRunway, fundingRequirement, fundingRound, and proFormaCapTable.

### SaaSEconomics
monthlyRecurringRevenue, arrFromMrr, annualRecurringContractValue, mrrBridge, subscriptionRevenueForecast, averageRevenuePerAccount, averageRevenuePerUser, customerChurnRate, grossRevenueChurnRate, grossRevenueRetention, netRevenueRetention, cohortRetention, customerAcquisitionCost, simpleLifetimeValue, discountedCohortLifetimeValue, and cacPaybackPeriods.

### CorporateFinance
capmCostOfEquity, afterTaxCostOfDebt, capitalStructureWeights, weightedAverageCostOfCapital, debtToEquity, debtToCapital, unleverBeta, releverBeta, projectNetPresentValue, and compareDebtAndEquityFunding.

## Validation and release gates

Focused domain tests and root API identity/method-presence tests are included in the PR. Run the focused files, npm run check, and packed-package verification before merge. The implementation session has no local repository checkout and cannot resolve GitHub from the shell, so those commands are not claimed as executed.
