# Phase 6 Design — Investment, Equity Markets, and Valuation

**Date:** 2026-12-29  
**Package:** @thezelijah/quanti-fi  
**Status:** Implementation specification for the Phase 6 consolidated PR

## Intent

Implement the Phase 6 formula domains so applications can calculate investment performance, public-equity metrics, operating cash flow, and enterprise/equity valuations using explicit caller-owned inputs and the existing QuantiFi numerical kernel.

## Goals

- Implement investment CAGR by reusing BasicFinance.cagr; HPR/ROI, ROIC, ROE, ROA, geometric TWR, dated XIRR-based MWR, Sharpe, Treynor, information ratio, Jensen alpha, and Sortino.
- Implement market capitalization, price/log returns, dividend per share, basic and caller-adjusted diluted EPS, P/E, annual dividend yield, historical volatility, square-root-of-time annualization, and historical beta.
- Implement explicit-tax NOPAT and FCFF, FCFE, Gordon-growth and exit-multiple terminal value, FCFF/WACC enterprise DCF, FCFE/cost-of-equity equity DCF, multi-period DDM, DCF sensitivity, trading-multiple enterprise value, EV-to-equity bridge, and implied per-share value.
- Expose typed public contracts and complete JSDoc through existing domain barrels, root exports, and the QuantiFi façade.
- Add deterministic reference, boundary, and invariant tests and synchronize formula, research-status, roadmap, checklist, masterplan, README, and implementation-plan documentation.

## Non-goals

- No live or historical market-data retrieval, securities master, broker connectivity, trade execution, or price adjustment service.
- No automatic comparable-company selection, benchmark selection, multiple selection, terminal assumptions, earnings normalization, forecast creation, or investment recommendation.
- No currency conversion, FX data, tax-rate lookup, or inferred taxable base.
- No complete IAS 33 diluted EPS determination; the caller supplies the adjusted numerator and diluted share count.
- No GIPS compliance calculation, performance presentation certification, legal determination, or assurance claim.
- No fixed-income, derivative, portfolio-construction, stochastic, or VaR implementation; those remain in their roadmap phases.

## Approaches considered

1. **One shared investment/valuation engine:** rejected because investment return measurement, market metrics, and enterprise/equity valuation have distinct units and modelling assumptions.
2. **Three domain façades with shared kernel reuse — selected:** keep formula families within Investment, EquityMarkets, and Valuation while reusing existing MajikMoney, Decimal, statistics, date, cash-flow, XIRR, and Tax primitives.
3. **One class per formula:** rejected as premature fragmentation for the current formula count; cohesive domain façades with typed per-formula contracts are sufficient.

## Architecture and contracts

- All currency-bearing public inputs and outputs use MajikMoney. Decimal calculations use the isolated QuantiFi Decimal context. Currency rounding occurs only at documented MajikMoney output boundaries.
- Rates and returns are decimal fractions (0.05 means 5%). Periodicity is caller-supplied and consistent across each calculation.
- HPR/ROI use positive beginning capital, ending value, and optional non-negative distributions. ROI is total investment return, not a second subtraction of original cost.
- ROIC/ROE/ROA divide caller-defined period results by positive average capital/asset bases.
- TWR geometrically links caller-calculated sub-period returns. The caller must value the portfolio at the appropriate external-cash-flow boundaries; QuantiFi does not manufacture those valuations.
- MWR is dated XIRR from investor-perspective cash flows plus the supplied ending portfolio value on the explicit valuation date. Investor contributions are negative; distributions and terminal value are positive. Dates, day-count, and bounded search options are explicit. The method returns all discovered XIRR candidates and diagnostics; it never silently chooses one root.
- Sharpe, Treynor, information ratio, Jensen alpha, and Sortino use aligned return periodicity. Sample standard deviation is used for Sharpe and tracking error. No ratio is annualized implicitly. Sortino uses caller-supplied MAR and target-based downside deviation with all observations in the denominator.
- Market capitalization labels a basic or diluted share-count basis. EPS arithmetic accepts caller-prepared numerator/weighted-average shares; diluted adjustments remain caller-owned. P/E states its earnings basis; dividend yield requires an already annualized dividend amount and a trailing or forward-indicated basis.
- Historical volatility is sample standard deviation of supplied log returns. Square-root-of-time annualization requires explicit observations per year and documents its serial-correlation assumption. Historical beta is sample covariance of security/benchmark returns divided by sample benchmark variance; the benchmark and measurement window are caller-selected.
- NOPAT is EBIT less tax from exactly one explicit TaxApplication. The Tax engine does not allow a negative taxable base; tax benefits on losses are not inferred. FCFF uses NOPAT + D&A − CapEx − increase in NWC. FCFE uses after-tax net income + D&A − CapEx − increase in NWC + net borrowing; it does not apply a second tax.
- FCFF is discounted at an explicitly named WACC input to obtain enterprise value. FCFE is discounted at an explicitly named cost-of-equity input to obtain equity value. Forecast arrays contain periods 1..n; terminal value is measured at period n and discounted n periods. No period-zero project investment is included in a going-concern DCF forecast array.
- Gordon-growth terminal value requires discount rate greater than perpetual growth on the same period basis and an explicitly supplied next-period cash flow. Exit-multiple terminal value is a separate method.
- DDM discounts per-share dividends at the supplied per-period cost of equity and may include an explicit period-n terminal share value.
- Comparable valuation multiplies an explicit target metric by a caller-selected multiple. Peer selection, normalization, and multiple selection are outside the library.
- Enterprise-to-equity bridge is EV + cash + non-operating assets − debt − other senior claims. The caller owns classification and must avoid double counting. Implied per-share value requires a declared basic or diluted share-count basis.

## Public API scope

### Investment

compoundAnnualGrowthRate (delegating to BasicFinance.cagr), holdingPeriodReturn, returnOnInvestment, returnOnInvestedCapital, returnOnEquity, returnOnAssets, timeWeightedReturn, moneyWeightedReturn, sharpeRatio, treynorRatio, informationRatio, jensenAlpha, and sortinoRatio.

### EquityMarkets

marketCapitalization, priceReturn, logReturn, dividendPerShare, basicEarningsPerShare, dilutedEarningsPerShare, priceToEarnings, dividendYield, historicalVolatility, annualizedHistoricalVolatility, and historicalBeta.

### Valuation

netOperatingProfitAfterTax, freeCashFlowToFirm, freeCashFlowToEquity, gordonGrowthTerminalValue, exitMultipleTerminalValue, discountedCashFlowToFirm, discountedCashFlowToEquity, dividendDiscountModel, discountedCashFlowSensitivity, impliedEnterpriseValueFromMultiple, enterpriseToEquityValue, and impliedValuePerShare.

## Validation strategy

- Test every formula for a normal reference case and its important zero, negative, boundary, currency, timing, and alignment cases.
- Verify HPR/ROI reconciliation; TWR geometric linking; MWR unique-root behavior and dated cash-flow rejection; return-ratio zero-risk errors; share-count and EPS/P/E basis handling; sample-volatility and beta denominator semantics.
- Verify NOPAT tax metadata and currency consistency; FCFF/FCFE formula signs; FCFF/WACC versus FCFE/cost-of-equity separation; terminal-value denominator conditions; period-n terminal discount timing; DDM per-share cash flows; DCF sensitivity Cartesian grid; EV/equity bridge; and share-basis output.
- Verify root and domain-barrel public API references. Existing package subpath export mappings and static QuantiFi façade references are already present and should not be duplicated.
- Run focused Phase 6 tests, full npm run check, and packed-package verification in a clean local environment before merge. A source implementation or test file is not evidence that a test has passed.
