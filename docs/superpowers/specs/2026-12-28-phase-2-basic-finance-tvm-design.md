# Phase 2 — Basic Finance and Time Value of Money Design

**Status:** Implementation baseline for Phase 2  
**Date:** 2026-12-28  
**Domains:** BasicFinance and TimeValueOfMoney  
**Research:** Formula catalogue, FORMULA_RESEARCH.md sections 1–2, sources S01 and S02 (with S15 supporting rate/discount consistency)

## Intent

Implement the first public financial formula domains on top of the existing QuantiFi shared kernel. These APIs serve ordinary financial calculations while establishing the conventions later lending, corporate-finance, valuation, and investment domains will reuse.

## Goals

- Implement the BasicFinance formula families listed in the catalogue: percentages, ratios, margins, absolute/relative growth, simple/compound growth, CAGR, nominal/effective/continuous rate conversion, discount factors, inflation adjustment, and exact real/nominal rate conversion.
- Implement the TimeValueOfMoney families: single-cash-flow PV/FV, NPV/XNPV, IRR/XIRR, MIRR, ordinary and due annuities, deferred annuities, perpetuities, growing annuities/perpetuities, continuous compounding, and uneven cash-flow valuation.
- Keep currency-bearing inputs and results as MajikMoney. Keep rates, ratios, and other scalar results in QuantiFi's isolated Decimal context.
- Require explicit cash-flow timeline and rate periodicity. Periodic APIs and date-based APIs are distinct.
- Reuse existing cash-flow, day-count, rate-conversion, validation, money-adapter, and bisection primitives.
- Give public formulas stable IDs, complete JSDoc, reference-value tests, boundary/error tests, and package export coverage.

## Non-goals

- Loans, payment schedules, amortization, APR/EAR disclosures for credit products, or jurisdiction-specific lending methods.
- Statutory tax calculations or formula-specific tax application.
- FX conversion or mixed-currency aggregation.
- Automatic compounding-frequency, date-basis, valuation-date, locale, or jurisdiction inference.
- A claim that sampled IRR root discovery proves all mathematical roots exist or are absent.

## Approaches considered

1. **Independent implementations inside both domain classes.** Rejected because it would duplicate money conversion, rate conversion, cash-flow aggregation, and solver behavior.
2. **A generalized cross-domain financial calculation framework.** Rejected as premature abstraction and likely to blur formula-specific timing and assumptions.
3. **Thin static domain façades over the existing shared kernel, with a small private TVM calculation layer.** Selected. This matches the package's architecture, keeps public APIs discoverable, and centralizes only genuinely shared TVM mechanics such as cash-flow discounting and IRR candidate scanning.

## Public API contract

### BasicFinance

All methods are static and pure.

- `percentageOf(base: MajikMoney, rate: DecimalInput): MajikMoney` — percentage rates are decimal fractions.
- `percentageChange(previous: DecimalInput, current: DecimalInput): QuantiFiDecimalInstance` — undefined for a zero previous value.
- `ratio(numerator: DecimalInput, denominator: DecimalInput): QuantiFiDecimalInstance` — zero denominator is a typed error.
- `margin(profit: MajikMoney, revenue: MajikMoney): QuantiFiDecimalInstance` — requires same currency and non-zero revenue.
- `absoluteGrowth(initial: MajikMoney, final: MajikMoney): MajikMoney` and `relativeGrowth(...): QuantiFiDecimalInstance`.
- `simpleGrowth(principal: MajikMoney, periodicRate: DecimalInput, periods: DecimalInput): MajikMoney`.
- `compoundGrowth(principal: MajikMoney, periodicRate: DecimalInput, periods: DecimalInput): MajikMoney` — periodic accumulation base must be positive.
- `cagr(beginningValue: DecimalInput, endingValue: DecimalInput, periods: DecimalInput): QuantiFiDecimalInstance` — beginning and ending values and elapsed periods must be positive.
- `discountFactor(ratePerPeriod: DecimalInput, periods: DecimalInput): QuantiFiDecimalInstance`.
- `inflationAdjustedValue(nominalValue: MajikMoney, inflationRatePerPeriod: DecimalInput, periods: DecimalInput): MajikMoney`.
- `inflationAdjustedByIndex(nominalValue: MajikMoney, basePriceIndex: DecimalInput, currentPriceIndex: DecimalInput): MajikMoney`.
- `realRate(nominalRate: DecimalInput, inflationRate: DecimalInput): QuantiFiDecimalInstance` and `nominalRate(realRate: DecimalInput, inflationRate: DecimalInput): QuantiFiDecimalInstance` use the exact Fisher relationship.
- Named wrappers expose the existing nominal/effective/periodic/continuous rate-conversion functions without introducing new rate conventions.

### TimeValueOfMoney

- Periodic single-value `presentValue` and `futureValue` accept MajikMoney, an effective rate per period, and a non-negative safe-integer period count.
- `netPresentValue` accepts a period-timeline CashFlowSeries and includes period zero.
- `xnpv` accepts a date-timeline CashFlowSeries, an explicit valuation date, and an explicit DayCountConvention. It does not choose a date basis.
- `irr` and `xirr` return immutable diagnostics and every bracket-discovered candidate. They do not silently pick one candidate when multiple roots exist.
- IRR/XIRR search defaults are bounded and configurable: minimum rate -0.999999, maximum rate 10, 1,024 scan intervals, tolerance 1e-18, and 500 bisection iterations. The result documents that the scan detects sampled sign changes (and exact sampled roots), not all possible even-multiplicity roots.
- `mirr` uses period cash flows and explicit finance and reinvestment rates.
- Annuity, annuity-due, deferred-annuity, perpetuity, growing-annuity, growing-perpetuity, and continuous-compounding methods expose payment timing and rates explicitly.
- Monetary outputs are rounded only at the MajikMoney output boundary. No FX conversion or implicit cash-flow sign changes occur.

## Validation and invariants

- Currency-bearing inputs must be valid MajikMoney values; pair operations require identical currency codes.
- Discrete accumulation/discount rates must be greater than -1. Continuous rates may be any finite Decimal.
- Period counts for periodic TVM cash flows must be non-negative safe integers; non-integer elapsed periods are allowed only in the explicitly named growth/CAGR scalar APIs.
- Annuity payment counts must be positive safe integers. Perpetuities require a positive discount rate; growing perpetuities require discount rate greater than growth rate.
- NPV/XNPV preserve signed flows and intermediate Decimal precision. Period-zero flow is never omitted.
- IRR/MIRR require at least one positive and one negative net cash flow. MIRR additionally requires a positive terminal period.
- Date-based methods validate date-only values and use the explicitly selected day-count convention.
- Formula JSDoc references the BF/TVM formula IDs and the applicable research sources S01/S02.

## Files

- Modify `src/core/basic-finance/basic-finance.ts` and `src/core/basic-finance/index.ts`.
- Add `src/core/time-value/time-value-types.ts` and a private `src/core/time-value/time-value-calculations.ts`.
- Modify `src/core/time-value/time-value-of-money.ts` and `src/core/time-value/index.ts`.
- Add `test/core/basic-finance.test.ts` and `test/core/time-value.test.ts`; update `test/public-api.test.ts`.
- Update `docs/FORMULA_CATALOG.md`, `ROADMAP.md`, `CHECKLIST.md`, `MASTERPLAN.md`, and the relevant README status/API example.
- Keep the existing package subpaths and façade names; no new dependencies or CI workflow are part of Phase 2.
