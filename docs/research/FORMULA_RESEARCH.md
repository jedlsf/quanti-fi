# QuantiFi Mathematical and Financial Formula Research

**Research date:** 2026-12-28  
**Package:** @thezelijah/quanti-fi  
**Status:** Research and convention baseline. Implemented formula coverage and validation status are tracked in docs/FORMULA_CATALOG.md; Phase 2–6 implementations remain subject to focused tests, full package validation, and packed-package verification.

This guide records formula families QuantiFi should rely on, their mathematical forms, convention choices, and source references. Source IDs resolve in [SOURCE_REGISTER.md](./SOURCE_REGISTER.md).

The objective is a defensible formula specification, not a claim that every business or market metric has one universal definition. Mathematical identities, financial market conventions, legal disclosures, accounting standards, and management metrics are separated deliberately.

## Research method and implementation policy

### Evidence hierarchy

1. **Tier 1 — Applicable law, regulator, accounting standard, or contractual market standard:** controlling for its stated jurisdiction, reporting framework, instrument, and effective date.
2. **Tier 2 — Professional standards and original academic research:** authoritative for the methodology or foundational model in its defined scope.
3. **Tier 3 — Recognized institutional and educational references:** derivations and established analytical practice.
4. **Tier 4 — Practitioner/vendor methodology:** usable for a named definition where the industry has no binding universal metric.

An authority is not universal merely because it is authoritative in one context. CFPB Regulation Z Appendix J is a US closed-end APR method; it is not a global APR law. ChartMogul provides a practical SaaS KPI methodology; it is not an accounting standards setter.

### Every implemented formula must document

- Stable formula ID and source ID(s).
- Equation and variable definitions.
- Input and output units and accepted scale.
- Timing, compounding, date/day-count and settlement conventions.
- Currency and FX rules.
- Mathematical assumptions and valid input domain.
- Precision, tolerances, and rounding boundary.
- Whether the output is a mathematical result, accounting calculation, or jurisdiction-specific regulatory result.
- Normal, boundary, and independent reference tests.

Rates are decimal fractions: 0.05 means 5%. Currency values remain MajikMoney. Intermediate precision and output rounding follow the approved architecture design.

### Formula identifier convention

Use stable identifiers in the form DOMAIN.METHOD.VARIANT. The domain token is fixed; METHOD names the calculation; VARIANT distinguishes materially different conventions or methodology profiles.

| Domain | Token | Examples |
|---|---|---|
| Basic finance | BF | BF.CAGR, BF.EAR, BF.INFLATION_ADJUSTMENT |
| Time value of money | TVM | TVM.NPV.PERIODIC, TVM.XNPV.DATED, TVM.IRR.PERIODIC |
| Loans and credit | LC | LC.APR.US.REGZ.CLOSED_END, LC.EIR.PH.BSP.BANK |
| Accounting | ACC | ACC.DEPRECIATION.STRAIGHT_LINE, ACC.EPS.BASIC.IAS33 |
| Business finance | BIZ | BIZ.GROSS_MARGIN, BIZ.BREAK_EVEN.UNITS |
| Pricing | PRC | PRC.COST_PLUS, PRC.ELASTICITY.MIDPOINT |
| Cost accounting | COST | COST.ABC.ACTIVITY_RATE, COST.COGS.PERIOD |
| Startup finance | START | START.RUNWAY.CONSTANT_BURN, START.RUNWAY.FORECAST |
| SaaS economics | SAAS | SAAS.MRR.NORMALIZED, SAAS.LTV.COHORT_DISCOUNTED |
| Corporate finance | CORP | CORP.CAPM, CORP.WACC |
| Valuation | VAL | VAL.DCF.FCFF, VAL.DCF.FCFE, VAL.TERMINAL.GORDON |
| Investment | INV | INV.HPR, INV.TWR, INV.MWR |
| Equity markets | EQ | EQ.EPS.BASIC, EQ.BETA.HISTORICAL |
| Fixed income | FI | FI.BOND.YTM, FI.DURATION.MODIFIED |
| Derivatives | DER | DER.BSM.EUROPEAN_CALL, DER.OPTION.CRR_TREE |
| Portfolio management | PORT | PORT.RETURN.EXPECTED, PORT.VARIANCE |
| Quantitative analysis | QUANT | QUANT.REGRESSION.OLS, QUANT.MONTE_CARLO |
| Risk management | RISK | RISK.VAR.HISTORICAL, RISK.ES.QUANTILE_INTEGRAL |

Do not encode package versions in formula IDs. Record the source/standard version and jurisdiction separately in formula metadata. A change to a convention or definition that changes the result requires a distinct variant ID.

## 1. Basic financial mathematics

### Percentage of a base

\[
PercentageAmount=xp
\]

Here \(p\) is a decimal fraction. To express a ratio as a percentage number, multiply by 100.

### Percentage change

\[
PercentageChange=\frac{x_1-x_0}{x_0}
\]

Undefined when \(x_0=0\). Do not silently replace the denominator with an absolute or average base; those are different measures.

### Simple and compound growth

\[
FV=PV(1+rn)
\qquad
FV=PV(1+r)^n
\]

The first expression is simple interest; the second is compound growth at a fixed periodic rate.

For nominal annual rate \(j\), compounded \(m\) times per year over \(t\) years:

\[
FV=PV\left(1+\frac{j}{m}\right)^{mt}
\]

### Effective annual rate

\[
EAR=\left(1+\frac{j}{m}\right)^m-1
\]

For continuous compounding, \(EAR=e^j-1\).

### Inflation adjustment and exact real return

\[
V_{real}=V_{nominal}\frac{I_{base}}{I_{current}}
\]

\[
1+r_{real}=\frac{1+r_{nominal}}{1+\pi}
\qquad
r_{real}=\frac{1+r_{nominal}}{1+\pi}-1
\]

The approximation \(r_{real}\approx r_{nominal}-\pi\) is not exact.

### CAGR

\[
CAGR=\left(\frac{V_{end}}{V_{start}}\right)^{1/n}-1
\]

Conventional CAGR requires positive beginning and ending values and a positive elapsed period. Zero or negative values need a different growth representation.

**Sources:** OpenStax Principles of Finance for TVM and rate derivations [S01]; Damodaran NYU valuation materials for consistent return/discount-rate interpretation [S15].

**QuantiFi requirements:** expose period and annual rate variants; never infer compounding frequency; document zero-denominator behavior; use exact Fisher real-return adjustment.

## 2. Time value of money

Let \(CF_t\) be a signed cash flow at period \(t\), and \(r\) an effective rate per period.

### Present and future value

\[
PV=\frac{FV}{(1+r)^n}
\qquad
FV=PV(1+r)^n
\]

### Net present value

\[
NPV=CF_0+\sum_{t=1}^{n}\frac{CF_t}{(1+r)^t}
\]

Positive cash flows are receipts; negative cash flows are outflows. Keep period zero explicit.

### Internal rate of return

\[
0=CF_0+\sum_{t=1}^{n}\frac{CF_t}{(1+IRR)^t}
\]

IRR is a root of the NPV equation. A series may have multiple IRRs or no real IRR. A solver must return convergence and ambiguity diagnostics, not silently select an arbitrary root.

### Dated cash flows: XNPV/XIRR family

\[
XNPV(r)=\sum_i \frac{CF_i}{(1+r)^{\tau_i}}
\]

\(\tau_i\) is the year fraction from an explicit valuation date using a selected date/year-fraction convention. Spreadsheet implementations may prescribe their own date basis; do not silently assume one universal day count.

### Annuities and perpetuities

Ordinary annuity:

\[
PV_{annuity}=PMT\frac{1-(1+r)^{-n}}{r}
\]

Annuity due:

\[
PV_{due}=PV_{annuity}(1+r)
\]

Perpetuity and growing perpetuity:

\[
PV_{perpetuity}=\frac{C}{r}
\qquad
PV_{growing}=\frac{C_1}{r-g},\quad r>g
\]

### Modified IRR

\[
MIRR=
\left(
\frac{FV_{\text{positive cash flows at reinvestment rate}}}
{\left|PV_{\text{negative cash flows at finance rate}}\right|}
\right)^{1/n}-1
\]

Finance rate, reinvestment rate, and timing must be explicit.

**Sources:** OpenStax Principles of Finance TVM, annuity, cash-flow timing, NPV, and IRR materials [S01, S02].

**QuantiFi requirements:** periodic and dated methods are separate; period-zero flows are included in NPV; ordinary annuity vs. annuity due is explicit; solver status and multiple-root behavior are part of the public result.

## 3. Loans and credit

Let \(L\) be principal, \(i\) the effective rate per payment period, and \(n\) the number of equal payments.

### Level-payment amortizing loan

\[
PMT=L\frac{i}{1-(1+i)^{-n}}
\]

At \(i=0\):

\[
PMT=\frac{L}{n}
\]

Schedule row:

\[
Interest_t=OpeningBalance_t\,i
\]

\[
Principal_t=Payment_t-Interest_t
\]

\[
ClosingBalance_t=OpeningBalance_t-Principal_t
\]

A balloon is the remaining contractual balance at the balloon date after the actual schedule. Irregular dates require explicit accrual and schedule conventions.

### EAR is not APR

For an effective periodic rate \(i\) over \(m\) periods per year:

\[
EAR=(1+i)^m-1
\]

APR is a disclosure concept. It may include specified finance charges and use prescribed methods depending on jurisdiction and credit product.

**United States Regulation Z (closed-end credit):** Appendix J determines a unit-period rate from the transaction's advances and payments under the selected actuarial or US Rule method. The nominal APR is then expressed as:

\[
APR_{US}=i_{unit}\times UnitsPerYear
\]

This is not the EAR formula. The unit period, irregular payment treatment, and amount of finance charge follow Appendix J [S03].

**Philippine BSP bank EIR:** the effective rate is the rate that discounts estimated future loan cash flows to the net loan proceeds. A simplified dated cash-flow statement is:

\[
NetProceeds=\sum_{i=1}^{n}\frac{Payment_i}{(1+EIR)^{\tau_i}}
\]

where \(\tau_i\) is the applicable year fraction and the EIR is solved from the actual contractual cash flows and included finance charges. Exact calculation and disclosure must follow the applicable BSP rule and loan features [S29–S31].

### Simplified expected credit loss

\[
EL=PD\times LGD\times EAD
\]

PD = probability of default, LGD = loss given default, EAD = exposure at default. This is a simplified expected-loss approximation, not a complete IFRS 9 ECL calculation. IFRS 9 requires probability-weighted cash shortfalls, time value of money, and reasonable/supportable forward-looking information; discounting uses the effective interest rate or an allowed approximation [S08].

**Sources:** CFPB Regulation Z [S03]; Philippine RA 3765 [S29]; BSP Circular 730 / Manual of Regulations for Banks [S30]; IFRS 9 [S08].

**QuantiFi requirements:** separate EAR, periodic rate, nominal annual rate, US Reg Z APR, and Philippine EIR; name jurisdiction and method in regulated disclosure APIs; model IFRS 9-style ECL as a time-bucketed probability-weighted cash-shortfall calculation; never label PD×LGD×EAD alone as full IFRS 9 ECL.

## 4. Accounting mathematics

Accounting standards prescribe recognition, measurement, and presentation policies. Not every accounting concept has one universal mathematical formula.

### Depreciation

Straight-line:

\[
DepreciationPerPeriod=\frac{Cost-ResidualValue}{UsefulLife}
\]

Units of production:

\[
DepreciationPerPeriod=(Cost-ResidualValue)
\frac{Units_{period}}{EstimatedTotalUnits}
\]

Declining-balance methods apply a rate to carrying amount, with a floor at residual value. Double-declining commonly uses twice the straight-line rate, subject to the selected method and useful-life policy.

IAS 16 requires systematic allocation of depreciable amount over useful life reflecting the pattern of consumption of future economic benefits. It prohibits revenue-based depreciation methods [S04].

### Intangible amortization

Finite-life intangible assets are amortized over useful life using a pattern that reflects consumption of benefits; straight-line is used where that pattern cannot be determined reliably. Indefinite-life intangibles are not amortized and are subject to impairment testing [S05].

### Working capital

\[
NetWorkingCapital=CurrentAssets-CurrentLiabilities
\]

Operating working capital may exclude cash, cash equivalents, and interest-bearing debt. The selected definition must be named.

**Liquidity ratios:**

\[
CurrentRatio=\frac{CurrentAssets}{CurrentLiabilities}
\]

\[
QuickRatio=\frac{Cash+MarketableSecurities+Receivables}{CurrentLiabilities}
\]

A common alternate quick-ratio definition is \((CurrentAssets-Inventory-Prepayments)/CurrentLiabilities\). The component policy must be explicit.

**Statement identities and accruals:**

\[
Assets=Liabilities+Equity
\]

An expense accrual records an expense incurred but unpaid; a revenue accrual records revenue earned but not yet collected. Prepayments and deferred income are recognized over the periods in which the service or benefit is provided. The recognition rule depends on the applicable accounting standard and contract facts.

Under an indirect cash-flow presentation, a simplified operating cash flow reconciliation is:

\[
CFO=NetIncome+NonCashExpenses-\Delta OperatingAssets
+\Delta OperatingLiabilities-NonOperatingGains+NonOperatingLosses
\]

The actual IAS 7 classification and adjustments must follow the reporting framework [S09].

**Effective-interest amortized-cost roll-forward:** in a simplified period with no new originations, derecognition, impairment movement, or foreign-exchange change:

\[
ClosingAmortizedCost=OpeningAmortizedCost+EIRInterestIncome-CashReceived
\]

The EIR is the rate determined at initial recognition under the applicable IFRS 9 requirements; this simplified movement is not a substitute for the full standard [S08].

### Inventory and COGS

For a trading operation:

\[
COGS=OpeningInventory+NetPurchases-ClosingInventory
\]

Manufacturing inventory cost also includes conversion cost (direct labor and production overhead) and eligible other costs that bring inventory to present location and condition. IAS 2 governs costing formulas and measures inventory at the lower of cost and net realizable value; FIFO and weighted-average methods are permitted for interchangeable items [S06].

### Revenue recognition and cash flow

IFRS 15 uses a five-step model: identify the contract, identify performance obligations, determine transaction price, allocate price, and recognize revenue as obligations are satisfied [S07]. Revenue recognized is not equivalent to cash collected.

IAS 7 classifies statement cash flows as operating, investing, and financing; it provides direct and indirect presentation rules for operating cash flows [S09].

### Earnings per share

\[
BasicEPS=
\frac{ProfitAttributableToOrdinaryEquityHolders}
{WeightedAverageOrdinaryShares}
\]

IAS 33 governs numerator/denominator definitions and diluted EPS treatment [S11].

### Financial statement presentation

IFRS 18 replaces IAS 1 for annual reporting periods beginning on or after 1 January 2027 [S10]. As at 28 December 2026, this effective date is upcoming. Accounting implementation must consider applicable effective dates, transition, local endorsement, and the entity's reporting framework.

**Sources:** IAS 16, IAS 38, IAS 2, IFRS 15, IAS 7, IFRS 9, IFRS 18, IAS 33 [S04–S11].

**QuantiFi requirements:** distinguish generic arithmetic from standard-specific accounting workflows; expose framework and effective date when claiming a named-standard result; do not claim IFRS/GAAP compliance from arithmetic alone; revenue recognition and statement presentation must not be reduced to simple cash-based formulas.

## 5. Business finance

\[
GrossProfit=Revenue-COGS
\]

\[
GrossMargin=\frac{GrossProfit}{Revenue}
\]

\[
OperatingMargin=\frac{OperatingIncome}{Revenue}
\qquad
NetMargin=\frac{NetIncome}{Revenue}
\]

\[
UnitContribution=UnitSellingPrice-UnitVariableCost
\]

\[
ContributionMarginRatio=\frac{Revenue-VariableCosts}{Revenue}
\]

\[
BreakEvenUnits=\frac{FixedCosts}{UnitContribution}
\]

\[
BreakEvenSales=\frac{FixedCosts}{ContributionMarginRatio}
\]

For target operating income \(T\):

\[
TargetUnits=\frac{FixedCosts+T}{UnitContribution}
\]

Degree of operating leverage at a specified activity level:

\[
DOL=\frac{TotalContribution}{OperatingIncome}
\]

Revenue growth over a comparable period:

\[
RevenueGrowth=\frac{Revenue_t-Revenue_{t-1}}{Revenue_{t-1}}
\]

Break-even assumes a stated relevant range, fixed/variable cost behavior, and defined sales mix for multiple products. DOL is unstable or undefined when operating income is zero and can change sharply near break-even. OpenStax Managerial Accounting provides the standard contribution-margin and break-even treatment [S12].

**QuantiFi requirements:** gross profit, operating profit, EBITDA, contribution, and net income are distinct; require explicit definitions for Revenue and COGS; use a sales-mix-weighted composite contribution for multi-product break-even; no finite break-even quantity when contribution is zero or negative.

## 6. Pricing

### Cost-plus and target-margin price

\[
Price=UnitCost(1+MarkupRate)
\]

\[
Price=\frac{UnitCost}{1-TargetGrossMargin}
\]

Markup and gross margin differ:

\[
GrossMargin=\frac{Markup}{1+Markup}
\qquad
Markup=\frac{GrossMargin}{1-GrossMargin}
\]

These identities assume the same unit-cost basis and exclude separate taxes/fees.

### Sequential discounts

\[
NetPrice=ListPrice\prod_{k=1}^{n}(1-d_k)
\]

Sequential percentage discounts are applied multiplicatively, not added as if they share the original list-price base.

### Price elasticity

Point elasticity:

\[
E_d=\frac{dQ}{dP}\frac{P}{Q}
\]

Arc/midpoint elasticity:

\[
E_d=
\frac{(Q_2-Q_1)/((Q_1+Q_2)/2)}
{(P_2-P_1)/((P_1+P_2)/2)}
\]

Demand elasticity is normally negative; some reports show absolute magnitude. QuantiFi should preserve signed elasticity and provide a separately named magnitude. OpenStax explains the midpoint method and its symmetry [S13].

### Value-based pricing

There is no single universal equation. A value model may use customer willingness-to-pay, reference alternatives, quantified customer value, value capture, elasticity, segmentation, and strategic constraints. These are assumptions, not a canonical formula.

**Sources:** OpenStax Managerial Accounting [S12]; OpenStax Economics price elasticity [S13]; IMA management accounting methods [S14].

**QuantiFi requirements:** cost-plus and target-margin APIs remain distinct; markup vs. margin is explicit; elasticity sign vs. absolute magnitude is explicit; value-based pricing is an assumption-driven model.

## 7. Cost accounting

### Activity-based costing

\[
ActivityRate_k=\frac{CostPool_k}{TotalDriverQuantity_k}
\]

\[
AllocatedCost_{object,k}=ActivityRate_k\times DriverUsage_{object,k}
\]

\[
ABCIndirectCost_{object}=\sum_k AllocatedCost_{object,k}
\]

ABC traces resource costs through activities and cost drivers to cost objects. Result quality depends on meaningful cost pools and driver selection [S14].

### Cost-volume-profit

\[
TotalCost=FixedCost+VariableCostPerUnit\times Units
\]

\[
OperatingIncome=Sales-VariableCosts-FixedCosts
\]

A common predetermined overhead absorption rate is:

\[
OverheadAbsorptionRate=
\frac{BudgetedProductionOverhead}{BudgetedAllocationBase}
\]

Allocated overhead for a cost object is the absorption rate multiplied by the actual allocation-base usage. Distinguish applied overhead from actual overhead and report over/under-absorption as a variance.

IAS 2 governs inventory cost eligibility and measurement, including purchase/conversion costs and eligible overhead [S06]. ABC is a management-accounting method, not a replacement for a financial-reporting inventory standard.

**QuantiFi requirements:** distinguish product costs from period costs; classify fixed/variable behavior relative to a stated time horizon and relevant range; retain cost-pool and driver detail; allocated costs must reconcile to source pools; allocation is not the same as cash outflow or revenue recognition.

## 8. Startup finance

Startup metrics are operating heuristics, not generally accepted accounting standards.

### Gross and net burn

\[
GrossBurn_t=CashOperatingOutflows_t
\]

\[
NetBurn_t=CashOperatingOutflows_t-CashOperatingInflows_t
\]

State whether burn includes capex, debt service, tax, financing, and one-time cash flows.

### Simple runway approximation

\[
RunwayMonths=\frac{AvailableCash}{AverageMonthlyNetBurn}
\]

Valid as a simple approximation when net burn is positive and stable. If net burn is zero/negative, the simple ratio does not describe finite runway. If burn varies, construct dated cash projections and find the first period in which cash crosses an explicit minimum-reserve threshold.

### Funding requirement

\[
FundingNeed=\max(0,RequiredCashReserve-ProjectedCashBeforeNewFunding)
\]

For a multi-period forecast, determine the maximum cumulative cash deficit after accounting for timing and minimum reserves, not merely one average monthly burn rate.

The base cash roll-forward is:

\[
Cash_t=Cash_{t-1}+CashInflows_t-CashOutflows_t
\]

With minimum cash reserve \(R\), a simple horizon funding requirement before future financing is:

\[
FundingNeed=\max\left(0,R-\min_{t\in Horizon}Cash_t\right)
\]

This assumes funding is available at the correct time and does not include financing fees, covenants, or dilution unless explicitly modelled.

### Priced-round dilution

For a simple priced equity round without other securities or option-pool changes:

\[
PostMoney=PreMoney+NewInvestment
\]

\[
NewInvestorOwnership=\frac{NewInvestment}{PostMoney}
\]

\[
PricePerShare=\frac{PreMoneyValuation}{PreMoneyFullyDilutedShares}
\]

Actual cap tables must account for classes, options, warrants, convertibles, SAFEs, pool increases, and instrument terms. A YC post-money SAFE's ownership-cap arithmetic is specific to that instrument and its terms; discount/MFN instruments differ [S27, S28].

**Sources:** IAS 7 for accounting cash-flow statements [S09]; YC SAFE docs and Carta practitioner guidance for instrument/cap-table modelling [S27, S28].

**QuantiFi requirements:** provide simple constant-burn runway separately from time-varying cash runway; require cash-balance definition, forecast horizon, and reserve; dilution must model actual instrument types and capitalization.

## 9. SaaS economics

SaaS KPIs are non-GAAP operating metrics; there is no single binding global SaaS KPI standard. Definitions differ among vendors and operators [S25].

### MRR and ARR

A common normalization:

\[
MRR=\sum_{active\ recurring\ items}
\frac{RecurringContractAmount}{BillingIntervalInMonths}
\]

A common MRR movement bridge is:

\[
EndingMRR=StartingMRR+NewMRR+ExpansionMRR+ReactivationMRR
-ContractionMRR-ChurnedMRR
\]

\[
ARR_{run-rate}=12\times MRR
\qquad
ARPA=\frac{MRR}{ActiveAccounts}
\]

State treatment for discounts, taxes, credits, delinquency, usage, annual subscriptions, account count, and contract commitment. ARR may mean annualized run rate \(12\times MRR\) or annual recurring contract value; don't conflate them [S25].

### Logo/customer churn

\[
LogoChurnRate=\frac{CustomersLostFromOpeningCohort}{OpeningCustomers}
\]

The cohort and measurement window must be explicit.

### Gross and net revenue retention

\[
GRR=\frac{OpeningCohortMRR-Contraction-Churn}{OpeningCohortMRR}
\]

\[
NRR=\frac{OpeningCohortMRR+Expansion+Reactivation-Contraction-Churn}
{OpeningCohortMRR}
\]

Specify whether reactivation is included. New customers acquired during the period do not enter the opening-cohort numerator. Under a strict no-expansion definition GRR cannot exceed 100%; NRR can.

### CAC

\[
CAC=\frac{AcquisitionCostAllocatedToPeriod}{NewCustomersAcquiredInPeriod}
\]

Define channel attribution, payroll, commissions, campaign spend, period, and blended vs channel-specific CAC.

### Cohort and simplified LTV

A general discounted cohort model:

\[
LTV=\sum_{t=1}^{T}\frac{ExpectedContributionMargin_t}{(1+d)^t}
\]

Expected contribution accounts for survival/retention, expansion/contraction, gross margin, and the selected time basis.

Common steady-state approximation:

\[
LTV\approx\frac{ARPA\times GrossMargin}{PeriodicChurnRate}
\]

This assumes stable ARPA and margin, constant churn hazard, compatible time periods, and no explicit discounting. It is not equivalent to a full discounted cohort model.

### CAC payback

\[
CACPaybackPeriods=\frac{CAC}{PeriodicContributionMarginPerCustomer}
\]

Use gross profit/contribution per customer rather than revenue alone unless the metric is deliberately named differently.

**Sources:** ChartMogul provides a current named SaaS methodology for MRR, ARR, and churn/retention [S25]; IFRS 15 governs revenue recognition, not SaaS operational KPIs [S07].

**QuantiFi requirements:** expose named metric-definition profiles; distinguish annualized-run-rate ARR from annual recurring contract value; identify cohort dates; offer discounted cohort LTV separately from the simple churn-ratio approximation.

## 10. Corporate finance

### CAPM cost of equity

\[
k_e=r_f+\beta(E[R_m]-r_f)
\]

Risk-free rate and equity-risk premium must use consistent currency, nominal/real basis, and period basis. Sharpe's original work is foundational CAPM literature [S16]; CFA Institute provides current educational coverage [S32].

### Beta

\[
\beta_i=\frac{Cov(R_i,R_m)}{Var(R_m)}
\]

Estimate depends on return frequency, observation window, benchmark proxy, and estimation method.

### WACC

\[
WACC=w_E k_E+w_D k_D(1-T)+w_{PS}k_{PS}
\]

Weights are financing market-value proportions and sum to one. The debt term is after-tax where interest deductibility is assumed. Damodaran's NYU materials define WACC using component costs and market-value financing weights [S15].

### Levered/unlevered beta approximation

\[
\beta_L=\beta_U\left(1+(1-T)\frac{D}{E}\right)
\]

This Hamada-style relation relies on simplifying capital-structure and tax assumptions; it is not universal for all companies or financing structures.

**QuantiFi requirements:** distinguish enterprise vs equity weights and market vs book values; make tax assumptions explicit; state beta estimation method; use market borrowing cost rather than coupon rate where appropriate.

## 11. Valuation

### Free cash flow

\[
FCFF=EBIT(1-T)+D\&A-CapEx-\Delta NWC
\]

\[
FCFE=NetIncome+D\&A-CapEx-\Delta NWC+NetBorrowing
\]

### Firm DCF

\[
EV=\sum_{t=1}^{n}\frac{FCFF_t}{(1+WACC)^t}
+\frac{TV_n}{(1+WACC)^n}
\]

### Equity DCF

\[
EquityValue=\sum_{t=1}^{n}\frac{FCFE_t}{(1+k_e)^t}
+\frac{TV^{Equity}_n}{(1+k_e)^n}
\]

### Gordon-growth terminal value

\[
TV_n=\frac{FCF_{n+1}}{r-g},\qquad r>g
\]

### Dividend discount model

\[
P_0=\sum_{t=1}^{n}\frac{D_t}{(1+k_e)^t}
+\frac{P_n}{(1+k_e)^n}
\]

Damodaran explicitly distinguishes FCFE discounted at cost of equity from FCFF discounted at WACC; do not mix cash-flow and discount-rate definitions [S15].

### Comparable multiples

\[
ImpliedEV=SelectedEVMultiple\times TargetMetric
\]

\[
ImpliedEquityValue=EV+Cash+NonOperatingAssets-Debt-OtherSeniorClaims
\]

Peer set, normalized metric, period, growth, risk, accounting differences, and premiums/discounts are judgement-driven. QuantiFi computes from disclosed assumptions; it does not select peers or multiples automatically.

**QuantiFi requirements:** match FCFF/WACC and FCFE/cost-of-equity; expose terminal method and steady-state assumptions; model enterprise-to-equity bridge; sensitivity and scenario results are first-class outputs.

## 12. Investment mathematics

### Holding-period return

\[
HPR=\frac{EndingValue-BeginningValue+Distributions}{BeginningValue}
\]

### ROI, ROIC, ROE, and ROA

\[
ROI=\frac{NetInvestmentGain}{InvestmentCost}
\]

\[
ROIC=\frac{NOPAT}{AverageInvestedCapital}
\]

\[
ROE=\frac{NetIncome}{AverageEquity}
\qquad
ROA=\frac{NetIncome}{AverageAssets}
\]

For ROI, NetInvestmentGain means total value received plus distributions less initial capital cost; avoid subtracting InvestmentCost again if the supplied gain is already net profit. Each ratio needs a defined period, numerator, denominator, and capital averaging policy.

### Time-weighted return

\[
TWR=\prod_{k=1}^{m}(1+r_k)-1
\]

Sub-period returns are geometrically linked. GIPS provides detailed calculation and presentation requirements in its defined scope [S17].

### Money-weighted return

MWR is the IRR of investor-level dated cash flows plus ending value under an explicit sign convention and valuation date. It reflects the timing and size of external cash flows [S17].

### Risk-adjusted returns

\[
Sharpe=\frac{R_p-R_f}{\sigma_p}
\]

\[
Treynor=\frac{R_p-R_f}{\beta_p}
\]

\[
InformationRatio=\frac{\overline{R_p-R_b}}{TrackingError}
\]

\[
JensenAlpha=R_p-\left(R_f+\beta_p(R_m-R_f)\right)
\]

For Sortino, one widely used target-based downside deviation is:

\[
DD_{MAR}=\sqrt{\frac{1}{N}\sum_{t=1}^{N}
\min(0,R_t-MAR)^2}
\]

\[
Sortino=\frac{\overline{R_p}-MAR}{DD_{MAR}}
\]

Other downside-deviation denominator conventions exist. Annualization, return periodicity, benchmark, risk-free series, beta window, and minimum acceptable return (MAR) must be explicit. CFA Institute documents the distinctions and limitations of these ratios [S32–S35].

**QuantiFi requirements:** distinguish arithmetic and geometric returns; HPR, TWR, and MWR are different methods; name risk-free rate and benchmark; expose Sortino MAR and downside-deviation convention.

## 13. Equity markets

### Market capitalization

\[
MarketCapitalization=SharePrice\times SharesOutstanding
\]

A simple price return and log return are:

\[
R_t=\frac{P_t-P_{t-1}}{P_{t-1}}
\qquad
r_t=\ln\left(\frac{P_t}{P_{t-1}}\right)
\]

Sample historical volatility:

\[
s=\sqrt{\frac{1}{N-1}\sum_{t=1}^{N}(r_t-\bar r)^2}
\]

A common annualization is \(s_{annual}=s_{period}\sqrt{m}\) for \(m\) observations per year. This relies on an appropriate uncorrelated return aggregation assumption; serial correlation changes the scaling [S39].

State basic vs diluted share count and the stock class.

### EPS

\[
BasicEPS=
\frac{ProfitAttributableToOrdinaryEquityHolders}
{WeightedAverageOrdinaryShares}
\]

IAS 33 governs numerator and weighted-average denominator and diluted EPS [S11].

### Common valuation/income ratios

\[
PE=\frac{MarketPricePerShare}{EPS}
\qquad
DividendYield=\frac{AnnualDividendPerShare}{MarketPricePerShare}
\]

Name trailing/forward, basic/diluted, adjusted/unadjusted earnings. Dividend yield requires explicit annualization and dividend-policy assumption.

### Beta

Beta uses covariance/variance as above. The historical volatility and annualization formula are defined above.

**QuantiFi requirements:** basic and diluted shares differ; price and share class are explicit; adjusted vs unadjusted inputs are not mixed silently; corporate actions belong to a clear adjustment layer.

## 14. Bonds and fixed income

### Coupon accrual

\[
CouponInterest=Notional\times CouponRate\times DayCountFraction
\]

Day-count conventions include ACT/360, ACT/365F, ACT/ACT ISDA, ACT/ACT ICMA, 30/360, and 30E/360. ACT/ACT ICMA can require coupon schedule and stub-period context. OpenGamma Strata documents distinct implementations; ISDA provides market definitions [S20, S21].

For a continuously compounded zero rate \(z(T)\), a simple discount factor is:

\[
DF(0,T)=e^{-z(T)T}
\]

The curve construction, interpolation, compounding, reference date, and collateral/discounting framework must be explicit.

### Bond present value

A regular periodic-compounding example:

\[
DirtyPrice=\sum_{k=1}^{n}\frac{CF_k}{(1+y/m)^k}
\]

For dated or irregular coupon cash flows, replace integer \(k\) with the explicitly conventioned year fraction / discount factor. Actual market yield conventions may use frequency, fractional periods, calendar schedule, and settlement assumptions.

\[
CleanPrice=DirtyPrice-AccruedInterest
\]

Yield to maturity is a root of the cash-flow pricing equation. For regular periods:

\[
DirtyPrice=\sum_{k=1}^{n}\frac{CF_k}{(1+YTM/m)^k}
\]

For dated or irregular flows, use the explicitly selected year fractions and discount factors. The solver must return its residual and convergence status.

FINRA demonstrates different accrued-interest day-count treatment for US bond types; this is not a universal market default [S22].

### Duration

\[
D_{Mac}=\frac{\sum_i t_iPV(CF_i)}{Price}
\]

For nominal yield \(y\) compounded \(m\) times per year:

\[
D_{Mod}=\frac{D_{Mac}}{1+y/m}
\]

More generally:

\[
D_{Mod}=-\frac{1}{P}\frac{\partial P}{\partial y}
\]

### Convexity for regular coupon periods

For price \(P=\sum_{k=1}^{n}CF_k(1+y/m)^{-k}\), nominal yield \(y\), frequency \(m\):

\[
Convexity=\frac{1}{P}\sum_{k=1}^{n}
\frac{CF_k\,k(k+1)}{m^2(1+y/m)^{k+2}}
\]

This expression is tied to the stated compounding/time convention. Validate derivative-based convexity against numerical price bumps.

**QuantiFi requirements:** require settlement date, coupon schedule, frequency, day-count, compounding, calendar, business-day adjustment, stub treatment, clean/dirty price meaning, and yield type. YTM is a solved yield for a stated cash-flow schedule, not the coupon rate.

## 15. Derivatives

### Forward price

For a non-income-paying underlying under continuous risk-free rate \(r\):

\[
F_{0,T}=S_0e^{rT}
\]

With continuous yield \(q\):

\[
F_{0,T}=S_0e^{(r-q)T}
\]

Known discrete distributions require explicit present-value treatment.

### European option payoff

\[
CallPayoff=\max(S_T-K,0)
\qquad
PutPayoff=\max(K-S_T,0)
\]

### Black–Scholes–Merton European options

\[
C=S_0e^{-qT}N(d_1)-Ke^{-rT}N(d_2)
\]

\[
d_1=\frac{\ln(S_0/K)+(r-q+\frac12\sigma^2)T}{\sigma\sqrt T}
\qquad
d_2=d_1-\sigma\sqrt T
\]

\[
P=Ke^{-rT}N(-d_2)-S_0e^{-qT}N(-d_1)
\]

This is a European exercise model under its assumptions, not an exact American-option pricing model. The original Black–Scholes paper is foundational [S19]; Merton's original 1973 work extends the framework and addresses dividend-paying assets [S37].

### Binomial option pricing

The Cox–Ross–Rubinstein tree uses, for a step of length \(\Delta t\):

\[
u=e^{\sigma\sqrt{\Delta t}}
\qquad
d=e^{-\sigma\sqrt{\Delta t}}
\]

\[
p=\frac{e^{(r-q)\Delta t}-d}{u-d}
\]

For a node with up/down continuation values \(V_u,V_d\):

\[
V=e^{-r\Delta t}[pV_u+(1-p)V_d]
\]

For an American-style option, compare continuation value with immediate exercise value at each node. The model and assumptions derive from Cox, Ross, and Rubinstein [S40].

### Bachelier normal model

Under an arithmetic Brownian forward process with normal volatility \(\sigma_N\), a European call can be expressed under the appropriate discount factor \(D(0,T)\) as:

\[
C=D(0,T)\left[(F_0-K)\Phi(d)+\sigma_N\sqrt{T}\,\phi(d)\right]
\]

\[
d=\frac{F_0-K}{\sigma_N\sqrt T}
\]

This normal model can be useful where lognormal assumptions are unsuitable, such as rate/forward variables that may be negative. It must be named separately from Black–Scholes–Merton [S41].

### Greeks

\[
\Delta=\frac{\partial V}{\partial S}
\quad
\Gamma=\frac{\partial^2 V}{\partial S^2}
\quad
Vega=\frac{\partial V}{\partial \sigma}
\]

\[
Rho=\frac{\partial V}{\partial r}
\quad
Theta=\frac{\partial V}{\partial t}
\]

Document vega scaling (per 1.0 volatility or one volatility point) and theta time direction (calendar day, trading day, or year). ISDA definitions govern standard interest-rate derivatives contractual terms, calculations, and rate conventions [S20].

### Swap legs

For a floating leg period \(i\), a simplified coupon amount is:

\[
CF_i=N_i(L_i+s_i)\alpha_i
\]

where \(N_i\) is notional, \(L_i\) observed/forward rate, \(s_i\) spread, and \(\alpha_i\) contractual accrual fraction. A fixed leg replaces the floating rate plus spread with the fixed coupon rate. Discounting requires the selected curve and conventions. For a standard single-currency vanilla swap with fixed-leg accrual fractions \(\alpha_i\) and discount factors \(D_i\), the par fixed rate is:

\[
K_{par}=\frac{PV(FloatingLeg)}{N\sum_i D_i\alpha_i}
\]

where \(N\) is the common notional. Amortizing notionals, stubs, payment lags, multi-curve frameworks, and collateral terms require the appropriate contractual cash-flow schedule.

**QuantiFi requirements:** payoff and valuation are separate; name exercise style; include yield/carry and discrete distributions; define Greek units; implied volatility returns solver status and model price residual; never label theoretical model value as an executable quote.

## 16. Portfolio management

Let \(w\) be the portfolio-weight vector, \(\mu\) expected returns, and \(\Sigma\) covariance matrix.

### Expected return and risk

\[
E[R_p]=w^\top\mu
\]

\[
\sigma_p^2=w^\top\Sigma w
\qquad
\sigma_p=\sqrt{w^\top\Sigma w}
\]

\[
\rho_{ij}=\frac{Cov(R_i,R_j)}{\sigma_i\sigma_j}
\]

### Mean-variance optimization

A common constrained problem:

\[
\min_w w^\top\Sigma w
\]

subject to a target-return, budget, long-only, leverage, concentration, or other explicitly provided constraint.

Markowitz's 1952 paper is the foundational source for mean-variance portfolio selection [S18]. CFA Institute covers weighted expected return, variance, covariance, and correlation [S32].

**QuantiFi requirements:** distinguish portfolio weights from notional exposures; define return frequency, covariance estimator, missing-data policy, and annualization; reject non-PSD covariance inputs or use explicit documented regularization; optimization returns constraints and convergence diagnostics.

## 17. Quantitative analysis

### Normal distribution

\[
f(x)=\frac{1}{\sigma\sqrt{2\pi}}
e^{-\frac12((x-\mu)/\sigma)^2}
\]

NIST documents the standard normal distribution and its parameters [S24].

### Common probability distributions

Bernoulli probability mass function:

\[
P(X=x)=p^x(1-p)^{1-x},\quad x\in\{0,1\}
\]

Binomial probability mass function:

\[
P(X=k)=\binom{n}{k}p^k(1-p)^{n-k}
\]

Poisson probability mass function:

\[
P(X=k)=e^{-\lambda}\frac{\lambda^k}{k!}
\]

Normal density:

\[
f(x)=\frac{1}{\sigma\sqrt{2\pi}}
e^{-\frac12((x-\mu)/\sigma)^2}
\]

Lognormal density for \(x>0\):

\[
f(x)=\frac{1}{x\sigma\sqrt{2\pi}}
e^{-\frac12((\ln x-\mu)/\sigma)^2}
\]

The normal density and its parameters are documented by NIST [S24]. Distribution choice must be supported by the process assumptions and diagnostics; do not assume financial returns are normal.

### Ordinary least squares

\[
\hat{\beta}=\arg\min_\beta\|y-X\beta\|_2^2
\]

NIST describes least squares as minimizing squared deviations between observations and model values [S23]. Use numerically stable QR or SVD approaches rather than blindly calculating \((X^\top X)^{-1}X^\top y\) for ill-conditioned data.

### Monte Carlo estimate

For independent simulated outcomes \(X_1,\ldots,X_N\):

\[
\hat{\mu}=\frac{1}{N}\sum_{i=1}^{N}X_i
\qquad
SE(\hat{\mu})=\frac{s}{\sqrt N}
\]

This standard error relies on applicable sampling assumptions. Use seeded random generation where reproducibility is required.

### Geometric Brownian motion

\[
dS_t=\mu S_tdt+\sigma S_tdW_t
\]

\[
S_t=S_0\exp\left((\mu-\frac12\sigma^2)t+\sigma W_t\right)
\]

This is a model assumption, not a universal description of asset returns.

A general constrained optimization problem is:

\[
\min_x f(x)\quad\text{subject to}\quad
g_i(x)\le 0,\;h_j(x)=0
\]

The objective, constraints, feasibility tolerances, stopping criteria, and convergence status must be returned or documented; portfolio optimization is one domain-specific application of this shared solver/model infrastructure.

**QuantiFi requirements:** distinguish probability distributions, estimators, stochastic processes, and numerical algorithms; provide deterministic seeds and statistical error estimates; test conditioning, convergence, and stability; keep high-throughput binary64 paths distinct from exact monetary computation.

## 18. Risk management

Define \(L\) as loss, increasing as outcomes worsen.

### Value at Risk

\[
VaR_\alpha(L)=\inf\{\ell:F_L(\ell)\ge\alpha\}
\]

VaR is a loss quantile for confidence level \(\alpha\). Historical, parametric, and simulation methods estimate its distribution differently and must be identified separately.

For normally distributed loss with mean \(\mu_L\) and standard deviation \(\sigma_L\):

\[
VaR_\alpha=\mu_L+z_\alpha\sigma_L
\]

where \(z_\alpha\) is the standard normal quantile. Historical VaR uses the empirical loss quantile; Monte Carlo VaR uses the simulated loss distribution. These are distinct estimators, not interchangeable formula spellings.

### Expected shortfall

A quantile-integral definition:

\[
ES_\alpha(L)=\frac{1}{1-\alpha}\int_\alpha^1 VaR_u(L)\,du
\]

For a continuous loss distribution this corresponds to the average loss conditional on exceeding VaR. For discrete distributions with probability mass at the quantile, the quantile-integral definition avoids applying a naive conditional-tail average that mishandles atoms.

Acerbi and Tasche discuss robust expected-shortfall definitions for discontinuous loss distributions [S38]. Basel MAR33.3 prescribes a 97.5th percentile, one-tailed confidence level for its bank internal-model market-risk capital methodology [S26]. This is not a universal default for all risk analytics.

### Sensitivity and stress

Sensitivity measures local output change, such as \(\partial V/\partial x\), or a finite-difference approximation. Stress testing applies specified adverse shocks and reports impacts; scenario design is an assumption, not a formula.

**QuantiFi requirements:** VaR and ES require confidence level, horizon, distribution method, valuation method, and currency; distinguish Basel settings from general analytics; return tail sample and estimator diagnostics; label scenario shocks and assumptions.

## 19. Metrics without one universal definition

| Metric family | Why definitions differ | QuantiFi treatment |
|---|---|---|
| APR/EIR | Jurisdictions prescribe different charge inclusion, periods, and disclosure method. | Separate generic rates from jurisdictional methods such as US Reg Z and Philippine BSP EIR. |
| SaaS MRR/ARR | Discounts, taxes, delinquencies, usage, annualization, and contract value vary. | Named methodology profiles with explicit inclusion rules. |
| CAC/LTV | Attribution, cost pool, customer cohort, margin, churn, expansion, and discounting vary. | Cohort model plus named simplified approximations. |
| Startup burn/runway | Capex, financing, tax, one-off receipts, and reserves vary. | Explicit cash forecast and named simplified runway. |
| Margin/EBITDA | Numerator and denominator may be adjusted. | Explicit components and basis. |
| Value-based pricing | Depends on willingness-to-pay, customer value, alternatives, and strategic assumptions. | Configurable model inputs, no universal equation. |
| Comparable valuation | Peer selection, metric, accounting normalization, and premium/discount are judgement-driven. | Calculator plus analyst-supplied assumptions. |
| ROI/ROIC and ratios | Capital base, averaging, numerator, and period vary. | Named numerator/denominator policies. |
| Credit loss | Basel capital, IFRS 9 accounting ECL, and internal management models differ. | Separate methods and framework identifiers. |
| Bond yield/day count | Instrument, market, contract, settlement, and calendar conventions differ. | Convention registry plus schedule context. |

## 20. Cross-domain invariants

Before accepting a formula, test:
- Compound and discount are inverses under identical timing/rate conventions.
- Annuity PV equals the sum of individually discounted payments.
- NPV at an IRR root is within solver residual tolerance.
- Conventional bond price falls as yield rises.
- Dirty price equals clean price plus accrued interest.
- Loan principal, payments, interest, and final balance reconcile under explicit rounding.
- Cost allocations sum to their source pools.
- Contribution reconciles to revenue less variable cost; multi-product break-even respects sales mix.
- Logo churn and logo retention reconcile; strict GRR does not exceed 100%; NRR may exceed 100%.
- Cap-table ownership totals reconcile after modeled issuances and conversions.
- FCFF/WACC and FCFE/cost-of-equity paths remain correctly paired.
- Covariance matrices are symmetric and variances non-negative within tolerance.
- Portfolio constraints are satisfied.
- ES is at least VaR for the same loss distribution/confidence convention.
- Implied volatility re-prices to the supplied option price within tolerance.
- Same-seed Monte Carlo results are reproducible.

## 21. Implementation gate

Before coding a domain:
1. Select formula families from the coverage catalogue.
2. Select source IDs and resolve competing definitions.
3. Specify units, rate basis, day count, timing, cash-flow signs, and rounding.
4. Define boundary behavior and typed result/solver diagnostics.
5. Create tests from independent reference examples and mathematical invariants.
6. Link each public method and test to a formula ID and source ID.

See the [approved architecture](../superpowers/specs/2026-12-28-quanti-fi-design.md), [formula catalogue](../FORMULA_CATALOG.md), and [source register](./SOURCE_REGISTER.md).

 
## Phase 7 implementation notes — FixedIncome and Derivatives

The implementation follows the boundaries in Sections 14–15. It reuses the shared DateOnly/yearFraction, QuantiFi Decimal, MajikMoney, normal distribution, and bisection modules; it does not add another date, money, root-solver, or normal-distribution implementation.

### Bond cash flows and yield

Coupon and principal cash flows require caller-supplied ordered coupon periods, accrual start/end dates, payment dates, and optional principal repayments. Accrual uses the shared day-count kernel. No frequency, calendar, holiday schedule, business-day roll, stub, coupon reset, payment lag, or amortization is inferred.

Dirty price discounts positive holder receipts after settlement using the nominal annual yield, selected compounding frequency, and selected year fraction. Clean price is dirty less caller-supplied accrued interest. A clean market quote must add accrued interest before the yield residual is evaluated; a dirty quote must not add it again. Current yield is annual coupon cash divided by market price. Discount/premium is signed relative to par.

YTM and YTC solve the dated cash-flow pricing equation using a bounded bisection bracket and explicit tolerance/iteration limit. The result includes yield, model dirty price, target dirty price, currency-rounded residual, convergence, iterations, and final bracket. YTC is a supplied cash-flow schedule ending with caller-specified call redemption. YTW evaluates multiple supplied call/maturity schedules and picks the lowest converged yield; no call schedule or redemption term is synthesized.

### Duration, convexity and curves

Macaulay duration uses PV-weighted year fractions. Modified duration uses the nominal compounding factor for the selected frequency. Convexity is the second derivative for the dated periodic-compounding price expression; DV01 is first-order price × modified duration × 0.0001. It is a parallel-yield local approximation, not a curve-bucket risk measure.

Discount curves contain positive discount factors at strictly increasing positive maturities. Linear zero-rate, linear discount-factor, and log-linear discount-factor interpolation are named options. Queries at the reference date return one; queries beyond the final node fail rather than extrapolate. The curve is not bootstrapped from market instruments. Date-based queries require a day-count convention; zero and forward rates are continuously compounded.

### Derivatives models

Forward/futures price uses continuous carry, with caller-supplied continuous yield or the present value of explicit known discrete distributions. Forward and futures are treated as equal only under the deterministic-rate assumption. The linear contract payoff is signed by position and quantity.

European Black-Scholes-Merton uses constant volatility, continuous risk-free rate and yield, positive spot and strike, and positive time to expiry. It returns model value and d1/d2. Greeks return delta/gamma, vega per full 1.0 volatility change, rho per full 1.0 rate change, and theta for calendar-time passage per year. The implementation reuses the shared normal CDF approximation (approximately 8e-8 absolute error under its documented approximation domain).

Implied volatility is solved by bisection inside caller-configured positive volatility bounds and returns the model repricing residual and convergence diagnostics. CRR provides a finite-step recombining tree with European or American exercise and rejects inputs for which risk-neutral probability leaves [0, 1]. This is not a calibrated volatility surface or market price.

Swap fixed/floating legs require period notionals, accrual fractions, discount factors, and floating fixings. The par fixed rate uses floating-leg present value divided by the fixed-leg discounted annuity. Principal exchanges, payment calendars, lag, reset conventions, curve framework, and collateral terms remain explicit caller responsibilities.

Seeded Monte Carlo pricing is implemented for European vanilla options under risk-neutral geometric Brownian motion. It uses bounded paths, reproducible xorshift32/Box-Muller normal draws, and optional antithetic variates. For antithetic simulation, each paired payoff average is the independent observation used for standard-error estimation. Path evolution and online statistics are binary64; MajikMoney is used for currency outputs and the unrounded standard error is retained as a Decimal diagnostic. Phase 8 now implements a reusable terminal-value GBM simulation and statistical Monte Carlo estimator, while retaining the explicit limits described above. Monte Carlo calibration, local/stochastic volatility, exotic payoffs, and a generic arbitrary-process framework remain outside this phase.



## Phase 8 implementation mapping

The Phase 8 domains implement a deliberately bounded subset of the quantitative formula coverage above:

- Portfolio management adds weighted portfolio returns, expected return, sample/population covariance, correlation, portfolio variance/volatility, tracking error, beta, diversification ratio, volatility contributions, bounded minimum-variance allocation, and a risk-aversion-sampled utility frontier. The optimizer enforces full investment and caller bounds and reports convergence. The frontier is not a target-return equality solver.
- Quantitative analysis adds Bernoulli/lognormal density methods, inversion of the shared approximate normal CDF, reproducible xorshift32/Box-Muller draws, Monte Carlo estimator diagnostics, seeded GBM terminal simulations, QR-based OLS, trapezoidal integration, and bounded golden-section minimization.
- Risk management adds historical, normal-parametric, and simulation VaR; empirical quantile-integral expected shortfall with fractional boundary mass; maximum drawdown; target downside deviation; one-factor finite-difference sensitivity; and explicitly shocked linear stress/scenario analysis.

The implementation does not imply a general-purpose statistical-distribution catalogue, stochastic volatility/calibration engine, market-data pipeline, portfolio holdings system, nonlinear valuation engine, or regulatory capital calculation. Those boundaries preserve the distinction between a formula library and a market/risk platform.



## Phase 9 universal mathematical foundation research and implementation notes

Phase 9 publishes general-purpose mathematics that current and future industry-oriented domains can share. It does not turn the financial domains into universal application engines.

### Units and dimensional analysis

The foundation uses the seven SI base dimensions described by BIPM (S42): length, mass, time, electric current, thermodynamic temperature, amount of substance and luminous intensity. A dimension vector stores integer powers of these bases. A UnitDefinition specifies a positive multiplicative scale to SI base representation and an optional affine offset. Conversion is through the base representation. Physical quantities are separate from currency; money is MajikMoney and is not an SI dimension.

Dimension-vector equality is necessary for addition/subtraction but is not sufficient to establish semantic quantity equivalence. For example, energy and torque share dimensions but have different physical meanings. Phase 9 checks dimensional compatibility; it does not infer semantic quantity kinds. Affine temperatures (Celsius/Fahrenheit) can be converted. Absolute affine points cannot be added; subtracting two compatible affine points returns a non-affine interval quantity. Affine units are excluded from multiplication and division.

### Numerical calculus and quadrature

The calculus layer exposes central finite-difference first and second derivatives using explicit positive step sizes. These are approximations that may exhibit truncation and cancellation error; they are not symbolic or automatic differentiation. NIST DLMF §3.4 (S43) documents numerical differentiation from equally spaced nodes, including multipoint formulas.

Tabulated and functional integration expose composite trapezoidal rules; functional integration also exposes composite Simpson 1/3. Simpson's interval count must be even. NIST DLMF §3.5 (S43) gives composite trapezoidal and Simpson formulas and classical error terms. Phase 9 does not estimate an error bound or adapt interval count; bounds and intervals are caller-supplied.

### Interpolation and generic curves

The interpolation layer requires at least two strictly increasing x knots. Linear interpolation uses the affine blend between neighboring values. Log-linear interpolation applies linear interpolation to logarithms of positive y values and exponentiates. NIST DLMF §3.3 (S43) describes Lagrange interpolation and the linear interpolation special case. Extrapolation is explicit: reject, extend the end-segment line or hold the endpoint constant.

Curve is an immutable one-dimensional wrapper over those primitives. It does not imply market-curve calibration, smoothing, bootstrapping, discounting, rate compounding or market data. Existing FixedIncome DiscountCurve remains a domain-specific API.

### Scalar optimization

The generic optimizer performs bounded golden-section minimization/maximization. The caller supplies a closed interval and objective. The algorithm assumes a unimodal objective in that interval; QuantiFi cannot prove the condition and does not claim global optimality. The final bracket, iteration count and convergence status are returned. GSL technical documentation S45 describes golden-section interval reduction and its convergence behavior.

### Statistics and probability

The shared statistics API distinguishes population moments from sample estimators. Population skewness uses the third central moment divided by the population standard deviation cubed. Sample skewness uses the adjusted Fisher–Pearson correction and requires at least three observations. Population excess kurtosis subtracts three from the fourth standardized central moment; sample excess kurtosis uses a finite-sample correction and requires at least four observations. Constant samples are rejected for skewness/kurtosis because standardization is undefined. Geometric and harmonic means require strictly positive data. NIST/SEMATECH S44 gives background definitions and cautions for skewness/kurtosis and descriptive statistics.

Probability coverage adds Bernoulli, lognormal, continuous uniform and exponential density/CDF functions and binomial/Poisson cumulative probabilities. Discrete CDF functions use direct bounded recurrence/summation and enforce safe work limits. Support and parameter domains are explicit. Normal quantile delegates to the shared approximate normal CDF and inherits its approximation and supported probability range.

### Linear algebra

Vector and matrix helpers operate on Decimal values, validate dimensions and do not mutate inputs. Vector norms implement L1, L2 and infinity norms. Matrix rank uses caller-selected relative tolerance and partial pivoting. Cholesky returns a lower-triangular factor only for symmetric positive-definite matrices; semidefinite matrices with zero pivots are rejected. NIST DLMF §3.2 (S43) provides numerical linear algebra context, including partial-pivot Gaussian elimination and vector norms.

### Phase 9 scope limits

Phase 9 does not include symbolic algebra, complex arithmetic, automatic differentiation, tensor calculus, adaptive quadrature, arbitrary spline families, ODE/PDE solvers, distribution parameter fitting, robust statistical inference, sparse/multifrontal solvers, QR/SVD/eigenvalue decompositions as a general public API, condition-number estimation, multivariate global optimization, or a comprehensive physical-units registry. These remain candidates for later mathematical formula research and will be prioritized by broad reuse across industry engines.


## Phase 10 — General mathematical formula conventions

Source IDs resolve in the [source register](./SOURCE_REGISTER.md). The catalogue records stable public formula IDs and exact API names.

### Arithmetic and algebra
Real powers use x^y. Negative x is accepted only for integer y; 0^0 and 0^y for negative y are rejected. Square roots return the principal non-negative real root. Integer-degree nth roots permit negative radicands only for odd degrees. Logarithm arguments must be positive and bases must be positive and unequal to one. Exponential and transcendental results are finite-precision Decimal values, not symbolic expressions.

Linear equations ax+b=0 classify unique, absent or all-real solutions. Quadratic equations ax²+bx+c=0 return only real roots; the implementation uses a cancellation-resistant q-form for two distinct roots and sorts them ascending. Polynomial coefficients are ordered from highest degree to constant and are evaluated with Horner's method. Leading zero coefficients are normalized for polynomial operations.

### Combinatorics
Factorial, permutation and combination calculations use bigint exact integer arithmetic. nPr=n!/(n-r)!, nCr=n!/[r!(n-r)!], ordered selections with repetition use n^r, and unordered selections with repetition use C(n+r-1,r). The API defines r>n for no-replacement variants as zero and uses 0^0=1 for the empty ordered selection. Work limits prevent unbounded synchronous loops and memory growth.

The probability module's legacy `combinations` symbol is a re-export of the shared Combinatorics function, so probability calculations and general counting use one canonical implementation.

### Remainder, modular arithmetic and sequences
Signed remainder is calculated using a quotient truncated toward zero. Euclidean modulo instead returns a residue in [0,m) and requires m>0. This distinction is observable for negative values. GCD/LCM, divisibility, congruence and modular exponentiation accept bigint to avoid floating-point integer loss. Modular exponentiation uses repeated squaring, requires a non-negative exponent and a positive modulus. Arithmetic and geometric sequences return a caller-selected bounded number of Decimal terms.

### Geometry and trigonometry
Geometry formulas accept scalar lengths under a caller-owned consistent unit convention; area and volume outputs inherit squared/cubed dimensions by mathematical definition but do not embed a typed unit. Typed quantities should use the Phase 9 Units module. Side-based triangles enforce strict triangle inequalities; zero dimensions are allowed for rectangle/cuboid/circle/solid limiting cases. Coordinate slope returns null when the x coordinates are equal, including vertical or coincident point pairs.

Trigonometric functions accept radians. Degree conversion is explicit. Inverse sine and cosine require arguments within [-1,1]. The quadrant-aware atan2 rejects the zero vector. The law of cosines uses radians, and side-to-angle calculation validates the three side lengths as a non-degenerate triangle. Tangent values near odd multiples of π/2 are ill-conditioned; the implementation does not invent a tolerance threshold to classify an irrational pole.

### General rates and rate-family reuse
The existing `/rates` entrypoint combines general rate formulas with financial conversions. `unitRate(numerator, denominator)` computes a value per strictly positive denominator unit. `averageRateOfChange(initial, final, elapsed)` computes the signed secant rate `(final − initial) / elapsed` over a strictly positive interval. Inputs are scalar values under a caller-consistent unit convention; elapsed is the caller-selected interval unit. These methods do not infer time bases or physical dimensions.

The same namespace retains nominal/effective annual, periodic, and continuous compounding conversions (including periodic-to-nominal). Phase 10 does not duplicate those financial conversion methods. Finance-domain percentage-change and CAGR methods remain separately named where their inputs/outputs or conventions are finance-specific.

### Explicit deferrals
Complex arithmetic, symbolic simplification, graph/network algorithms, tensor calculus, vector calculus beyond existing linear algebra, differential equation solvers, and exhaustive formula encyclopedias are not part of Phase 10. They require clearly scoped consumers, numeric contracts and formula-specific validation before becoming shared dependencies.


## Phase 11 — Professional and industry formula-domain completion

This phase closes selected reusable formula gaps identified by the professional coverage matrix. Formula variants are explicit and caller-driven. The methods do not determine accounting policy, regulatory treatment, reporting eligibility, market-data adjustments or investment suitability.

### Accounting measurement extensions

| Formula ID | Public API | Definition / convention | Sources |
|---|---|---|---|
| ACC.INVENTORY.LOWER_OF_COST_AND_NRV | `Accounting.lowerOfCostAndNetRealizableValue` | Carrying amount = min(inventory cost, net realisable value); write-down = cost − carrying amount. | S52 |
| ACC.IMPAIRMENT.IAS36.RECOVERABLE_AMOUNT | `Accounting.impairmentAssessment` | Recoverable amount = max(fair value less costs of disposal, value in use); impairment = max(carrying amount − recoverable amount, 0). | S53 |
| ACC.IMPAIRMENT.IAS36.REVERSAL_CAP | `Accounting.impairmentReversal` | Reversal is limited to recoverable amount and the carrying amount that would have existed without the prior impairment; goodwill reversal is zero. | S53 |
| ACC.DEFERRED_TAX.IAS12.TEMPORARY_DIFFERENCE | `Accounting.deferredTaxBalances` | Separate DTA and DTL amounts = caller-recognized deductible / taxable temporary difference × explicit applicable tax rate. No offsetting. | S54 |

The inventory measurement accepts a caller-selected cost amount and net realisable value. The API does not decide which costs are capitalizable, which items are interchangeable, or whether FIFO or weighted average is the entity's accounting policy. The recoverable-amount calculation does not identify cash-generating units or generate value-in-use cash flows. A reversal uses a caller-supplied no-prior-impairment carrying-value cap and prohibits goodwill reversal. Deferred-tax measurement requires a deductible difference already assessed as recognizable; tax-loss recognition, exceptions, rate enactment and balance-sheet offsetting are intentionally outside the formula.

### Inventory cost-flow methods

| Formula ID | Public API | Definition / convention | Sources |
|---|---|---|---|
| CA.INVENTORY.FIFO.ISSUE | `CostAccounting.fifoInventoryCosting` | Issues quantity from oldest-first caller-supplied cost layers; remaining layer values are reconciled. | S52 |
| CA.INVENTORY.WEIGHTED_AVERAGE.ISSUE | `CostAccounting.weightedAverageInventoryCosting` | Periodic weighted-average unit cost = (opening inventory value + purchase cost) / (opening quantity + purchases quantity); allocates cost to issues and closing stock. | S52 |

FIFO requires layers in chronological order and uses the supplied layer unit costs. Periodic weighted average combines the explicitly supplied opening and purchase balances. Both methods are deterministic calculations, not persistent inventory ledgers, perpetual moving-average systems, lot-tracking engines, or policy selectors.

### CFO and operating working-capital methods

| Formula ID | Public API | Definition / convention | Sources |
|---|---|---|---|
| BF.WORKING_CAPITAL.CASH_CONVERSION_CYCLE | `BusinessFinance.cashConversionCycle` | DSO = average trade receivables / credit sales × days; DIO = average inventory / COGS × days; DPO = average trade payables / credit purchases × days; CCC = DSO + DIO − DPO. | S06, S12 |
| BF.WORKING_CAPITAL.FORECAST | `BusinessFinance.workingCapitalForecast` | Forecast receivables = credit sales × DSO / period days; inventory = COGS × DIO / days; payables = credit purchases × DPO / days; NOWC = receivables + inventory − payables. | S06, S12 |

The formulas require period flows and average balances to use comparable periods and definitions. Credit sales, credit purchases, days in period, and the average-balance methodology are explicit caller inputs. The forecast returns a working-capital position only; it is not a full integrated three-statement, budget, liquidity or cash-flow model.

### Financial statement and relative valuation analysis

| Formula ID | Public API | Definition / convention | Sources |
|---|---|---|---|
| INV.DUPONT.ROE.THREE_FACTOR | `Investment.duPontAnalysis` | ROE = net profit margin × total asset turnover × equity multiplier; components are net income/revenue, revenue/average assets and average assets/average equity. | S15 |
| EQ.MULTIPLE.PRICE_TO_BOOK | `EquityMarkets.priceToBook` | Market capitalization / common book value of equity. | S15 |
| EQ.MULTIPLE.PRICE_TO_SALES | `EquityMarkets.priceToSales` | Market capitalization / period revenue. | S15 |
| VAL.MULTIPLE.EV_TO_EBITDA | `Valuation.enterpriseValueToEbitda` | Enterprise value / EBITDA. | S15 |
| VAL.MULTIPLE.EV_TO_REVENUE | `Valuation.enterpriseValueToRevenue` | Enterprise value / revenue. | S15 |

The caller is responsible for valuation date, share-count basis, diluted/equivalent securities, common versus total equity, enterprise-value bridge, period alignment, consolidation scope and metric adjustments. These ratios are arithmetic outputs, not company-comparable datasets, transaction opinions or valuation recommendations.

### Portfolio performance attribution

| Formula ID | Public API | Definition / convention | Sources |
|---|---|---|---|
| PORT.ATTRIBUTION.BRINSON_FACHLER | `PortfolioManagement.brinsonFachlerAttribution` | Allocation = (portfolio weight − benchmark weight) × (sector benchmark return − benchmark total return); selection = benchmark weight × (sector portfolio return − sector benchmark return); interaction = (portfolio weight − benchmark weight) × (sector portfolio return − sector benchmark return). | S55 |

The current method is a single-period arithmetic Brinson-Fachler decomposition over mutually exclusive caller-defined sectors. Portfolio and benchmark weights must each be long-only and sum to one. Benchmark and portfolio sector returns must be aligned for the same period. Multi-period geometric linking, currency attribution, cross effects, derivatives and long/short attribution are not inferred.

### Quantitative time-series and risk diagnostics

| Formula ID | Public API | Definition / convention | Sources |
|---|---|---|---|
| QUANT.TIME_SERIES.ROLLING_STATISTICS | `QuantitativeAnalysis.rollingStatistics` | Rolling mean and sample or population variance / standard deviation over a fixed observation-count window. | S44 |
| QUANT.TIME_SERIES.AUTOCORRELATION | `QuantitativeAnalysis.autocorrelation` | Lag-k sample autocorrelation: `sum((x[t]−mean)(x[t−k]−mean)) / sum((x[t]−mean)^2)`, with full-series mean and denominator. | S56 |
| RISK.VOLATILITY.EWMA | `RiskManagement.ewmaVolatility` | `variance[t+1] = λ × variance[t] + (1−λ) × return[t]^2`; zero-mean update with caller-supplied initial variance and λ. | S57 |
| RISK.VAR.KUPIEC.UNCONDITIONAL_COVERAGE | `RiskManagement.valueAtRiskBacktest` | Strict VaR exception count and Kupiec proportion-of-failures likelihood-ratio statistic against expected exception probability (1−confidence). | S58 |

Rolling and autocorrelation methods assume equally spaced ordered observations. They do not fill missing data, infer sampling frequency, select a forecasting model or test stationarity. EWMA requires a caller-selected decay factor and initial variance. VaR backtesting counts an exception only when realized loss is strictly greater than the forecast VaR. Its Kupiec test checks unconditional exception frequency only; it does not test independence, conditional coverage, stress adequacy or regulatory compliance. The reported chi-square(1) tail probability is an approximation via QuantiFi's normal-CDF implementation.

### Phase 11 deliberate deferrals

The following areas were reviewed but remain outside this formula-focused SDK increment:

- **Lease accounting (IFRS 16):** contract terms, renewal/termination options, modifications, indexation, discount-rate selection and recognition policy need a richer lease contract model.
- **Foreign-currency translation (IAS 21):** functional currency, transaction/non-monetary classifications, rate dates, presentation currency and translation-reserve logic require explicit accounting context.
- **Consolidation and full reporting:** control assessment, non-controlling interests, acquisition accounting, intercompany eliminations, journals and close controls belong in an accounting engine.
- **Advanced deferred tax:** recognition probability, loss/credit carryforwards, uncertain tax positions, rate changes and offsetting remain policy/jurisdiction-aware.
- **Integrated budgeting and three-statement forecasting:** the new working-capital drivers are calculation primitives; dependency graphs, circularity, scenarios and management workflows belong in a modelling or finance engine.
- **Full expected-credit-loss modelling:** staging, probability of default, loss given default, exposure at default, forward-looking scenarios and discounting require validated data and policy inputs beyond the simplified existing calculation.
- **Broader investment attribution:** multi-period linking, currency/sector/asset attribution, fee effects and long/short decompositions require explicit benchmark and performance methodologies.
- **Advanced quantitative methods:** stochastic-volatility/jump models, parameter estimation and calibration, advanced constrained optimization, exception-independence and conditional-coverage testing remain deferred pending validated algorithms and concrete shared consumers.
- **New domain façades:** the older pre-Phase 2 proposal for empty `StochasticCalculus` and `FundManagement` domains is not included here. StochasticCalculus needs an actual stochastic-process/SDE contract beyond the current GBM simulation; FundManagement needs explicit NAV, unitization, fee-base/timing, hurdle, high-water-mark, crystallization and investor-class contracts. Keep both as a separate, unchecked proposal rather than adding empty package namespaces.

These boundaries are part of the phase deliverable. Phase 11 is not a claim that the listed accounting standards, professional processes, investment methods or regulations are fully implemented or certified.
