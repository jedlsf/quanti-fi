# QuantiFi Formula Coverage Catalogue

This catalogue defines the initial functional scope. Every item begins as **Planned**. A formula moves to **Implemented** only when its implementation, JSDoc, tests, and public export are complete; it moves to **Validated** after reference and invariant tests have been reviewed.

Tax profiles and tax calculation contexts are a shared capability under `src/core/tax/`, exposed through `@thezelijah/quanti-fi/tax`. The initial engine supports caller-defined percentage and progressive marginal rules with explicit version/date selection. They are not a nineteenth formula domain. Domain formulas opt in only where tax is relevant and must identify the selected rule, taxable base, treatment, and pricing basis explicitly.

**Status key:** Planned · In progress · Implemented · Validated · Deferred

| Domain | Class | Formula and model coverage |
|---|---|---|
| Basic financial mathematics | BasicFinance | Percentages; percentage change; ratios; margins as ratios; absolute and relative growth; simple and compound growth; CAGR; nominal/effective rate conversion; discount factors; inflation adjustment; real vs. nominal values and rates. |
| Time value of money | TimeValueOfMoney | Present value; future value; single cash-flow discounting; NPV/XNPV; IRR/XIRR; MIRR; ordinary annuities; annuities due; deferred annuities; perpetuities; growing annuities/perpetuities; continuous compounding; uneven cash-flow valuation. |
| Loans and credit | LoansAndCredit | Payment amount; principal/interest split; amortization schedules; total interest; APR and EAR; nominal/effective rate conversion; accrued interest; balloon payment; early payoff; remaining balance; loan-to-value; debt-service coverage; credit/default probability inputs and loss metrics where supported by explicit assumptions. |
| Accounting mathematics | Accounting | Straight-line, declining-balance, double-declining-balance, sum-of-years-digits, and units-of-production depreciation; intangible amortization; accrual and deferral calculations; prepayments; working capital; current/quick ratios; income statement, balance sheet, and cash-flow statement calculations from typed inputs. |
| Business finance | BusinessFinance | Revenue and expense totals; gross, operating, and net profit; gross/operating/net margins; contribution margin; contribution per unit; break-even volume and revenue; target-profit volume; operating leverage; revenue growth and expense ratios. |
| Pricing | Pricing | Cost-plus pricing; markup vs. margin conversion; target gross-margin price; target contribution price; discounts and stacked discounts; tax-inclusive/exclusive price components using an explicit TaxApplication and caller-defined rule; tier/volume pricing; price elasticity; revenue-maximization inputs; value-based pricing models with explicit reference value and value-capture assumptions. |
| Cost accounting | CostAccounting | COGS; direct/indirect cost classification; fixed/variable/mixed costs; cost-volume-profit; overhead allocation; absorption costing; activity-based costing; standard costing; cost variance; unit and batch costing; allocated cost per service/product unit. |
| Startup finance | StartupFinance | Gross and net burn; historical and projected burn; cash runway; time-varying runway; cash-flow forecast; cash shortfall; funding requirement; minimum cash reserve; funding-round sizing; pre-/post-money valuation inputs; ownership dilution; share issuance and cap-table scenarios. |
| SaaS economics | SaaSEconomics | MRR and ARR; new/expansion/contraction/churned MRR; ARR bridge; ARPA/ARPU; customer and revenue churn; gross and net revenue retention; CAC; LTV variants; gross-margin-adjusted LTV; CAC payback; cohort retention; expansion revenue; subscription revenue forecasts. |
| Corporate finance | CorporateFinance | CAPM; cost of equity; after-tax cost of debt; WACC with an explicit selected tax rule or caller-supplied tax assumption; capital structure weights; leverage; unlevered/beta relevering; capital budgeting; project cash flows; hurdle rates; debt/equity funding comparisons. |
| Valuation | Valuation | DCF; FCFF; FCFE; NOPAT and tax-adjusted cash-flow variants with explicit taxable bases and selected tax assumptions; DDM; enterprise value; equity value; terminal value by Gordon growth and exit multiple; discount-period conventions; comparable-company analysis; trading and transaction multiples; sensitivity tables; scenario valuations. |
| Investment mathematics | Investment | ROI; ROIC; ROE; ROA; holding-period return; annualized return; CAGR; time-weighted return; money-weighted return; dividend return; risk-adjusted returns (Sharpe, Sortino, Treynor, Information ratio, and Jensen's alpha); realized/unrealized return; investment gain/loss; return attribution. |
| Equity markets | EquityMarkets | Share price/market capitalization relationships; EPS; diluted EPS inputs; dividend per share; dividend yield; earnings yield; P/E; P/B; P/S; EV/EBITDA; beta; historical price and return volatility; equity return; split-adjusted price/holding metrics when adjustment inputs are explicit. |
| Bonds and fixed income | FixedIncome | Coupon cash flows; bond price; clean and dirty price; accrued interest; current yield; YTM; YTC; yield-to-worst inputs; discount/premium; duration (Macaulay and modified); convexity; cash-flow schedule; day-count accrual; spot/forward rates; discount and yield curves. |
| Derivatives | Derivatives | Forward and futures payoff/pricing; carry; option payoff; put/call intrinsic and time value; Black-Scholes-Merton European options; Greeks (delta, gamma, theta, vega, rho); put-call parity; implied volatility; swaps and swap cash flows; binomial/tree pricing and numerical methods in later milestones. |
| Portfolio management | PortfolioManagement | Portfolio weights; weighted return; expected return; variance; volatility; covariance; correlation; diversification; tracking error; beta; Sharpe and Sortino ratios; drawdown; risk contribution; efficient frontier; mean-variance and constrained allocation. |
| Quantitative analysis | QuantitativeAnalysis | Descriptive statistics; probability distributions; random variables; sampling; seeded random-number generation; stochastic processes; Monte Carlo simulation; regression; covariance and matrix operations; numerical integration; root finding; optimization and calibration. |
| Risk management | RiskManagement | Historical, parametric, and simulation-based VaR; expected shortfall/CVaR; drawdown; volatility and downside risk; duration/convexity sensitivities; one-factor and multi-factor sensitivity; scenario analysis; stress testing; risk contribution and exposure summaries. |

## Phase 2 formula implementation record

The first two formula domains have implementation code and focused Vitest coverage. Their current status is **Implemented — validation pending**: test execution, full `npm run check`, and packed-package verification have not yet been completed.

### BasicFinance

| Formula ID | Public API | Definition / convention |
|---|---|---|
| BF.PERCENTAGE_OF | `BasicFinance.percentageOf` | Percentage amount using a decimal-fraction rate. |
| BF.PERCENTAGE_CHANGE | `BasicFinance.percentageChange` | Relative change; zero starting value is a typed division-by-zero error. |
| BF.RATIO | `BasicFinance.ratio` | Scalar numerator / non-zero denominator. |
| BF.MARGIN.PROFIT | `BasicFinance.margin` | Profit / revenue; matching MajikMoney currency required. |
| BF.GROWTH.ABSOLUTE | `BasicFinance.absoluteGrowth` | Signed final minus initial amount. |
| BF.GROWTH.RELATIVE | `BasicFinance.relativeGrowth` | Relative change from initial to final; initial cannot be zero. |
| BF.GROWTH.SIMPLE | `BasicFinance.simpleGrowth` | Simple growth over explicit per-period rate and elapsed periods. |
| BF.GROWTH.COMPOUND | `BasicFinance.compoundGrowth` | Compound growth with explicit effective periodic rate. |
| BF.CAGR | `BasicFinance.cagr` | Compound growth from positive endpoints and explicit positive elapsed period. |
| BF.DISCOUNT_FACTOR | `BasicFinance.discountFactor` | ((1+r)^{-n}), where (r>-1) and (n\geq0). |
| BF.INFLATION_ADJUSTMENT.RATE | `BasicFinance.inflationAdjustedValue` | Deflates nominal value using an explicit constant inflation rate. |
| BF.INFLATION_ADJUSTMENT.INDEX | `BasicFinance.inflationAdjustedByIndex` | Deflates nominal value using explicit positive base/current price indexes. |
| BF.REAL_RATE.FISHER | `BasicFinance.realRate` | Exact Fisher real return, not the nominal-minus-inflation approximation. |
| BF.NOMINAL_RATE.FISHER | `BasicFinance.nominalRate` | Exact inverse Fisher nominal return. |
| BF.EAR.NOMINAL | `BasicFinance.nominalToEffectiveAnnual` | Converts nominal annual rate using explicit compounds per year. |
| BF.NOMINAL_FROM_EAR | `BasicFinance.effectiveToNominalAnnual` | Converts effective annual rate to nominal annual rate. |
| BF.PERIODIC_FROM_EAR | `BasicFinance.effectiveAnnualToPeriodic` | Converts EAR to an effective periodic rate. |
| BF.EAR.PERIODIC | `BasicFinance.periodicToEffectiveAnnual` | Converts effective periodic rate to EAR. |
| BF.EAR.CONTINUOUS | `BasicFinance.continuousToEffectiveAnnual` | Converts continuous annual rate to EAR. |
| BF.CONTINUOUS_FROM_EAR | `BasicFinance.effectiveAnnualToContinuous` | Converts EAR to the equivalent continuous annual rate. |

Rates are decimal fractions, never percent-point values. The methods do not infer a compounding frequency or time unit. Currency-bearing inputs and outputs use MajikMoney; scalar results use QuantiFi's isolated Decimal context.

### TimeValueOfMoney

| Formula ID | Public API | Definition / convention |
|---|---|---|
| TVM.PV.SINGLE | `TimeValueOfMoney.presentValue` | Single future amount discounted by an effective rate per period. |
| TVM.FV.SINGLE | `TimeValueOfMoney.futureValue` | Single present amount compounded by an effective rate per period. |
| TVM.PV.ANNUITY.ORDINARY | `TimeValueOfMoney.presentValueOrdinaryAnnuity` | Equal payments at period end. |
| TVM.FV.ANNUITY.ORDINARY | `TimeValueOfMoney.futureValueOrdinaryAnnuity` | Ordinary annuity accumulated to its final payment period. |
| TVM.PV.ANNUITY.DUE | `TimeValueOfMoney.presentValueAnnuityDue` | Equal payments at period start. |
| TVM.FV.ANNUITY.DUE | `TimeValueOfMoney.futureValueAnnuityDue` | Annuity-due accumulation to its final payment period. |
| TVM.PV.ANNUITY.DEFERRED | `TimeValueOfMoney.presentValueDeferredAnnuity` | Explicitly deferred ordinary or due annuity. |
| TVM.PV.PERPETUITY | `TimeValueOfMoney.presentValuePerpetuity` | Level perpetuity with first payment one period forward. |
| TVM.PV.PERPETUITY.GROWING | `TimeValueOfMoney.presentValueGrowingPerpetuity` | Growing perpetuity where discount rate exceeds growth rate. |
| TVM.PV.ANNUITY.GROWING | `TimeValueOfMoney.presentValueGrowingAnnuity` | Finite growing annuity; handles equal discount/growth rates by its limit. |
| TVM.FV.ANNUITY.GROWING | `TimeValueOfMoney.futureValueGrowingAnnuity` | Growing annuity accumulated to the final payment period. |
| TVM.PV.CONTINUOUS | `TimeValueOfMoney.presentValueContinuous` | Continuous discounting with explicit rate and time unit. |
| TVM.FV.CONTINUOUS | `TimeValueOfMoney.futureValueContinuous` | Continuous compounding with explicit rate and time unit. |
| TVM.NPV.PERIODIC | `TimeValueOfMoney.netPresentValue` | Period-indexed signed cash flows, including period zero. |
| TVM.XNPV.DATED | `TimeValueOfMoney.xnpv` | Date-indexed cash flows with explicit valuation date and day-count convention. |
| TVM.IRR.PERIODIC | `TimeValueOfMoney.irr` | Bounded scan plus bisection; returns all candidates discovered. |
| TVM.XIRR.DATED | `TimeValueOfMoney.xirr` | Dated IRR with explicit valuation date and year-fraction convention. |
| TVM.MIRR.PERIODIC | `TimeValueOfMoney.mirr` | Explicit finance and reinvestment rates with a defined terminal period. |

NPV/XNPV preserve the signed cash-flow convention: positive receipts and negative outflows. Periodic and dated cash flows are distinct series types at runtime. Date-based calculations require a caller-selected valuation date and day-count basis. Intermediate currency calculations use Decimal and round only at the final MajikMoney boundary.

IRR/XIRR search defaults are a bounded interval from -0.999999 to 10, 1,024 scan intervals, 1e-18 tolerance, and 500 bisection iterations. A result may report `no-root`, `unique-root`, `multiple-roots`, or `non-converged`. A `no-root` result means no candidate was detected in the configured interval; the sampled scan can miss even-multiplicity roots and does not establish that no root exists outside that interval.

## Shared modelling capabilities

The following are cross-cutting primitives under src/core/modeling, not duplicate versions of each domain's formulas:

- Period and timeline construction.
- Assumptions and input snapshots.
- Base, upside, downside, and custom scenarios.
- Forecast series and cash-flow projections.
- Sensitivity grids and parameter shocks.
- Model composition and dependency validation.
- Consistent result metadata and calculation diagnostics.

## Cross-cutting Tax capability

The Tax module supplies reusable rules and tax calculations; it does not decide which tax applies to a formula. The following integration points are planned and must remain explicit:

| Domain | Planned tax-aware use | Boundary |
|---|---|---|
| Pricing | Implemented: tax-inclusive/exclusive components via TaxApplication | The caller supplies taxable base and rule; tax-added prices require explicit additive treatment and inclusive totals must reconcile. |
| Business finance | After-tax profit and net-income calculations | Revenue, deductible costs, taxable base, and tax treatment remain explicit inputs. |
| Startup finance | Tax-related cash-flow assumptions in forecasts | Only caller-provided tax amounts/rules enter projections; do not infer company tax liability. |
| Corporate finance | After-tax cost of debt, WACC tax shield, and tax-sensitive leverage assumptions | Interest deductibility and the applicable marginal/effective rate are explicit assumptions. |
| Valuation | NOPAT, tax-adjusted FCFF, and supported FCFE variants | Tax is applied to the named taxable base; FCFF/FCFE definitions and discount-rate pairing remain explicit. |
| Investment, equity, fixed income, and derivatives | Optional after-tax return, dividend/withholding, yield, or payoff variants | Implement only as separately named or configured formulas with explicit cash-flow, holding-period, and jurisdiction assumptions. |
| Accounting | Explicit tax expense arithmetic where supported | This does not implement deferred-tax accounting or claim IFRS/PFRS/US GAAP compliance. |
| SaaS economics | Gross collection vs. recognized revenue distinctions | Sales/VAT collected on behalf of a taxing authority must not silently be treated as recognized revenue. |
| Loans and credit | Tax/fee treatment only when a named calculation requires it | Do not conflate tax with finance charges or silently include/exclude it from APR/EIR; jurisdictional disclosure methods remain separate. |

Tax-free behavior remains the default when a formula has no tax application. Each tax-aware method must document the taxable base, rule selection, rate basis, calculation date, and how its result affects the formula. A profile's other rules are never auto-applied.

## Formula implementation record

For each public formula, track:

| Field | Required record |
|---|---|
| Identifier | Stable formula identifier, e.g. TVM.NPV.PERIODIC. |
| API | Public class and static method. |
| Definition | Formula and variable definitions in JSDoc. |
| Units | Currency, decimal fraction, years, periods, shares, or other units. |
| Convention | Compounding frequency, cash-flow timing, day count, return definition, or accounting basis. |
| Assumptions | Conditions under which the formula is valid. |
| Precision | Decimal or binary64 path, tolerances, and rounding boundary. |
| Tests | Normal, boundary, error, reference, and invariant test identifiers. |
| Status | Planned, in progress, implemented, validated, or deferred. |

## Important distinctions to preserve

- Margin and markup are not interchangeable.
- APR, nominal annual rate, effective annual rate, and periodic rates are distinct.
- NPV and XNPV use different time models; IRR and XIRR must be distinct.
- Multiple or no IRR roots must be surfaced, not silently hidden.
- Gross margin, contribution margin, operating margin, and net margin are distinct.
- Gross churn, customer/logo churn, net revenue retention, and gross revenue retention are distinct.
- Enterprise value and equity value are distinct.
- Bond clean price and dirty price are distinct.
- Coupon rate, current yield, YTM, YTC, and forward rates are distinct.
- Return volatility and price volatility are not interchangeable without explicit definitions.
- VaR and expected shortfall are different risk measures.
- A value-based pricing model is assumption-driven; there is no single universal value-based pricing formula.
- Default probability, loss given default, and exposure at default are separate credit-risk inputs/metrics.

## Completion policy

No domain is complete because a class exists or a method returns a plausible number. Every public method must be linked to an identifier in this catalogue and have:
1. A documented formula and financial convention.
2. Explicitly typed inputs and outputs.
3. Input validation and deterministic error behavior.
4. Unit and boundary tests.
5. At least one independently checked reference example where applicable.
6. Export coverage from both the domain barrel and package subpath.


## Research traceability

The formula scope is supported by the [QuantiFi Financial Formula Research](./research/FORMULA_RESEARCH.md) and [Source Register](./research/SOURCE_REGISTER.md). Every implementation should cite the relevant source IDs in public JSDoc and link tests to the formula identifier and selected convention.

| Domain | Research source IDs |
|---|---|
| Basic financial mathematics | S01, S15 |
| Time value of money | S01, S02 |
| Loans and credit | S03, S08, S21, S29, S30, S31 |
| Accounting mathematics | S04–S11 |
| Business finance | S06, S07, S09, S12 |
| Pricing | S12, S13, S14 |
| Cost accounting | S06, S14 |
| Startup finance | S09, S27, S28 |
| SaaS economics | S07, S25 |
| Corporate finance | S15, S16, S33 |
| Valuation | S15, S16 |
| Investment mathematics | S01, S17, S33–S36, S39 |
| Equity markets | S11, S15, S16, S23, S33, S39 |
| Bonds and fixed income | S20, S21, S22, S41 |
| Derivatives | S19, S20, S21, S37, S40, S41 |
| Portfolio management | S17, S18, S32–S36, S39 |
| Quantitative analysis | S18, S23, S24, S32, S38–S41 |
| Risk management | S23, S24, S26, S35, S36, S38, S39 |

Research tiers and applicability are documented in the source register. Practitioner sources (especially SaaS and startup operating metrics) are methodologies, not universal standards. Regulatory source IDs must not be used outside their stated jurisdiction.


## Phase 3 formula implementation record

The LoansAndCredit and Accounting APIs, JSDoc, source files, focused Vitest files, root exports, and subpath barrels are present. Their current status is **Implemented — validation pending**: the focused Phase 3 tests, full `npm run check`, and packed-package verification have not yet been executed.

### LoansAndCredit

| Formula ID | Public API | Definition / convention |
|---|---|---|
| LC.PAYMENT.LEVEL | `LoansAndCredit.payment` | Level-payment amortization; uses principal / payment count when the periodic rate is zero. |
| LC.AMORTIZATION.SCHEDULE | `LoansAndCredit.amortizationSchedule` | Opening-balance interest; interest and row currency amounts round at each row boundary; final derived installment clears the balance. |
| LC.INTEREST.TOTAL | `LoansAndCredit.totalInterest` | Sum of the rounded interest components in a non-empty schedule. |
| LC.EAR.PERIODIC | `LoansAndCredit.effectiveAnnualRate` | Effective annual rate: (1 + periodic rate)^periods per year − 1. |
| LC.NOMINAL.ANNUAL | `LoansAndCredit.nominalAnnualRate` | Nominal annual rate: periodic rate × periods per year; not EAR. |
| LC.INTEREST.ACCRUED | `LoansAndCredit.accruedInterest` | Simple accrued interest using explicit dates and day-count convention. |
| LC.BALANCE.REMAINING | `LoansAndCredit.remainingBalance` | Remaining balance after contractual regular payments, using schedule row rounding. |
| LC.BALLOON.PAYMENT | `LoansAndCredit.balloonPayment` | Contractual balance remaining after the stated number of payments. |
| LC.PAYOFF.AMOUNT | `LoansAndCredit.payoffAmount` | Outstanding balance plus separately supplied accrued interest and fees. |
| LC.APR.US.REGZ.CLOSED_END | `LoansAndCredit.usRegZClosedEndApr` | US closed-end APR from caller-defined amount financed and consecutive regular payments; limited to equally spaced periods. |
| LC.EIR.PH.BSP.BANK | `LoansAndCredit.philippineBspBankEffectiveInterestRate` | Dated cash-flow EIR from explicit net proceeds, payments, and day-count; does not infer regulatory coverage or charge inclusion. |
| LC.LTV | `LoansAndCredit.loanToValue` | Loan amount / caller-valued collateral amount. |
| LC.DSCR | `LoansAndCredit.debtServiceCoverageRatio` | Net operating income / debt service for the same period. |
| LC.CREDIT.EXPECTED_LOSS.SIMPLIFIED | `LoansAndCredit.simplifiedExpectedCreditLoss` | PD × LGD × EAD approximation; not a complete IFRS 9 ECL calculation. |

Rates use decimal fractions. Payment periods are one-based; all currency amounts in a calculation must share a currency. Irregular loan schedules and the full legal/regulatory interpretation of APR/EIR are outside this implementation.

### Accounting

| Formula ID | Public API | Definition / convention |
|---|---|---|
| ACC.DEPRECIATION.STRAIGHT_LINE | `Accounting.straightLineDepreciation` | (Cost − residual value) / useful life. |
| ACC.DEPRECIATION.DECLINING_BALANCE | `Accounting.decliningBalanceDepreciation` | Opening carrying amount × explicit period rate, capped at residual value. |
| ACC.DEPRECIATION.DOUBLE_DECLINING | `Accounting.doubleDecliningBalanceDepreciation` | Opening carrying amount × (2 / useful life), capped at residual value. |
| ACC.DEPRECIATION.SUM_OF_YEARS_DIGITS | `Accounting.sumOfYearsDigitsDepreciation` | Depreciable amount × remaining-life fraction for a one-based useful-life period. |
| ACC.DEPRECIATION.UNITS_OF_PRODUCTION | `Accounting.unitsOfProductionDepreciation` | Depreciable amount × actual production / estimated total production. |
| ACC.AMORTIZATION.INTANGIBLE | `Accounting.intangibleAmortization` | Straight-line finite-life amortization; a null useful life represents indefinite life and returns zero. |
| ACC.ACCRUAL.EXPENSE | `Accounting.expenseAccrual` | Expense incurred less amount paid. |
| ACC.ACCRUAL.REVENUE | `Accounting.revenueAccrual` | Revenue earned less cash received. |
| ACC.PREPAYMENT.RECOGNITION | `Accounting.prepaidExpenseRecognition` | Straight-line cumulative recognition slice over explicit elapsed/total periods. |
| ACC.DEFERRED_REVENUE.RECOGNITION | `Accounting.deferredRevenueRecognition` | Straight-line cumulative recognition slice over explicit elapsed/total periods. |
| ACC.WORKING_CAPITAL.NET | `Accounting.workingCapital` | Current assets − current liabilities. |
| ACC.WORKING_CAPITAL.OPERATING | `Accounting.operatingWorkingCapital` | Current assets less explicit cash, less current liabilities excluding explicit interest-bearing current debt. |
| ACC.RATIO.CURRENT | `Accounting.currentRatio` | Current assets / current liabilities. |
| ACC.RATIO.QUICK | `Accounting.quickRatio` | Explicit cash/receivables or current-assets-less-inventory/prepayments component policy. |
| ACC.STATEMENT.INCOME | `Accounting.incomeStatement` | Typed arithmetic over caller-classified income, costs, expenses, interest, and tax. |
| ACC.STATEMENT.BALANCE_SHEET | `Accounting.balanceSheet` | Totals assets, liabilities, and equity; reports liabilities + equity − assets and a rounded balanced flag. |
| ACC.CASH_FLOW.OPERATIONS.INDIRECT | `Accounting.indirectOperatingCashFlow` | Simplified indirect-method operating cash-flow bridge using explicit caller-classified adjustments. |
| ACC.STATEMENT.CASH_FLOW | `Accounting.cashFlowStatement` | Totals caller-classified operating, investing, and financing cash flows and computes closing cash. |
| ACC.EPS.BASIC | `Accounting.basicEarningsPerShare` | Profit attributable to ordinary holders / weighted-average ordinary shares supplied by the caller; result retains the MajikMoney currency. |
| ACC.AMORTIZED_COST.ROLL_FORWARD | `Accounting.amortizedCostRollForward` | Simplified opening amortized cost + EIR interest income − cash received. |

These methods calculate from explicit inputs; they do not determine recognition or presentation policy and do not certify IFRS, PFRS, or US GAAP compliance. The amortized-cost roll-forward omits new originations, derecognition, impairment movements, and foreign exchange.


## Phase 4 formula implementation record

The BusinessFinance, Pricing, and CostAccounting APIs, typed contracts, JSDoc, domain barrels, root exports, and focused Vitest files are present. Their current status is **Implemented — validation pending**: focused Phase 4 tests, the full `npm run check`, and packed-package verification have not yet been executed.

### BusinessFinance

| Formula ID | Public API | Definition / convention |
|---|---|---|
| BF.REVENUE.TOTAL | `BusinessFinance.totalRevenue` | Sum of non-empty caller-classified revenue items in one currency. |
| BF.EXPENSE.TOTAL | `BusinessFinance.totalExpenses` | Sum of non-empty caller-classified expense items in one currency. |
| BF.PROFIT.GROSS | `BusinessFinance.grossProfit` | Revenue − cost of goods sold. |
| BF.PROFIT.OPERATING | `BusinessFinance.operatingProfit` | Revenue − COGS − operating expenses. |
| BF.PROFIT.NET | `BusinessFinance.netProfit` | Operating profit + other income − other expenses − interest expense − income-tax expense. |
| BF.MARGIN.GROSS | `BusinessFinance.grossMargin` | Gross profit / positive revenue. |
| BF.MARGIN.OPERATING | `BusinessFinance.operatingMargin` | Operating income / positive revenue. |
| BF.MARGIN.NET | `BusinessFinance.netMargin` | Net income / positive revenue. |
| BF.CONTRIBUTION.AMOUNT | `BusinessFinance.contributionMarginAmount` | Revenue − variable costs. |
| BF.CONTRIBUTION.RATIO | `BusinessFinance.contributionMargin` | Contribution amount / positive revenue. |
| BF.CONTRIBUTION.PER_UNIT | `BusinessFinance.contributionPerUnit` | Selling price per unit − variable cost per unit. |
| BF.BREAK_EVEN.UNITS | `BusinessFinance.breakEvenUnits` | Fixed costs / positive contribution per unit; returns theoretical Decimal quantity. |
| BF.BREAK_EVEN.REVENUE | `BusinessFinance.breakEvenRevenue` | Fixed costs / positive caller-supplied contribution-margin ratio. |
| BF.TARGET_PROFIT.UNITS | `BusinessFinance.targetProfitUnits` | (Fixed costs + target operating profit) / contribution per unit. |
| BF.LEVERAGE.OPERATING | `BusinessFinance.degreeOfOperatingLeverage` | Contribution margin / non-zero operating income. |
| BF.REVENUE.GROWTH | `BusinessFinance.revenueGrowth` | (Current − previous) / positive previous-period revenue. |
| BF.EXPENSE.REVENUE.RATIO | `BusinessFinance.expenseToRevenueRatio` | Expenses / positive revenue. |
| BF.PROFIT.AFTER_TAX | `BusinessFinance.afterTaxProfit` | Pre-tax profit less Tax-engine result for an explicit taxable base and TaxApplication. |

### Pricing

| Formula ID | Public API | Definition / convention |
|---|---|---|
| PRICING.COST_PLUS | `Pricing.costPlusPrice` | Unit cost × (1 + markup-on-cost fraction). |
| PRICING.MARKUP.TO_MARGIN | `Pricing.markupToMargin` | Markup / (1 + markup). |
| PRICING.MARGIN.TO_MARKUP | `Pricing.marginToMarkup` | Gross margin / (1 − gross margin). |
| PRICING.TARGET_GROSS_MARGIN | `Pricing.targetGrossMarginPrice` | Unit cost / (1 − target gross margin). |
| PRICING.TARGET_CONTRIBUTION_MARGIN | `Pricing.targetContributionPrice` | Variable cost per unit / (1 − target contribution-margin ratio). |
| PRICING.DISCOUNT.SINGLE | `Pricing.applyDiscount` | One discount fraction applied to list price. |
| PRICING.DISCOUNT.STACKED | `Pricing.applyStackedDiscounts` | Discounts applied sequentially to remaining price; rates are not additive. |
| PRICING.TAX.EXCLUSIVE.COMPONENTS | `Pricing.taxExclusiveComponents` | Adds tax from an explicit TaxApplication and taxable base. |
| PRICING.TAX.INCLUSIVE.COMPONENTS | `Pricing.taxInclusiveComponents` | Reconciles supplied inclusive price with explicit taxable base plus selected rounded tax. |
| PRICING.VOLUME.TIERS | `Pricing.volumePrice` | Ordered all-units or graduated quantity bands ending in an unbounded tier. |
| PRICING.ELASTICITY.POINT | `Pricing.pointPriceElasticity` | (dQ/dP) × (P/Q); signed point elasticity. |
| PRICING.ELASTICITY.ARC | `Pricing.arcPriceElasticity` | Midpoint percentage change in quantity divided by midpoint percentage change in price. |
| PRICING.REVENUE.MAX.LINEAR | `Pricing.linearDemandRevenueMaximum` | Revenue maximum for explicit linear demand Q = a − bP. |
| PRICING.VALUE_BASED | `Pricing.valueBasedPrice` | Reference price + caller-selected share of perceived customer value gap. |

Tax methods use the existing Tax engine and its effective-date, version, and currency checks. Neither method infers a taxable base, rule, tax rate, jurisdiction, or required inclusive/exclusive treatment. The selected tax rule must explicitly declare additive treatment; withholding, deduction, informational, or unspecified treatment is rejected for tax-added price composition. Inclusive decomposition requires the caller to supply the taxable base and a total that exactly reconciles after currency rounding.

### CostAccounting

| Formula ID | Public API | Definition / convention |
|---|---|---|
| CA.COGS.PERIODIC | `CostAccounting.costOfGoodsSold` | Opening inventory + purchases − purchase returns + freight-in − closing inventory. |
| CA.COST.CLASSIFICATION | `CostAccounting.classifyCost` | Preserves caller-provided direct/indirect and fixed/variable/mixed classification. |
| CA.COST.VARIABLE | `CostAccounting.variableCostAtActivity` | Variable rate per driver unit × explicit activity quantity. |
| CA.COST.MIXED | `CostAccounting.mixedCostAtActivity` | Fixed component + variable rate × explicit activity. |
| CA.CVP.SINGLE_PRODUCT | `CostAccounting.costVolumeProfit` | Single-product revenue, variable cost, contribution, fixed costs, operating income, ratio, and break-even units. |
| CA.OVERHEAD.ALLOCATION | `CostAccounting.allocateOverhead` | Proportional allocation by caller-selected bases with rounding residue assigned to a positive-base object. |
| CA.COST.ABSORPTION.UNIT | `CostAccounting.absorptionCosting` | Direct materials + direct labor + variable and fixed manufacturing overhead, divided by produced units. |
| CA.COST.ACTIVITY_BASED | `CostAccounting.activityBasedCosting` | Activity pool rates and object allocation from explicit driver consumption; unallocated pool cost is reported. |
| CA.COST.STANDARD | `CostAccounting.standardCost` | Sum of standard quantity × standard rate per unit. |
| CA.COST.VARIANCE | `CostAccounting.costVariance` | Actual cost − standard cost; positive is unfavorable, negative is favorable. |
| CA.COST.BATCH | `CostAccounting.batchCost` | Sum of caller-assigned batch cost components. |
| CA.COST.UNIT | `CostAccounting.unitCost` | Total cost / positive number of units. |
| CA.COST.ALLOCATED.PER_UNIT | `CostAccounting.allocatedCostPerUnit` | Direct cost plus allocated overhead divided by product/service units. |

Cost classification, inventory policy, relevant range, allocation bases, cost drivers, and standard rates remain caller-owned. The APIs perform calculations and do not determine accounting-standard compliance.



## Phase 5 implementation record — 2026-12-28

**Domains:** StartupFinance, SaaSEconomics, CorporateFinance.  
**Status:** Implemented — validation pending. Source contracts, method JSDoc, formula IDs, focused tests, and root/domain API coverage are present. Test execution, full typecheck/build, and packed-package verification remain pending.

### StartupFinance

| Formula ID | Implemented coverage | Sources |
|---|---|---|
| START.BURN.GROSS | Gross burn from caller-selected cash outflows. | S09, S27 |
| START.BURN.NET | Net burn from caller-selected cash inflows/outflows; negative burn means cash generation. | S09, S27 |
| START.BURN.AVERAGE | Equal-period average gross/net burn from explicit observations. | S27 |
| START.RUNWAY.CONSTANT_BURN | Cash above minimum reserve divided by positive average monthly net burn; zero/negative burn has explicit status. | S27 |
| START.FORECAST.CASH | Period cash roll-forward, reserve shortfall, minimum cash and maximum cumulative funding need. | S09, S27 |
| START.RUNWAY.FORECAST | Time-varying runway from explicit forecast balances and reserve threshold. | S27 |
| START.FUNDING.REQUIREMENT | Maximum funding required to preserve reserve over the forecast horizon. | S27 |
| START.ROUND.DILUTION.SIMPLE | Simple pre-/post-money ownership for a priced equity round. | S27, S28 |
| START.ROUND.CAP_TABLE.SIMPLE | Pro forma price/share issuance and ownership from supplied fully diluted shares. | S28 |

### SaaSEconomics

| Formula ID | Implemented coverage | Sources |
|---|---|---|
| SAAS.MRR.NORMALIZED | Month-normalized MRR from caller-classified recurring items and explicit discount basis. | S25 |
| SAAS.ARR.RUN_RATE | Annualized run-rate ARR = 12 × MRR. | S25 |
| SAAS.ARR.CONTRACT_VALUE | Annual recurring contract value, distinct from run-rate ARR. | S25 |
| SAAS.MRR.BRIDGE | New, expansion, reactivation, contraction and churned MRR movement bridge. | S25 |
| SAAS.MRR.FORECAST | Sequential period MRR forecast from explicit movement assumptions. | S25 |
| SAAS.ARPA.MONTHLY / SAAS.ARPU.MONTHLY | Monthly revenue per active account/user. | S25 |
| SAAS.CHURN.LOGO / SAAS.CHURN.GROSS_MRR | Fixed-opening-cohort customer churn and gross MRR churn. | S25 |
| SAAS.RETENTION.GRR / SAAS.RETENTION.NRR | Gross and net retention on opening-cohort MRR; expansion is excluded from GRR and explicit in NRR. | S25 |
| SAAS.COHORT.RETENTION.LOGO | Retention fractions for a fixed acquired customer cohort. | S25 |
| SAAS.CAC.BLENDED | CAC for a caller-allocated blended or channel-specific cost pool. | S25 |
| SAAS.LTV.CHURN_RATIO | Approximate steady-state ARPA × gross margin ÷ periodic churn. | S25 |
| SAAS.LTV.COHORT_DISCOUNTED | Survival-weighted discounted contribution LTV. | S25 |
| SAAS.CAC.PAYBACK | CAC divided by periodic contribution per customer. | S25 |

### CorporateFinance

| Formula ID | Implemented coverage | Sources |
|---|---|---|
| CORP.CAPM.COST_OF_EQUITY | CAPM cost of equity from risk-free rate, beta and market risk premium. | S15, S16, S32 |
| CORP.COST_OF_DEBT.AFTER_TAX | After-tax debt cost using explicit no-tax, scalar-rate or TaxApplication input. | S15 |
| CORP.CAPITAL_STRUCTURE.MARKET_WEIGHTS | Market-value debt/equity/preferred-equity weights. | S15 |
| CORP.WACC.MARKET_VALUE | WACC from market capital weights and explicit after-tax debt cost. | S15 |
| CORP.LEVERAGE.DEBT_TO_EQUITY / CORP.LEVERAGE.DEBT_TO_CAPITAL | Market-value debt leverage ratios. | S15 |
| CORP.BETA.UNLEVER / CORP.BETA.RELEVER | Hamada-style unlevered/relevered beta with explicit tax-rate input. | S15 |
| CORP.CAPITAL_BUDGETING.NPV.PERIODIC | Periodic project NPV with period zero at cash-flow index zero. | S02, S15 |
| CORP.FUNDING.DEBT_VS_EQUITY | Explicit after-tax debt and equity component-cost comparison. | S15 |

### Phase 5 convention and validation notes

- Rates and ratios are decimal fractions. Currency amounts use MajikMoney; Decimal intermediates are retained until currency output rounding.
- Startup forecast periods, reserve, and cash-flow composition are caller-supplied. The simple cap table is not a SAFE/convertible or option-pool conversion model.
- SaaS metrics are operational definitions, not accounting recognition rules. Annualized ARR and annual contract value remain distinct. Attribution, cohort dates, and inclusion rules are caller-owned.
- CAPM basis and beta estimate are caller-owned. WACC uses market-value weights; tax impact is explicit and never inferred.
- Focused test files are test/core/startup-finance/startup-finance.test.ts, test/core/saas-economics/saas-economics.test.ts, test/core/corporate-finance/corporate-finance.test.ts, and test/public-api.test.ts. They have not been executed in this implementation session.


## Phase 6 implementation record — 2026-12-29

**Domains:** Investment, EquityMarkets, Valuation.  
**Status:** Implemented — validation pending. Source contracts, method JSDoc, formula IDs, focused test files, and root/domain API assertions are present. Test execution, full typecheck/build, and packed-package verification remain pending.

### Investment

| Formula ID | Implemented coverage | Sources |
|---|---|---|
| INV.CAGR | Explicit-period CAGR delegated to BasicFinance.cagr to avoid duplicate arithmetic. | S01 |
| INV.HPR / INV.ROI.TOTAL_RETURN | Holding-period and total investment return from beginning value, ending value, and distributions. | S01, S17 |
| INV.ROIC / INV.ROE / INV.ROA | Operating and equity/asset returns using caller-defined period numerators and average capital bases. | S15 |
| INV.TWR.GEOMETRIC | Geometric linking of caller-calculated sub-period returns. | S17, S33 |
| INV.MWR.XIRR.DATED | Investor-level dated money-weighted return with ending valuation and all discovered XIRR roots. | S01, S17 |
| INV.SHARPE.EX_POST / INV.TREYNOR | Mean excess return over sample total-risk or caller-supplied beta. | S33, S34, S36 |
| INV.INFORMATION_RATIO | Mean active return divided by sample tracking error. | S36 |
| INV.JENSEN_ALPHA | CAPM expected-return difference using caller-supplied beta and benchmark. | S16, S33 |
| INV.SORTINO.MAR.POPULATION | Target-based Sortino with explicit MAR and downside-deviation denominator convention. | S33, S35 |

### EquityMarkets

| Formula ID | Implemented coverage | Sources |
|---|---|---|
| EQ.MARKET_CAPITALIZATION.SHARE_COUNT_BASIS | Price × explicit basic or diluted shares outstanding. | S11, S15 |
| EQ.RETURN.PRICE_SIMPLE / EQ.RETURN.LOG | Simple price and continuously compounded log returns; dividends excluded. | S15 |
| EQ.DIVIDEND.PER_SHARE / EQ.DIVIDEND.YIELD.ANNUAL | Caller-selected dividend/share count and explicit trailing/forward annualization basis. | S15 |
| EQ.EPS.BASIC / EQ.EPS.DILUTED.CALLER_ADJUSTED | EPS arithmetic over supplied numerator and weighted-average basic/diluted shares. | S11 |
| EQ.MULTIPLE.PRICE_EARNINGS | P/E with explicit trailing/forward, basic/diluted/adjusted earnings basis. | S11, S15 |
| EQ.VOLATILITY.HISTORICAL.SAMPLE | Sample standard deviation of sequential log returns. | S15, S39 |
| EQ.VOLATILITY.HISTORICAL.ANNUALIZED | Caller-periodized square-root-of-time annualization, with serial-correlation caveat. | S39 |
| EQ.BETA.HISTORICAL.SAMPLE | Sample covariance(security, benchmark) / sample benchmark variance. | S15, S16, S34 |

### Valuation

| Formula ID | Implemented coverage | Sources |
|---|---|---|
| VAL.NOPAT.TAX_APPLICATION | EBIT less explicit caller-selected TaxApplication calculation. | S07, S15 |
| VAL.FCFF.OPERATING | NOPAT + D&A − CapEx − increase in net working capital. | S07, S15 |
| VAL.FCFE.EQUITY | Net income + D&A − CapEx − increase in NWC + net borrowing. | S07, S15 |
| VAL.TERMINAL.GORDON_GROWTH / VAL.TERMINAL.EXIT_MULTIPLE | Perpetuity-growth terminal value and separately identified exit-multiple value. | S05, S15 |
| VAL.DCF.FCFF.WACC | Period-one-through-n FCFF and period-n terminal value discounted at explicitly named WACC. | S15 |
| VAL.DCF.FCFE.COST_OF_EQUITY | Period-one-through-n FCFE and period-n terminal equity value discounted at cost of equity. | S15 |
| VAL.DDM.MULTI_PERIOD | Forecast per-share dividends and optional terminal share value discounted at per-period cost of equity. | S15 |
| VAL.DCF.SENSITIVITY.GORDON | Caller-selected FCFF/FCFE sensitivity grid over discount and perpetual growth rates. | S15 |
| VAL.COMPARABLES.ENTERPRISE_MULTIPLE | Implied enterprise value from selected metric and caller-selected multiple. | S15 |
| VAL.ENTERPRISE_TO_EQUITY.BRIDGE | EV + cash + non-operating assets − debt − other senior claims. | S15 |
| VAL.EQUITY.VALUE_PER_SHARE | Equity value divided by explicitly basic or diluted shares outstanding. | S11 |

### Phase 6 convention and validation notes

- Rates/returns are decimal fractions. Return series must be aligned and use consistent periodicity. Sharpe/information ratios use sample standard deviation; Sortino uses sqrt(sum(min(0, r − MAR)^2) / N). No investment ratio is annualized implicitly.
- CAGR reuses BasicFinance.cagr. MWR reuses the shared dated XIRR scanner and exposes all bounded search candidates; the caller must resolve ambiguity where multiple roots exist.
- EPS numerator adjustments, dilution schedules, P/E earnings selection, dividends, share classes, market data, benchmarks, return windows, corporate actions, and volatility annualization assumptions are caller-owned.
- NOPAT and FCFF require non-negative EBIT plus explicit TaxApplication; no loss tax benefit or legal deductibility is inferred. FCFE uses supplied after-tax net income without second tax application.
- FCFF/WACC yields enterprise value; FCFE/cost-of-equity yields equity value. Forecast entries are periods 1..n and terminal value is measured/discounted at period n. Gordon growth requires discount rate greater than growth.
- DCF sensitivity keeps derived terminal-value Decimal precision through discounting and rounds only at currency output boundaries. Peer selection and metric normalization remain caller-owned.
- Focused test files are test/core/investment/investment.test.ts, test/core/equity-markets/equity-markets.test.ts, test/core/valuation/valuation.test.ts, and test/public-api.test.ts. They have not been executed in this implementation session.

 
## Phase 7 implementation record — 2026-12-29

**Domains:** FixedIncome and Derivatives.  
**Status:** Implemented — validation pending. Domain contracts, method JSDoc, formula IDs, focused test files, and root/façade API assertions are present. Focused/full test execution, build, and packed-package verification remain pending.

### FixedIncome

| Formula ID | Implemented coverage | Sources |
|---|---|---|
| FI.BOND.CASH_FLOWS | Coupon and optional principal cash flows from explicitly ordered, contiguous coupon periods and supplied dates. | S20, S21 |
| FI.COUPON.ACCRUAL / FI.BOND.ACCRUED_INTEREST | Notional × annual coupon rate × year fraction under a selected shared day-count convention. | S20, S21, S22 |
| FI.BOND.PRICE.DIRTY | Dated post-settlement cash flows discounted using explicit nominal yield, compounding frequency, and year fraction. | S20, S21, S22 |
| FI.BOND.PRICE.CLEAN | Dirty price less explicitly supplied accrued interest. | S20, S21, S22 |
| FI.BOND.YIELD.CURRENT | Annual coupon payment divided by market price. | S22 |
| FI.BOND.DISCOUNT_PREMIUM | Signed market-price difference and percentage relative to par; premium positive, discount negative. | S20, S22 |
| FI.BOND.YTM / FI.BOND.YTC | Bounded bisection yield solve against explicit dated bond/call cash flows with price residual and convergence diagnostics. | S20, S21, S22 |
| FI.BOND.YTW | Lowest converged result across caller-supplied redemption schedules, preserving each scenario diagnostic. | S20, S21, S22 |
| FI.DURATION.MACAULAY / FI.DURATION.MODIFIED | PV-weighted dated cash-flow time and conversion under nominal compounding frequency. | S20, S21 |
| FI.CONVEXITY.BOND / FI.DURATION.DV01 | Analytical dated-cash-flow convexity and first-order one-basis-point DV01. | S20, S21 |
| FI.CURVE.DISCOUNT_FACTOR | Supplied discount nodes with linear-zero, linear-DF, or log-linear-DF interpolation; no implicit extrapolation/bootstrap. | S20, S21 |
| FI.CURVE.ZERO_RATE / FI.CURVE.FORWARD_RATE | Continuously compounded zero and interval forward rates from discount factors. | S20, S21 |

### Derivatives

| Formula ID | Implemented coverage | Sources |
|---|---|---|
| DER.FORWARD.CONTINUOUS_CARRY | Spot × exp((risk-free rate − continuous yield) × maturity), with explicit PV of known discrete distributions as an alternative. | S19, S37 |
| DER.FUTURES.CONTINUOUS_CARRY | Forward carry price under the documented deterministic-rate equivalence assumption. | S19, S37 |
| DER.FORWARD.PAYOFF | Signed long/short terminal spot less delivery price times non-negative quantity. | S19, S37 |
| DER.OPTION.INTRINSIC / DER.OPTION.TIME_VALUE | Call/put intrinsic value and market premium less intrinsic value. | S19, S37 |
| DER.BSM.EUROPEAN | European Black-Scholes-Merton call/put model using continuous rates/yield and constant volatility. | S19, S37 |
| DER.BSM.GREEKS | Analytic delta, gamma, theta, vega, and rho with documented scaling/time direction. | S19, S37 |
| DER.OPTION.IMPLIED_VOLATILITY.BSM | Bounded implied-volatility bisection with model repricing residual and convergence diagnostics. | S19, S37 |
| DER.OPTION.MONTE_CARLO.GBM | Seeded risk-neutral geometric-Brownian-motion Monte Carlo for European options, with antithetic-pair-aware standard error. | S19, S37, S40 |
| DER.OPTION.CRR_TREE | Cox-Ross-Rubinstein binomial valuation for European/American exercise. | S40 |
| DER.OPTION.PUT_CALL_PARITY | European put-call-parity residual under continuous carry. | S19, S37 |
| DER.SWAP.FIXED_LEG / DER.SWAP.FLOATING_LEG | Periodic coupon amounts and discounted PV using explicit notional, accrual, fixings, spread, and discount factor. | S20, S21 |
| DER.SWAP.PAR_RATE | Floating-leg PV divided by the explicit discounted fixed-leg annuity. | S20, S21 |

### Phase 7 convention and validation notes

- Currency amounts use MajikMoney. Rates, yields, time fractions, volatility, curve values, Greeks, and ratios use the isolated QuantiFi Decimal context. Currency rounding occurs at MajikMoney output boundaries.
- DateOnly and shared yearFraction provide ACT/360, ACT/365F, ACT/ACT-ISDA, 30/360-US, and 30E/360. ACT/ACT-ICMA, holiday calendars, stubs, business-day roll, and schedule generation are not inferred.
- Bond cash flows are positive holder receipts and are supplied/generated from explicit coupon periods. Bond pricing discounts flows strictly after settlement. Clean market quotes require accrued interest to derive dirty target price; dirty quotes reject extra accrued interest.
- YTM/YTC solvers require a sign-changing configured bracket and expose residual/convergence diagnostics. A search result is not silently accepted as converged. Yield-to-worst only selects among supplied scenarios whose solve converged.
- Duration is Macaulay in years; modified duration uses the stated nominal yield-compounding convention; convexity uses the dated cash-flow derivative; DV01 is a first-order one-basis-point yield sensitivity rather than key-rate duration.
- Curves are constructed from explicit positive discount factors and increasing year maturities. The interpolation method is named; extrapolation, curve bootstrapping, curve calibration, and collateral/CSA selection are not inferred.
- Forward/futures pricing assumes deterministic continuous risk-free carry. Known discrete cash distributions are discounted with the supplied continuous rate and explicit payment times. Stochastic-rate futures convexity adjustments are outside this method.
- BSM is a European constant-volatility model. Normal CDF calls reuse the shared Abramowitz-Stegun approximation, so model values inherit its documented approximation error. Greeks use vega/rho per 1.0 change and theta per year of calendar-time passage.
- Implied volatility returns the bounded root and repricing diagnostics. A volatility surface, smile interpolation, quote normalization, and market data retrieval are not included. CRR supports finite-step European/American exercise only. Seeded Monte Carlo prices European vanilla options with binary64 path arithmetic, explicit seed/path count, optional antithetic variates, and an unrounded standard-error diagnostic; it does not implement a generic stochastic-process engine or exotic payoffs.
- Swap legs use caller-provided periods, notional, accrual fractions, fixings, spreads, and discount factors. Principal exchanges and contractual calendars/lags must be represented separately.
- Focused tests are test/core/fixed-income/fixed-income.test.ts, test/core/derivatives/derivatives.test.ts, and test/public-api.test.ts. They have not been executed in this implementation session.


## Phase 8 formula implementation record

### QuantitativeAnalysis

| Formula ID | Public API | Definition / convention | Sources |
|---|---|---|---|
| QUANT.DIST.BERNOULLI | QuantitativeAnalysis.bernoulliProbability | Bernoulli mass for outcome 0 or 1 and explicit success probability. | S24 |
| QUANT.DIST.LOGNORMAL.DENSITY | QuantitativeAnalysis.lognormalProbabilityDensity | Lognormal density for positive x, explicit log-mean, and positive log-standard-deviation. | S24 |
| QUANT.NORMAL.QUANTILE | QuantitativeAnalysis.normalQuantile | Bounded bisection inverse of the shared approximate normal CDF. | S24 |
| QUANT.RNG.XORSHIFT32 | QuantitativeAnalysis.randomUniformSequence | Deterministic seeded xorshift32 draws in (0, 1); simulation use only, not cryptographic. | — |
| QUANT.RNG.NORMAL.BOX_MULLER | QuantitativeAnalysis.randomNormalSequence | Deterministic standard-normal draws from xorshift32 uniforms and Box-Muller. | S23, S24 |
| QUANT.MONTE_CARLO.ESTIMATE | QuantitativeAnalysis.monteCarloEstimate | Sample mean, unbiased sample variance, standard error, and normal-approximation confidence interval. | S23 |
| QUANT.PROCESS.GBM | QuantitativeAnalysis.geometricBrownianMotion | Seeded terminal path values under caller-supplied geometric Brownian motion drift, volatility, horizon, steps, and paths. | S32, S41 |
| QUANT.REGRESSION.OLS | QuantitativeAnalysis.ordinaryLeastSquares | OLS fitted by column-pivoted modified Gram-Schmidt QR, with rank and residual diagnostics. | S23 |
| QUANT.INTEGRATION.TRAPEZOIDAL | QuantitativeAnalysis.integrateTrapezoidal | Composite trapezoidal integration over strictly increasing tabulated x values. | S23 |
| QUANT.OPTIMIZATION.GOLDEN_SECTION | QuantitativeAnalysis.minimizeScalar | Bounded golden-section minimization assuming a unimodal scalar objective. | S23 |

### PortfolioManagement

| Formula ID | Public API | Definition / convention | Sources |
|---|---|---|---|
| PORT.RETURN.WEIGHTED | PortfolioManagement.portfolioReturnSeries | Period returns as the weighted sum of aligned asset returns. | S18, S32 |
| PORT.RETURN.EXPECTED | PortfolioManagement.expectedPortfolioReturn | Weighted expected asset returns with weights summing to one. | S18, S32 |
| PORT.COVARIANCE.MATRIX | PortfolioManagement.covarianceMatrix | Pairwise sample or population covariance from aligned per-asset observations. | S18, S32 |
| PORT.CORRELATION.MATRIX | PortfolioManagement.correlationMatrix | Pairwise Pearson correlations from aligned per-asset observations. | S18, S32 |
| PORT.RISK.VARIANCE / PORT.RISK.VOLATILITY | PortfolioManagement.portfolioVariance / portfolioVolatility | w'Σw and its square root; covariance must be symmetric and positive semidefinite. | S18 |
| PORT.TRACKING_ERROR | PortfolioManagement.trackingError | Sample standard deviation of aligned active returns; no annualization. | S33, S36 |
| PORT.BETA | PortfolioManagement.portfolioBeta | Sample covariance of portfolio and benchmark divided by sample benchmark variance. | S34 |
| PORT.DIVERSIFICATION.RATIO | PortfolioManagement.diversificationRatio | Weighted asset volatility divided by portfolio volatility; long-only weights. | S18 |
| PORT.RISK.CONTRIBUTION | PortfolioManagement.riskContributions | Marginal, component, and percentage volatility contribution from Σw and portfolio volatility. | S18 |
| PORT.OPTIMIZATION.MIN_VARIANCE | PortfolioManagement.minimumVariancePortfolio | Projected-gradient minimum variance subject to full-investment and explicit box weight bounds. | S18, S32 |
| PORT.EFFICIENT_FRONTIER | PortfolioManagement.meanVarianceFrontier | Caller-sampled mean-variance utility optima across explicit risk-aversion levels; not an exhaustive target-return frontier. | S18, S32 |

### RiskManagement

| Formula ID | Public API | Definition / convention | Sources |
|---|---|---|---|
| RISK.VAR.HISTORICAL | RiskManagement.historicalValueAtRisk | Empirical nearest-rank quantile of same-currency monetary losses. | S23, S24 |
| RISK.VAR.PARAMETRIC.NORMAL | RiskManagement.parametricNormalValueAtRisk | Mean loss plus standard-normal quantile times loss standard deviation; normality is explicit. | S23, S24 |
| RISK.VAR.SIMULATION | RiskManagement.simulationValueAtRisk | Empirical nearest-rank quantile of caller-generated simulated monetary losses. | S23, S24 |
| RISK.ES.EMPIRICAL_QUANTILE_INTEGRAL | RiskManagement.expectedShortfall | Empirical quantile-integral tail mean using fractional mass at the VaR boundary. | S38, S26 |
| RISK.DRAWDOWN.MAXIMUM | RiskManagement.maximumDrawdown | Largest positive-wealth peak-to-trough drawdown, with amount, fraction, and observation indices. | S17, S35 |
| RISK.DOWNSIDE.DEVIATION | RiskManagement.downsideDeviation | Square root of mean squared shortfalls below an explicit minimum acceptable return. | S35, S36 |
| RISK.SENSITIVITY.ONE_FACTOR | RiskManagement.oneFactorSensitivity | Finite-difference monetary change per full unit of an explicitly supplied factor shock. | S23 |
| RISK.STRESS.LINEAR | RiskManagement.stressTest | First-order monetary P&L impact from named factor exposures and explicit shocks. | S23, S26 |
| RISK.SCENARIO.LINEAR | RiskManagement.scenarioAnalysis | Named caller-supplied linear stress scenarios over a shared exposure set. | S23, S26 |

### Phase 8 convention and validation notes

- Rates, returns, weights, probabilities, standard errors, and model diagnostics are Decimal values. Monetary VaR, wealth drawdown amounts, sensitivity, and stress outputs use MajikMoney; aggregates retain unrounded Decimal values until the output boundary where applicable.
- Normal quantiles reuse the shared Abramowitz-Stegun CDF approximation (approximately 8e-8 absolute probability error). The inverse is bounded to probabilities greater than 1e-8 and less than 1 − 1e-8.
- xorshift32 and Box-Muller are deterministic simulation utilities, not cryptographic random generation. GBM path evolution uses binary64; path count, step count, and total path-step work are bounded. Drift, volatility, time horizon, and seed are explicit.
- OLS uses column-pivoted modified Gram-Schmidt QR and rejects rank-deficient designs. Regression diagnostics use centered R-squared and residual degrees of freedom; no causal inference or robust standard errors are claimed.
- Portfolio input return series must be aligned by observation. Sample covariance/correlation are defaults, with population estimation explicitly selectable for covariance construction. Covariance matrices used for portfolio risk and optimization must be symmetric positive semidefinite.
- Optimization enforces weights summing to one and explicit per-asset bounds. It returns convergence state and iteration count. The mean-variance frontier is sampled at caller-provided risk-aversion levels and should not be represented as a continuous or target-return solver.
- Historical and simulation VaR use a nearest-rank empirical quantile and retain estimator labels. Simulation VaR uses caller-generated monetary losses. Parametric VaR explicitly assumes normally distributed losses. Confidence level and same-currency loss inputs are required.
- Expected shortfall follows the empirical quantile-integral definition. At a discrete VaR boundary it assigns fractional mass to the threshold observation rather than averaging only observations strictly greater than VaR.
- Drawdown requires positive wealth values in one currency. Downside deviation uses all observations in the denominator and does not annualize. Stress and scenario calculations are first-order linear approximations from explicit monetary factor sensitivities and decimal shocks.
- These methods do not retrieve market data, infer return frequencies or missing-data policies, build stochastic volatility models, calibrate distributions, perform nonlinear revaluation, or calculate Basel regulatory capital.
- Focused tests are test/core/quantitative-analysis/quantitative-analysis.test.ts, test/core/portfolio-management/portfolio-management.test.ts, test/core/risk-management/risk-management.test.ts, and test/public-api.test.ts. They have been added but not executed in this implementation session.



## Phase 9 universal mathematical foundation formula record

Phase 9 publishes broadly reusable mathematical functions. These are distinct from industry/professional domain classes.

### Units and dimensional analysis

| Formula ID | Public API | Definition / convention | Sources |
|---|---|---|---|
| UNIT.DEFINITION.SI | \`createUnit\`, \`SI_UNITS\` | Immutable unit definition with SI dimension vector, positive scale-to-base and optional affine offset. | S42 |
| UNIT.QUANTITY.CREATE | \`createQuantity\` | Creates a Decimal-valued quantity with an explicit unit. | S42 |
| UNIT.CONVERSION | \`convertQuantity\` | Converts through SI base representation: base = value × scale + offset; dimensions must match. | S42 |
| UNIT.ADD / UNIT.SUBTRACT | \`addQuantities\` / \`subtractQuantities\` | Converts the right operand into the left operand's unit before addition/subtraction. | S42 |
| UNIT.MULTIPLY / UNIT.DIVIDE | \`multiplyQuantities\` / \`divideQuantities\` | Combines non-affine quantities and adds/subtracts integer dimension powers. | S42 |
| UNIT.POWER.INTEGER | \`powerUnit\` | Raises a non-affine unit's scale and integer SI dimension powers to an explicit integer exponent. | S42 |

### Calculus and numerical integration

| Formula ID | Public API | Definition / convention | Sources |
|---|---|---|---|
| CALCULUS.DERIVATIVE.CENTRAL_5 | \`differentiate\` | Five-point central finite-difference estimate of the first derivative using an explicit positive step. | S43 |
| CALCULUS.DERIVATIVE_SECOND.CENTRAL_5 | \`differentiateSecond\` | Five-point central finite-difference estimate of the second derivative using an explicit positive step. | S43 |
| CALCULUS.INTEGRAL.TRAPEZOIDAL | \`integrateTrapezoidalFunction\` | Composite trapezoid rule over explicit bounds and interval count. | S43 |
| CALCULUS.INTEGRAL.SIMPSON_1_3 | \`integrateSimpson\` | Composite Simpson 1/3 rule; interval count must be even. | S43 |
| CALCULUS.INTEGRAL.TRAPEZOIDAL_SAMPLES | \`integrateTrapezoidalSamples\` | Composite trapezoid rule over equal-length samples with strictly increasing x coordinates. | S43 |

### Interpolation and curves

| Formula ID | Public API | Definition / convention | Sources |
|---|---|---|---|
| INTERPOLATION.LINEAR | \`linearInterpolate\` | Linear interpolation between strictly increasing knots; extrapolation is explicit. | S43 |
| INTERPOLATION.LOG_LINEAR | \`logLinearInterpolate\` | Linear interpolation in logarithmic y-space; all y knots must be positive. | S43 |
| CURVE.SCALAR.GENERIC | \`Curve.create\`, \`Curve.valueAt\` | Immutable 1-D scalar curve using selected interpolation and explicit extrapolation. | S43 |

### Bounded scalar optimization

| Formula ID | Public API | Definition / convention | Sources |
|---|---|---|---|
| OPTIMIZATION.GOLDEN_SECTION.MIN | \`minimizeBounded\` | Bounded golden-section minimization of a caller-supplied unimodal scalar objective. | S45 |
| OPTIMIZATION.GOLDEN_SECTION.MAX | \`maximizeBounded\` | Bounded golden-section maximization using reversed objective ordering. | S45 |

### Descriptive statistics

| Formula ID | Public API | Definition / convention | Sources |
|---|---|---|---|
| STATS.SUM | \`sum\` | Decimal sum of a non-empty observation set. | S44 |
| STATS.MIN / STATS.MAX / STATS.RANGE | \`minimum\` / \`maximum\` / \`range\` | Extrema and maximum minus minimum. | S44 |
| STATS.MEAN.GEOMETRIC | \`geometricMean\` | Exponential of mean natural logarithms; strictly positive observations required. | S44 |
| STATS.MEAN.HARMONIC | \`harmonicMean\` | Count divided by reciprocal sum; strictly positive observations required. | S44 |
| STATS.MEAN_ABSOLUTE_DEVIATION | \`meanAbsoluteDeviation\` | Mean absolute distance from arithmetic mean; population denominator. | S44 |
| STATS.SKEWNESS.POPULATION | \`populationSkewness\` | Third central moment divided by population standard deviation cubed. | S44 |
| STATS.SKEWNESS.SAMPLE_ADJUSTED | \`sampleSkewness\` | Adjusted Fisher–Pearson sample skewness with finite-sample factor. | S44 |
| STATS.KURTOSIS.EXCESS_POPULATION | \`populationExcessKurtosis\` | Fourth central moment divided by population variance squared, less three. | S44 |
| STATS.KURTOSIS.EXCESS_SAMPLE | \`sampleExcessKurtosis\` | Unbiased Fisher excess-kurtosis estimator for at least four observations. | S44 |
| STATS.Z_SCORE | \`zScore\` | Observation minus explicit center divided by strictly positive standard deviation. | S44 |

### Probability distributions

| Formula ID | Public API | Definition / convention | Sources |
|---|---|---|---|
| PROB.BERNOULLI.PMF | \`bernoulliProbability\` | Probability mass for outcome zero or one with explicit success probability. | S44 |
| PROB.LOGNORMAL.PDF | \`lognormalProbabilityDensity\` | Lognormal density for positive observation and explicit log-space parameters. | S44 |
| PROB.UNIFORM.PDF / PROB.UNIFORM.CDF | \`uniformProbabilityDensity\` / \`uniformCumulativeProbability\` | Continuous uniform density/CDF over explicit finite bounds. | S44 |
| PROB.EXPONENTIAL.PDF / PROB.EXPONENTIAL.CDF | \`exponentialProbabilityDensity\` / \`exponentialCumulativeProbability\` | Exponential density/CDF for positive rate and non-negative support. | S44 |
| PROB.BINOMIAL.CDF | \`binomialCumulativeProbability\` | Sum of binomial masses from zero through an integer cutoff. | S44 |
| PROB.POISSON.CDF | \`poissonCumulativeProbability\` | Sum of Poisson masses from zero through an integer cutoff. | S44 |
| PROB.NORMAL.QUANTILE | \`normalQuantile\` | Bounded inverse of the existing approximate normal CDF; inherits its error and supported range. | S24, S43 |

### Vector and matrix foundations

| Formula ID | Public API | Definition / convention | Sources |
|---|---|---|---|
| LA.VECTOR.ADD / LA.VECTOR.SUBTRACT | \`addVectors\` / \`subtractVectors\` | Element-wise arithmetic for equal-length non-empty vectors. | S43 |
| LA.VECTOR.SCALE | \`scaleVector\` | Multiplies vector elements by an explicit Decimal scalar. | S43 |
| LA.VECTOR.DOT | \`dotProduct\` | Sum of pairwise products for equal-length vectors. | S43 |
| LA.VECTOR.NORM | \`vectorNorm\` | L1, L2 or infinity norm of a non-empty vector. | S43 |
| LA.MATRIX.ADD / LA.MATRIX.SUBTRACT / LA.MATRIX.SCALE | \`addMatrices\` / \`subtractMatrices\` / \`scaleMatrix\` | Element-wise operations for dimension-compatible matrices. | S43 |
| LA.MATRIX.TRACE | \`trace\` | Sum of diagonal entries of a square matrix. | S43 |
| LA.MATRIX.RANK | \`matrixRank\` | Partial-pivot elimination with explicit scale-relative tolerance. | S43 |
| LA.MATRIX.CHOLESKY | \`choleskyDecomposition\` | Lower-triangular Cholesky factorization for symmetric positive-definite matrices. | S43 |

### Phase 9 convention and validation notes

- QuantiFi supports seven SI base dimensions: length, mass, time, electric current, thermodynamic temperature, amount of substance and luminous intensity. The starter catalogue has selected SI/derived units only, not every SI and non-SI unit.
- Unit scales and affine offsets are explicit. Celsius/Fahrenheit conversions use kelvin as the base; affine temperature points cannot be added or composed multiplicatively, while subtracting compatible affine points returns a non-affine interval unit. Currency is not a physical dimension and remains MajikMoney-only.
- Equal dimension vectors are necessary for addition/subtraction but do not imply identical physical meaning (for example, energy and torque). Semantic quantity kinds are not inferred.
- Finite differences and quadrature are numerical approximations. Step size, bounds and interval count are caller-supplied; Simpson 1/3 requires an even interval count. No adaptive error estimator is provided.
- Linear/log-linear interpolation requires at least two strictly increasing knots. Extrapolation is explicitly selected. Log-linear interpolation requires positive y-values. Generic Curve does not calibrate, smooth, bootstrap or fetch data.
- Golden-section optimization assumes a unimodal objective over the supplied interval. It returns a final bracket, iterations and convergence flag; global optimality is not certified.
- Geometric/harmonic means require strictly positive observations. Population/sample skewness and excess kurtosis have explicitly named estimators and reject zero variance. Sample skewness requires at least three observations; sample excess kurtosis at least four. MAD is measured around arithmetic mean with denominator N.
- Probability methods enforce support and parameter constraints. Binomial/Poisson cumulative loops are bounded. Normal quantile inherits the shared approximate CDF and is bounded away from probabilities 0 and 1.
- Matrix rank uses a relative tolerance. Cholesky requires symmetric positive-definite input and rejects semidefinite matrices. Vector/matrix operations use Decimal and do not mutate inputs.
- Phase 9 does not imply symbolic algebra, complex arithmetic, automatic differentiation, tensor calculus, adaptive quadrature, splines, ODE/PDE solvers, parameter estimation, robust inference, sparse solvers, SVD/eigenvalue public APIs, condition numbers, multivariate global optimization or a complete units registry. These remain candidates for later formula-research phases.



## Phase 10 general mathematical formula catalogue

Phase 10 adds universal formula families that are reusable across professional and industry engines. Decimal-valued results use the isolated QuantiFi Decimal context. Exact counting and integer number theory use bigint. Source identifiers resolve in `docs/research/SOURCE_REGISTER.md`.

### Real arithmetic and elementary functions

| Formula ID | Public API | Definition / convention | Sources |
|---|---|---|---|
| ARITH.ABSOLUTE | `absoluteValue` | Real absolute value, `\|x\|`. | S49, S51 |
| ARITH.POWER.REAL | `power` | Real `x^y`; negative bases require integer exponents; zero to zero/negative powers is rejected. | S46, S51 |
| ARITH.ROOT.SQUARE / ARITH.ROOT.NTH | `squareRoot` / `nthRoot` | Principal non-negative square root; real integer-degree root, with negative radicands allowed only for odd degrees. | S46, S51 |
| ARITH.EXPONENTIAL | `exponential` | Natural exponential `e^x`. | S46, S51 |
| ARITH.LOG.NATURAL / ARITH.LOG.COMMON / ARITH.LOG.BASE | `naturalLogarithm` / `commonLogarithm` / `logarithm` | Natural, base-10 and arbitrary-base real logarithms; argument positive, base positive and not one. | S46, S51 |
| ARITH.ROUNDING | `floorValue`, `ceilingValue`, `truncateValue`, `roundToDecimalPlaces` | Floor, ceiling, truncation toward zero, and half-even rounding to an explicit non-negative decimal-place count. | S51 |

### Algebra and polynomials

| Formula ID | Public API | Definition / convention | Sources |
|---|---|---|---|
| ALG.LINEAR.SOLVE | `solveLinearEquation` | Classifies and solves `ax+b=0` over reals, including no-solution and all-real cases. | S49 |
| ALG.QUADRATIC.SOLVE.REAL | `solveQuadraticEquation` | Real roots of `ax²+bx+c=0`; stable q-form when possible; complex roots are not represented. | S49 |
| ALG.POLYNOMIAL.EVALUATE | `evaluatePolynomial` | Horner evaluation; coefficients are supplied in descending degree order. | S49 |
| ALG.POLYNOMIAL.ADD / SUBTRACT / MULTIPLY | `addPolynomials` / `subtractPolynomials` / `multiplyPolynomials` | Polynomial arithmetic over Decimal coefficients in descending-degree order; leading zero coefficients are normalized. | S49 |

### Combinatorics

| Formula ID | Public API | Definition / convention | Sources |
|---|---|---|---|
| COMB.FACTORIAL | `factorial` | Exact `n!` as bigint for a bounded non-negative safe integer n. | S47 |
| COMB.PERMUTATION | `permutations` | Ordered selection without replacement `nPr = n!/(n-r)!`; returns zero when r exceeds n. | S47 |
| COMB.PERMUTATION.REPETITION | `permutationsWithRepetition` | Ordered selection with replacement `n^r`; adopts `0^0 = 1` for the empty selection. | S47 |
| COMB.COMBINATION | `combinations` | Unordered selection without replacement `nCr = n!/[r!(n-r)!]`; returns zero when r exceeds n. | S47 |
| COMB.COMBINATION.REPETITION | `combinationsWithRepetition` | Unordered selection with replacement `C(n+r-1,r)`; zero available kinds and positive r returns zero. | S47 |

### Number theory and discrete sequences

| Formula ID | Public API | Definition / convention | Sources |
|---|---|---|---|
| NT.REMAINDER.TRUNCATING | `remainder` | Signed remainder using quotient truncated toward zero. | S48 |
| NT.MODULO.EUCLIDEAN | `euclideanModulo` | Non-negative residue in `[0,m)` for strictly positive Decimal modulus m. | S48 |
| NT.GCD / NT.LCM | `greatestCommonDivisor` / `leastCommonMultiple` | Exact non-negative bigint greatest common divisor and least common multiple; GCD(0,0)=0 and LCM with zero is zero. | S48 |
| NT.DIVISIBILITY | `isDivisibleBy` | Exact bigint divisibility; divisor zero is rejected. | S48 |
| NT.MODULAR.POWER / NT.CONGRUENCE | `modularExponentiation` / `isCongruent` | Repeated-squaring modular exponentiation and congruence for positive bigint moduli. | S48 |
| NT.SEQUENCE.ARITHMETIC / GEOMETRIC | `arithmeticSequence` / `geometricSequence` | Generate a caller-bounded number of Decimal sequence terms from the first value and common difference/ratio. | S49, S50 |

### Euclidean geometry

| Formula ID | Public API | Definition / convention | Sources |
|---|---|---|---|
| GEOM.CIRCLE.AREA / CIRCUMFERENCE | `circleArea` / `circleCircumference` | `πr²` and `2πr`. | S50 |
| GEOM.RECTANGLE.AREA / PERIMETER | `rectangleArea` / `rectanglePerimeter` | `wh` and `2(w+h)`. | S50 |
| GEOM.TRIANGLE.AREA / HERON / PERIMETER | `triangleArea` / `triangleAreaFromSides` / `trianglePerimeter` | Base-height area, Heron's formula, and perimeter; side-based triangle methods enforce strict triangle inequalities. | S50 |
| GEOM.CUBOID.VOLUME / SURFACE | `cuboidVolume` / `cuboidSurfaceArea` | `lwh` and `2(lw+lh+wh)`. | S50 |
| GEOM.SPHERE.VOLUME / SURFACE | `sphereVolume` / `sphereSurfaceArea` | `4πr³/3` and `4πr²`. | S50 |
| GEOM.CYLINDER.VOLUME / SURFACE | `cylinderVolume` / `cylinderSurfaceArea` | `πr²h` and total area `2πr(h+r)`. | S50 |
| GEOM.COORDINATE.DISTANCE / MIDPOINT / SLOPE | `distance2D` / `midpoint2D` / `slope2D` | Cartesian 2D distance, midpoint and slope; vertical or coincident x-coordinates return null slope. | S49 |

All geometry inputs are lengths in a consistent caller-supplied unit. Area and volume results carry the corresponding squared/cubed unit by convention; these scalar functions do not attach or convert units themselves. Use the Phase 9 Units API when typed physical quantities and dimensional arithmetic are required.

### Trigonometry

| Formula ID | Public API | Definition / convention | Sources |
|---|---|---|---|
| TRIG.ANGLE.DEGREES_TO_RADIANS / RADIANS_TO_DEGREES | `degreesToRadians` / `radiansToDegrees` | Explicit angle-unit conversion. | S46 |
| TRIG.SIN / COS / TAN | `sine` / `cosine` / `tangent` | Real circular functions; inputs are radians. Tangent near odd multiples of π/2 is numerically ill-conditioned. | S46, S51 |
| TRIG.ASIN / ACOS / ATAN / ATAN2 | `arcsine` / `arccosine` / `arctangent` / `arctangent2` | Real inverse functions; arcsine/arccosine inputs are in [-1,1]; atan2 is quadrant-aware and undefined at the zero vector. | S46, S51 |
| TRIG.LAW_OF_COSINES.SIDE / ANGLE | `lawOfCosinesSide` / `lawOfCosinesAngle` | Side/angle forms of the law of cosines with angles in radians and strict triangle validation for inverse side-to-angle evaluation. | S50 |
| TRIG.TRIANGLE.AREA.INCLUDED_ANGLE | `triangleAreaFromIncludedAngle` | `ab sin(C)/2` for two sides and included angle C in radians. | S50 |

### General rates and compounding continuity

| Formula ID | Public API | Definition / convention | Sources |
|---|---|---|---|
| RATE.UNIT | `unitRate` | Numerator divided by a strictly positive denominator, yielding a value per denominator unit. | S49 |
| RATE.AVERAGE_CHANGE | `averageRateOfChange` | `(finalValue − initialValue) / elapsed` over a strictly positive interval; signed decreases remain negative. | S43, S49 |

The existing `/rates` API also implements nominal-to-effective annual, effective-to-nominal annual, effective annual-to-periodic, periodic-to-effective annual, continuous-to-effective annual, effective-annual-to-continuous, and periodic-to-nominal conversions. Phase 10 extends the same namespace with generic rates while preserving those financial conversion APIs. BasicFinance percentage-change and CAGR methods retain their finance-facing semantics.

### Phase 10 convention and scope notes

- Decimal real arithmetic uses QuantiFi's isolated 100-significant-digit, half-even context. Numerical transcendental results are finite-precision approximations from decimal.js; they are not symbolic expressions.
- Negative scalar bases may only use integer real exponents. Even roots of negative inputs, non-positive logarithm arguments, invalid logarithm bases, `0^0`, and zero raised to negative exponents are rejected.
- Linear and quadratic solvers return real roots only. No complex-number representation is introduced. Polynomial arrays are ordered highest degree first and return canonical leading-zero normalization.
- Factorial, permutation and combination outputs are exact bigint values. Combinatorial iteration is bounded; callers requiring larger enumerations should use a separately bounded strategy rather than expect unbounded synchronous work.
- Signed remainder and Euclidean modulo are intentionally different. `remainder(-13,5)=-3`, whereas `euclideanModulo(-13,5)=2`. Euclidean modulus must be positive.
- GCD, LCM, divisibility, modular exponentiation and congruence use bigint to preserve exact integer semantics. Modular exponentiation requires a non-negative exponent and positive modulus.
- Sequence generators return frozen arrays of Decimal terms and impose a maximum length.
- Geometry scalar functions do not attach physical units. All lengths must use a consistent unit; area and volume dimensions are implied. Use `Units` for typed dimension-aware quantities.
- Trigonometric inputs and inverse-trigonometric outputs are radians. Decimal.js supplies finite-precision real functions; no complex trigonometry or arbitrary tolerance around tangent poles is promised.
- Graph/network algorithms, tensor/vector calculus, symbolic mathematics, complex arithmetic, numerical differential equations, and exhaustive formula registries are deferred until a consuming SDK demonstrates a clear shared contract.


## Phase 11 professional and industry formula-domain completion

The methods below close selected, reusable gaps from the professional coverage matrix. They extend existing domains; no new formula-domain façades or package subpaths are introduced.

| Formula ID | Domain | Public API | Formula / convention | Sources | Status |
|---|---|---|---|---|---|
| ACC.INVENTORY.LOWER_OF_COST_AND_NRV | Accounting | `lowerOfCostAndNetRealizableValue` | Carrying amount = min(cost, net realisable value); write-down = cost − carrying amount. | S52 | Implemented |
| ACC.IMPAIRMENT.IAS36.RECOVERABLE_AMOUNT | Accounting | `impairmentAssessment` | Recoverable amount = max(fair value less costs of disposal, value in use); loss = max(carrying amount − recoverable amount, 0). | S53 | Implemented |
| ACC.IMPAIRMENT.IAS36.REVERSAL_CAP | Accounting | `impairmentReversal` | Reversal is capped at the carrying amount absent prior impairment; goodwill reversal is prohibited. | S53 | Implemented |
| ACC.DEFERRED_TAX.IAS12.TEMPORARY_DIFFERENCE | Accounting | `deferredTaxBalances` | Separately measure caller-recognized deductible and taxable temporary differences at an explicit applicable rate; do not offset. | S54 | Implemented |
| CA.INVENTORY.FIFO.ISSUE | CostAccounting | `fifoInventoryCosting` | Issue cost from chronological oldest-first cost layers; return remaining quantity/value by layer. | S52 | Implemented |
| CA.INVENTORY.WEIGHTED_AVERAGE.ISSUE | CostAccounting | `weightedAverageInventoryCosting` | Periodic weighted average = (opening inventory value + purchase cost) / (opening quantity + purchase quantity); allocate issue and closing cost. | S52 | Implemented |
| BF.WORKING_CAPITAL.CASH_CONVERSION_CYCLE | BusinessFinance | `cashConversionCycle` | DSO + DIO − DPO, using matched average balance, credit-flow and caller-selected day-count bases. | S06, S12 | Implemented |
| BF.WORKING_CAPITAL.FORECAST | BusinessFinance | `workingCapitalForecast` | Derive receivables, inventory and payables from explicit turnover days and forecast period flows. | S06, S12 | Implemented |
| INV.DUPONT.ROE.THREE_FACTOR | Investment | `duPontAnalysis` | ROE = net profit margin × total asset turnover × equity multiplier. | S15 | Implemented |
| EQ.MULTIPLE.PRICE_TO_BOOK | EquityMarkets | `priceToBook` | Market capitalization / common book value of equity. | S15 | Implemented |
| EQ.MULTIPLE.PRICE_TO_SALES | EquityMarkets | `priceToSales` | Market capitalization / revenue for a caller-selected period. | S15 | Implemented |
| VAL.MULTIPLE.EV_TO_EBITDA | Valuation | `enterpriseValueToEbitda` | Enterprise value / EBITDA. | S15 | Implemented |
| VAL.MULTIPLE.EV_TO_REVENUE | Valuation | `enterpriseValueToRevenue` | Enterprise value / revenue. | S15 | Implemented |
| PORT.ATTRIBUTION.BRINSON_FACHLER | PortfolioManagement | `brinsonFachlerAttribution` | Single-period arithmetic allocation, selection and interaction decomposition across aligned sectors. | S55 | Implemented |
| QUANT.TIME_SERIES.ROLLING_STATISTICS | QuantitativeAnalysis | `rollingStatistics` | Rolling mean, sample/population variance and standard deviation over an explicit observation window. | S44 | Implemented |
| QUANT.TIME_SERIES.AUTOCORRELATION | QuantitativeAnalysis | `autocorrelation` | Lag-k sample autocorrelation using full-series mean and denominator for equally spaced observations. | S56 | Implemented |
| RISK.VOLATILITY.EWMA | RiskManagement | `ewmaVolatility` | Zero-mean EWMA variance update with caller-supplied initial variance and decay factor. | S57 | Implemented |
| RISK.VAR.KUPIEC.UNCONDITIONAL_COVERAGE | RiskManagement | `valueAtRiskBacktest` | Strict VaR exceedances and Kupiec unconditional-coverage LR test; p-value approximation disclosed. | S58 | Implemented |

### Phase 11 convention and scope notes

- **Accounting standards:** the methods implement selected arithmetic from IAS 2, IAS 12 and IAS 36; callers supply policy choices and recognition/measurement inputs. There is no claim of IFRS, PFRS or US GAAP compliance.
- **Inventory:** FIFO layer order is caller-supplied. Weighted average is periodic, not a perpetual moving-average ledger. Cost inclusion, inventory grouping and method selection are not inferred.
- **Impairment:** recoverable-amount cash flows, CGU identification, discount rates and detailed impairment policy are caller-owned. Goodwill reversals return zero; other-asset reversals cannot exceed the caller's no-prior-impairment cap.
- **Deferred tax:** the deductible temporary difference is assumed to have already passed recognition assessment. Applicable rate and offsetting are not inferred.
- **Working capital:** credit sales/purchases, COGS, average-balance definitions and days-in-period are explicit. Forecast output is not a complete three-statement or cash-budget engine.
- **Investment and valuation:** statement definitions, average-balance period, market/enterprise-value bridge, share basis, consolidation basis and valuation date are caller-selected.
- **Attribution:** Brinson-Fachler is single-period and long-only. Multi-period linking, long/short, currency, interaction conventions outside this specified variant and benchmark design are deferred.
- **Time series and volatility:** observations are ordered and equally spaced; no missing-data treatment, frequency inference, calibration or forecasting model is supplied.
- **VaR validation:** Kupiec unconditional coverage is not an independence or conditional-coverage test. The chi-square(1) upper-tail probability is approximate because it uses the shared normal-CDF approximation.

The source and test files for these formula families are present. Focused tests, full typecheck, package build and packed-package verification must still be executed before merge; none of these formulas should be represented as validated until independent reference and invariant checks are reviewed.

## Machine-readable catalogue

The package exports an immutable machine-readable catalogue at `@thezelijah/quanti-fi/catalog` and on `QuantiFi.Catalog`. It is generated at build time from this document and the actual TypeScript declarations/JSDoc. It does not reimplement formulas and the runtime does not parse Markdown.

Each descriptor carries a stable formula ID, owning domain, human description/convention, research source IDs, implementation and validation states, public API operations, and compiler-derived parameter/return type metadata. Grouped IDs and multi-operation formula families are explicitly represented. Decimal, MajikMoney, BigInt, dates, and nested structures have loss-preserving wire descriptions. Opaque class instances, callbacks, and unresolved types are marked as requiring an adapter or unsupported.

Run `npm run catalog:generate` after editing this catalogue or public API declarations. Run `npm run catalog:check` to verify that the generated output is current. See [Formula Catalogue API Architecture](architecture/FORMULA_CATALOG_API.md) and the [API Reference](../API_REFERENCE.md).

## Machine-readable catalogue

The package exports an immutable machine-readable catalogue at `@thezelijah/quanti-fi/catalog` and on `QuantiFi.Catalog`. It is generated at build time from this document and the actual TypeScript declarations/JSDoc. It does not reimplement formulas and the runtime does not parse Markdown.

Each descriptor carries a stable formula ID, owning domain, human description/convention, source-register identifiers, implementation and validation states, public API operations, and compiler-derived parameter/return type metadata. Grouped IDs and multi-operation formula families are represented explicitly. Decimal, MajikMoney, BigInt, dates, and nested structures receive loss-preserving wire descriptions. Opaque class instances, callbacks, and unresolved types are marked as requiring an adapter or unsupported.

Run `npm run catalog:generate` after editing this catalogue or public API declarations. Run `npm run catalog:check` to verify generated output is current. See [Formula Catalogue API Architecture](architecture/FORMULA_CATALOG_API.md) and the [API Reference](../API_REFERENCE.md).
