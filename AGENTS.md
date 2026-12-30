# Repository instructions for coding agents

## Project purpose

QuantiFi is a TypeScript ESM calculation library. It provides reusable mathematical foundations and financial/business formula domains for higher-level applications and SDKs.

## Architecture rules

- Keep reusable, deterministic calculation logic in `src/core`.
- Preserve the one-way dependency direction: industry applications and higher-level SDKs may depend on QuantiFi; QuantiFi must not depend on those higher-level packages.
- Use `@thezelijah/majik-money` for all currency-bearing inputs and outputs. Do not introduce another money type or perform implicit currency conversion.
- Use the isolated QuantiFi Decimal context for financial scalar calculations. Do not mutate Decimal's global configuration.
- Keep physical units separate from currency.
- Require callers to supply conventions, dates, tax rules, assumptions, and market inputs. Do not add hidden defaults that imply policy.
- Avoid mutable global calculation state, unsafe coercion, unbounded collections, or unbounded numerical work.
- Preserve strict TypeScript. Do not introduce explicit or inferred `any`.

## Public API and documentation

- Add public exports only through intentional package entrypoints and the `package.json` export map. Do not encourage deep imports from internal source paths.
- Every exported class, type, interface, enum, function, and public method must have useful JSDoc. Document parameters, return values, units, conventions, assumptions, failure cases, and resource limits where relevant.
- Add property-level JSDoc to public object contracts when the field meaning is not self-evident.
- Keep README examples executable and aligned with the published API.
- Update `API_REFERENCE.md`, `INSTALLATION_GUIDE.md`, the formula catalogue, and architecture documentation when the public contract changes.
- Avoid phase trackers or private implementation plans in user-facing documentation.


## Core domain map and agent routing

The `src/core` tree is intentionally layered. It contains applied financial/business domains, mathematical foundations, shared financial foundations, and internal infrastructure. **There are 44 top-level subfolders.** Each folder has a dedicated guide at `src/core/<folder>/README.md`; read the relevant guide before changing or selecting that area.

### Domain selection matrix

Use this table as the first routing index. The "best when" column identifies the primary decision criterion; it is not an exhaustive capability list. Each linked guide contains the detailed scope, workflows, public surface, and non-goals.

| Folder | Role | What it covers | Industry and use-case fit | Best when |
|---|---|---|---|---|
| [`accounting`](src/core/accounting/README.md) | Applied financial domain | Accounting arithmetic for depreciation and amortization, accruals and deferrals, working capital, liquidity ratios, simplified financial statements, cash-flow statements, EPS, amortized-cost roll-forwards, inventory measurement, impairment, and deferred-tax balances. | All industries with financial reporting needs; finance teams, controllers, bookkeepers, accountants, auditors, and financial-system developers. | Choose this when the question is about accounting measurements or statement arithmetic using classifications and inputs already determined by the caller. |
| [`algebra`](src/core/algebra/README.md) | Mathematical foundation | Real-number equation and polynomial operations used when a task reduces to solving or manipulating linear and quadratic expressions. | Cross-industry; education, engineering, scientific computing, operations research, and quantitative application development. | Choose this for direct linear or quadratic equation solving and polynomial arithmetic, not for domain-specific financial models that already expose a named façade. |
| [`arithmetic`](src/core/arithmetic/README.md) | Mathematical foundation | General scalar arithmetic and elementary real functions using QuantiFi's numeric representation and validation conventions. | Cross-industry; financial software, business applications, engineering, analytics, and general-purpose numerical computation. | Choose this for an isolated scalar operation such as powers, roots, logarithms, absolute values, or explicit rounding. |
| [`basic-finance`](src/core/basic-finance/README.md) | Applied financial domain | Reusable foundational finance calculations for percentages, ratios, margins, growth, compound growth, CAGR, discount factors, inflation adjustments, real/nominal rates, and rate conversions. | Personal finance, small business, corporate treasury, banking, investment analysis, and financial planning. | Choose this when the problem is a general financial calculation or rate/growth conversion and does not yet require a specialized accounting, lending, pricing, or valuation workflow. |
| [`business-finance`](src/core/business-finance/README.md) | Applied financial domain | Operating-performance and managerial-finance calculations: revenue and expense totals, gross/operating/net profit and margins, contribution analysis, break-even, target profit, operating leverage, revenue growth, and working-capital operating metrics. | Small and medium businesses, commerce, services, distribution, management accounting, FP&A, and finance operations. | Choose this for questions about how a business earns profit, the margin profile of its operations, break-even volume, cash conversion, or working-capital needs. |
| [`calculus`](src/core/calculus/README.md) | Mathematical foundation | Numerical differentiation and integration for scalar functions and tabulated observations. | Engineering, physics, science, actuarial work, quantitative finance, and numerical simulation. | Choose this when a model needs a numerical derivative, a numerical integral, or an area estimate from ordered data points. |
| [`cash-flow`](src/core/cash-flow/README.md) | Shared financial foundation | Validated signed cash-flow records and immutable single-currency collections that use either period-based or date-based timing. | Cross-industry finance workflows: lending, investment, project finance, corporate planning, and valuation. | Choose this when a workflow needs a reusable, validated cash-flow representation before applying NPV, IRR, amortization, or valuation logic. |
| [`combinatorics`](src/core/combinatorics/README.md) | Mathematical foundation | Exact counting of ordered and unordered selections, with and without replacement. | Operations research, probability, logistics, experimentation, education, and algorithmic applications. | Choose this when the business or research question asks how many possible arrangements or selections exist. |
| [`corporate-finance`](src/core/corporate-finance/README.md) | Applied financial domain | Capital structure and cost-of-capital calculations, CAPM-based cost of equity, after-tax cost of debt, WACC, leverage ratios, beta un/levering, and project NPV/funding comparisons. | Corporate finance, treasury, investment banking, M&A, private equity, capital budgeting, and financial planning. | Choose this for financing mix, cost of capital, capital structure, project cash-flow NPV, or debt-versus-equity funding comparisons. |
| [`cost-accounting`](src/core/cost-accounting/README.md) | Applied financial domain | Cost classification, cost behavior, overhead allocation, manufacturing and activity-based costing, cost variance, cost-volume-profit analysis, unit cost, and inventory issue costing. | Manufacturing, product businesses, services, distribution, inventory operations, and management accounting. | Choose this when a workflow needs to understand or allocate the cost of producing, purchasing, or delivering a product or service. |
| [`curves`](src/core/curves/README.md) | Shared quantitative foundation | Immutable one-dimensional curves built from ordered knots, an interpolation method, and an explicit out-of-range/extrapolation policy. | Fixed income, market risk, engineering, scientific modelling, forecasting, and any system that queries values between known observations. | Choose this when a domain needs repeatable lookup/interpolation across a one-dimensional set of known points. |
| [`dates`](src/core/dates/README.md) | Shared financial foundation | Date-only arithmetic and year-fraction calculation under explicit financial day-count conventions. | Lending, bonds, swaps, financial contracts, insurance, accounting periods, and date-driven cash-flow analysis. | Choose this when time between contractual dates matters and must be calculated independently of local time zones or implicit calendar conventions. |
| [`derivatives`](src/core/derivatives/README.md) | Applied quantitative-finance domain | Pricing and payoff mathematics for forward/futures contracts, European options, binomial-tree options, implied volatility, option Greeks, and interest-rate swap legs. | Capital markets, trading, investment banking, derivatives valuation, risk analytics, and quantitative research. | Choose this when the instrument itself is a derivative and the output is a theoretical contract price, payoff, volatility, Greek, or swap-leg value. |
| [`equity-markets`](src/core/equity-markets/README.md) | Applied investment domain | Equity security metrics including price and log returns, distributions per share, EPS, valuation multiples, dividend yield, historical volatility, and beta. | Public equities, equity research, investment management, brokerage analytics, and corporate investor relations. | Choose this when the unit of analysis is a share/security or listed equity and the task concerns its price, return, yield, volatility, beta, or market multiple. |
| [`errors`](src/core/errors/README.md) | Shared infrastructure | Stable error types and machine-readable error codes used consistently across QuantiFi public calculations and validation boundaries. | Every application integrating the SDK; developer tooling, APIs, financial services, and test suites. | Use this when handling, surfacing, or testing a defined QuantiFi failure rather than relying on message text or generic exceptions. |
| [`financial`](src/core/financial/README.md) | Internal infrastructure | Low-level money arithmetic helpers shared by higher-level financial domains, including same-currency addition, subtraction, summation, ratios, and safe Decimal-to-money conversion. | Cross-domain financial implementation infrastructure; not a direct business workflow or standalone industry domain. | Agents maintaining a core financial calculation should inspect this folder when they need an existing safe monetary helper instead of duplicating currency-aware arithmetic. |
| [`fixed-income`](src/core/fixed-income/README.md) | Applied investment domain | Bond cash-flow generation, accrued interest, clean/dirty prices, current/YTM/YTC/YTW yield calculations, duration, convexity, DV01, and explicit discount-curve queries. | Bond markets, banking, treasury, asset management, fixed-income research, and interest-rate risk. | Choose this when the instrument is a bond or fixed-income cash-flow schedule and the task concerns price, yield, accrued interest, duration, or discounting. |
| [`geometry`](src/core/geometry/README.md) | Mathematical foundation | Two-dimensional coordinate and elementary planar/solid geometry calculations. | Engineering, architecture, CAD-adjacent calculations, manufacturing, education, and physical modelling. | Choose this when the problem involves geometric dimensions, areas, perimeters, distances, midpoints, slopes, or simple volumes/surface areas. |
| [`interpolation`](src/core/interpolation/README.md) | Mathematical foundation | Interpolation over ordered numeric knots using linear interpolation or log-linear interpolation, with an explicit policy for values outside the observed range. | Fixed income, market data, actuarial models, engineering, scientific data, and time-series estimation. | Choose this when a value between known ordered observations must be estimated under a defined interpolation rule. |
| [`investment`](src/core/investment/README.md) | Applied investment domain | Investment and portfolio performance metrics: holding-period and total return, ROI, ROIC/ROE/ROA, time- and money-weighted return, risk-adjusted ratios, alpha, and DuPont decomposition. | Asset management, wealth management, investment research, corporate finance, and performance reporting. | Choose this when measuring the performance or efficiency of an investment, portfolio, or invested-capital base over explicit periods. |
| [`linear-algebra`](src/core/linear-algebra/README.md) | Mathematical foundation | Decimal-based matrix and vector operations used in quantitative models, portfolio optimization, regression, and numerical systems. | Quantitative finance, machine learning-adjacent numeric work, engineering, science, and operations research. | Choose this when a numerical workflow requires explicit matrix/vector operations or linear-system solutions. |
| [`loans-credit`](src/core/loans-credit/README.md) | Applied financial domain | Loan payment, amortization, balance, payoff, effective/nominal rate, accrued interest, APR/EIR, collateral leverage, debt-service coverage, and simplified expected-credit-loss calculations. | Banks, lenders, fintech, consumer and commercial credit, loan servicing, and credit-risk modelling. | Choose this when the primary object is a loan, repayment schedule, borrower obligation, lending disclosure rate, or credit exposure. |
| [`modeling`](src/core/modeling/README.md) | Shared financial foundation | Immutable, validated building blocks for financial periods, assumptions, forecasts, scenarios, and assumption overlays. | Startup and corporate FP&A, budgeting, business planning, project finance, and scenario analysis. | Choose this when a workflow needs explicit, reusable forecast assumptions and scenario variants before applying domain-specific formulas. |
| [`number-theory`](src/core/number-theory/README.md) | Mathematical foundation | Integer arithmetic, divisibility, modular arithmetic, greatest common divisor/least common multiple, congruence, and arithmetic/geometric sequences. | General mathematics, algorithm engineering, education, cryptographic-adjacent systems, and discrete modelling. | Choose this for exact integer relationships or modular arithmetic rather than decimal financial calculations. |
| [`numeric`](src/core/numeric/README.md) | Shared infrastructure | QuantiFi's isolated Decimal constructor, accepted scalar input contract, conversion helpers, and `MajikMoney` adapters. | Every financial and quantitative calculation in the SDK; core library maintainers and application integrators. | Choose this when implementing a numeric boundary or financial formula and you need to preserve decimal precision, currency semantics, or resource limits. |
| [`optimization`](src/core/optimization/README.md) | Mathematical foundation | Bounded scalar minimization and maximization for an explicitly supplied unimodal objective. | Operations research, pricing, quantitative finance, engineering design, and parameter tuning. | Choose this when one scalar decision variable must optimize a deterministic objective over a known closed interval. |
| [`portfolio-management`](src/core/portfolio-management/README.md) | Applied investment domain | Portfolio return series, expected return, variance/volatility, covariance/correlation, tracking error, beta, risk contributions, diversification, mean-variance optimization/frontier, and Brinson-Fachler attribution. | Asset managers, wealth managers, pension funds, investment research, and portfolio analytics. | Choose this when the unit of analysis is a multi-asset portfolio and the task concerns weighting, allocation, portfolio risk, attribution, or benchmark-relative analysis. |
| [`pricing`](src/core/pricing/README.md) | Applied business domain | Price-setting and price-analysis arithmetic for cost-plus/target-margin prices, contribution prices, discounts, tax-inclusive/exclusive decomposition, volume tiers, elasticity, revenue maximization, and value-based pricing. | Retail, ecommerce, SaaS, marketplaces, manufacturing, professional services, and commercial strategy. | Choose this when the output is a selling price, discounted price, tiered price, tax-inclusive breakdown, or price/demand relationship. |
| [`probability`](src/core/probability/README.md) | Mathematical foundation | Probability mass, probability density, and cumulative distribution functions for supported discrete and continuous distributions. | Actuarial science, risk modelling, statistics, quantitative finance, reliability, and scientific analysis. | Choose this when a model requires the probability or density under a supported distribution, or a quantile/CDF calculation. |
| [`quantitative-analysis`](src/core/quantitative-analysis/README.md) | Applied quantitative domain | Higher-level statistical and numerical analysis combining distributions, deterministic random sequences, Monte Carlo estimation, geometric Brownian motion, regression, integration, optimization, rolling statistics, and autocorrelation. | Quantitative research, finance, risk teams, analytics, engineering, and scientific modelling. | Choose this when the workflow is an analytical model or research calculation that combines statistical data, simulation, regression, or numerical methods. |
| [`rates`](src/core/rates/README.md) | Shared financial foundation | Generic unit rates, average rates of change, and compounding-frequency conversions between nominal, effective annual, periodic, and continuous rates. | Banking, lending, treasury, investment, fixed income, pricing, and general time-based financial models. | Choose this when the question is about rate basis or converting a rate to a compatible compounding period before a domain calculation. |
| [`risk-management`](src/core/risk-management/README.md) | Applied risk domain | Loss quantiles and tail risk, drawdown, downside deviation, one-factor sensitivity, linear stress tests, scenario analysis, EWMA volatility, and VaR backtesting. | Banks, asset managers, insurers, treasury, enterprise risk, investment risk, and quantitative risk teams. | Choose this when the question asks how much may be lost, how a portfolio/exposure responds to shocks, or how a risk forecast performs against observed outcomes. |
| [`saas-economics`](src/core/saas-economics/README.md) | Applied business domain | Subscription-business revenue and unit-economics measures including MRR/ARR, MRR bridges/forecasts, ARPA/ARPU, churn, retention, cohorts, CAC, LTV, and CAC payback. | SaaS, subscription apps, recurring-revenue services, usage/subscription software, and growth-stage technology businesses. | Choose this when the business model is recurring subscription revenue and the question concerns retention, recurring revenue quality, acquisition efficiency, or customer economics. |
| [`solvers`](src/core/solvers/README.md) | Mathematical foundation | Bounded scalar root finding with explicit convergence options and diagnostics. | Quantitative finance, engineering, calibration, actuarial modelling, and numerical analysis. | Choose this when a scalar equation must be solved for a root over a known sign-changing interval. |
| [`startup-finance`](src/core/startup-finance/README.md) | Applied business domain | Startup cash planning and simple priced-equity financing calculations: burn, runway, cash-flow forecasts, reserve shortfalls, funding requirements, round dilution, and basic pro-forma cap tables. | Early-stage startups, founders, CFOs, venture studios, accelerators, and venture investors. | Choose this when the workflow concerns a startup's cash survival, hiring/spend forecast, runway, next funding need, or simple priced-equity round. |
| [`statistics`](src/core/statistics/README.md) | Mathematical foundation | Descriptive statistics and association measures for numerical samples and paired observations. | Analytics, business intelligence, experimentation, quantitative finance, actuarial analysis, and scientific research. | Choose this when summarizing observed data or measuring the relationship, dispersion, or shape of numeric samples. |
| [`tax`](src/core/tax/README.md) | Cross-cutting financial domain | Explicit percentage or progressive tax calculations selected through caller-owned tax contexts, profiles, rules, versions, and applications. | Tax-enabled invoicing and commerce, accounting systems, financial planning, payroll-adjacent calculations, and jurisdiction-aware fintech. | Choose this when a financial workflow needs to calculate tax from a rule that the caller has explicitly selected and configured. |
| [`time-value`](src/core/time-value/README.md) | Shared financial foundation | Present/future value, annuities/perpetuities, continuous compounding, periodic and dated NPV, IRR/XIRR root candidates, and MIRR. | Personal finance, lending, capital budgeting, investment analysis, corporate finance, and valuation. | Choose this when cash-flow timing and discounting are central, particularly for a stream of cash flows across periods or dates. |
| [`trigonometry`](src/core/trigonometry/README.md) | Mathematical foundation | Real trigonometric functions, angle conversions, inverse trigonometric functions, and triangle relations. | Engineering, robotics, physics, surveying, geometry, signal processing, and education. | Choose this when a calculation requires trigonometric functions or triangle side/angle relationships. |
| [`types`](src/core/types/README.md) | Shared infrastructure | Shared numeric and financial data contracts used by multiple calculation domains to keep public inputs and outputs consistent. | Every QuantiFi consumer and SDK integration; cross-domain TypeScript applications. | Choose this when defining or consuming a shared numeric/financial input or result contract, rather than inventing a structurally similar local type. |
| [`units`](src/core/units/README.md) | Shared mathematical foundation | Dimensional analysis and explicit unit/quantity construction, conversion, addition, subtraction, multiplication, division, and exponentiation. | Engineering, manufacturing, scientific models, logistics, physical product pricing, and quantitative applications using non-currency measures. | Choose this when numeric values represent physical or dimensional quantities and compatible-unit checks are necessary. |
| [`utils`](src/core/utils/README.md) | Shared infrastructure | Stable utility entrypoint for payload building/parsing, input inspection, migrations, and cash-flow/scenario factories. | SDK integrations, persisted calculation payloads, import/export workflows, and application adapters. | Choose this when integrating or validating serialized QuantiFi payloads, creating supported reusable objects, inspecting untrusted payload structures, or migrating stored payload versions. |
| [`validation`](src/core/validation/README.md) | Shared infrastructure | Reusable runtime validation for scalar numeric values, currency identity/compatibility, and period values. | Every SDK and financial workflow; package maintainers and application developers. | Choose this when implementing a public boundary or domain helper that must consistently validate an amount, currency, scalar range, or period index. |
| [`valuation`](src/core/valuation/README.md) | Applied financial domain | Enterprise and equity valuation arithmetic covering NOPAT, FCFF/FCFE, terminal values, discounted cash-flow models, dividend discount models, comparables, and enterprise-to-equity bridges. | Corporate development, investment banking, equity research, private equity, venture capital, and financial modelling. | Choose this when the desired output is enterprise value, equity value, intrinsic per-share value, free cash flow, or a DCF/comparable-company sensitivity. |

### Fast selection by problem or business workflow

| Problem or workflow | Start with | Add supporting domains when needed |
|---|---|---|
| Financial statements, depreciation, accruals, working capital, impairment, or accounting measurements | `accounting` | `tax`, `cash-flow`, `cost-accounting` |
| Operating profit, gross/net margins, contribution, break-even, cash conversion cycle | `business-finance` | `cost-accounting`, `pricing`, `accounting` |
| Determine product/service unit cost, allocate overhead, standard or activity-based costing | `cost-accounting` | `units`, `accounting`, `pricing` |
| Set a selling price, target margin, discounts, volume tiers, or elasticity | `pricing` | `cost-accounting`, `business-finance`, `tax` |
| General growth, percentage, inflation adjustment, ratios, or rate conversion | `basic-finance` | `rates`, `numeric` |
| Present/future value, annuity, perpetuity, periodic/dated NPV, IRR/XIRR/MIRR | `time-value` | `cash-flow`, `dates`, `rates`, `solvers` |
| Loan payment, amortization schedule, outstanding balance, payoff, lending APR/EIR, LTV or DSCR | `loans-credit` | `time-value`, `dates`, `rates`, `risk-management` |
| Startup burn, runway, reserve shortfall, funding requirement, priced-round dilution | `startup-finance` | `cash-flow`, `modeling`, `valuation` |
| SaaS MRR/ARR, churn, retention, cohorts, CAC, LTV, CAC payback | `saas-economics` | `startup-finance`, `business-finance`, `accounting` |
| WACC, CAPM cost of equity, debt/equity funding, capital structure, project NPV | `corporate-finance` | `tax`, `time-value`, `valuation` |
| Enterprise/equity value, FCFF/FCFE, DCF, terminal value, DDM, multiples | `valuation` | `corporate-finance`, `tax`, `time-value` |
| Individual listed share returns, EPS, dividend yield, P/E, historical volatility or beta | `equity-markets` | `investment`, `valuation`, `risk-management` |
| Investment performance, ROI/ROIC/ROE, TWR/MWR, Sharpe, Sortino or alpha | `investment` | `equity-markets`, `portfolio-management`, `risk-management` |
| Multi-asset portfolio return, covariance, allocation, efficient frontier, risk contribution or attribution | `portfolio-management` | `investment`, `linear-algebra`, `risk-management` |
| VaR, expected shortfall, drawdown, factor shocks, stress testing, risk scenarios or VaR backtesting | `risk-management` | `portfolio-management`, `quantitative-analysis`, `derivatives` |
| Bond cash flows, clean/dirty price, yield, duration, convexity, DV01 or discount factors | `fixed-income` | `dates`, `curves`, `rates`, `solvers` |
| Option/forward/futures/swap payoff, theoretical derivative price, Greeks or implied volatility | `derivatives` | `probability`, `quantitative-analysis`, `fixed-income`, `risk-management` |
| Statistical summary, distributions, regression, Monte Carlo, GBM, rolling analysis | `statistics`, `probability`, or `quantitative-analysis` | Choose `statistics` for observed-data summaries; `probability` for distribution functions; `quantitative-analysis` for combined simulation/regression workflows. |
| Tax amount or progressive tax calculation under a selected rule | `tax` | `pricing`, `accounting`, `valuation` |
| Generic interpolation, curve lookup, date/day-count, or rate conversion | `interpolation`, `curves`, `dates`, or `rates` | Choose the smallest reusable primitive that matches the needed operation. |
| Equation/polynomial, matrix/vector, scalar math, geometry, trig, units, or exact integer math | `algebra`, `linear-algebra`, `arithmetic`, `geometry`, `trigonometry`, `units`, or `number-theory` | Use `calculus`, `combinatorics`, `optimization`, `probability`, or `solvers` for the corresponding specialized primitive. |
| Persist, parse, inspect, or migrate a QuantiFi payload; reusable runtime validation or error handling | `utils`, `validation`, or `errors` | Consult `numeric`, `types`, and the domain guide whose payload is being handled. |

### Agent routing procedure

When an agent receives a specific problem, issue, or business workflow:

1. **Identify the requested output and unit of analysis.** Decide whether the user needs a company metric, a product price, a loan schedule, a security metric, a portfolio result, a risk measure, a valuation, or a low-level mathematical operation.
2. **Select the highest-level matching applied domain first.** Prefer a named façade such as `Accounting`, `Pricing`, `LoansAndCredit`, `SaaSEconomics`, `PortfolioManagement`, or `Valuation` over reimplementing its formulas from low-level primitives.
3. **Compose supporting foundations only where required.** Use `cash-flow`, `dates`, `rates`, `curves`, `numeric`, `units`, `statistics`, `probability`, `linear-algebra`, or `solvers` for reusable supporting work. Do not duplicate an existing high-level operation.
4. **Read the selected folder README and barrel before coding.** Inspect the exact implementation, exported input/result contracts, JSDoc, and focused tests. Confirm the public method exists and is exported; do not infer API names from the folder name.
5. **Route cross-domain workflows as a composition, not a forced single-domain choice.** For example: product price = `cost-accounting` + `pricing` (+ `tax` when an explicit tax rule is supplied); SaaS runway = `saas-economics` + `startup-finance` + `cash-flow`; bond analytics = `fixed-income` + `dates` + `curves`; portfolio review = `portfolio-management` + `investment` + `risk-management`.
6. **Respect domain boundaries.** Tax rules, accounting classifications, discount rates, forecast assumptions, market data, day-count conventions, share-count basis, and other policy choices must be caller-supplied or explicitly selected. Never silently infer them.
7. **Keep units and precision explicit.** Use `@thezelijah/majik-money` for currency, QuantiFi's isolated Decimal context for scalar financial calculations, and `units` for physical quantities. Never mix currencies implicitly or convert money through JavaScript `number`.
8. **Use supported package entrypoints.** Consumer code must import from the package root or an explicitly declared `package.json` export. Do not deep-import files under `src/core/<domain>/*.ts`.
9. **Test the selected contract and its boundaries.** Include expected-value/reference cases, invalid inputs, currency/unit/timing mismatches, and resource limits as relevant. Run `npm run check` before release and report commands that could not be executed.

### Tie-breakers for overlapping domains

- **Accounting vs business finance:** use `accounting` for account/statement measurement and recognition arithmetic; use `business-finance` for operating profitability, contribution, break-even, and working-capital analysis.
- **Business finance vs cost accounting vs pricing:** use `cost-accounting` to determine/allocate cost; `business-finance` to analyze operating profit and break-even; `pricing` to derive a price or model discounts/tiers.
- **Basic finance vs time value vs loans:** use `basic-finance` for standalone ratios/growth/rate conversions; `time-value` for timed cash flows and discounting; `loans-credit` for repayment schedules and lending-specific workflows.
- **Corporate finance vs valuation:** use `corporate-finance` for capital structure and cost of capital; use `valuation` for enterprise/equity value and DCF construction.
- **Equity markets vs investment vs portfolio management vs risk:** use `equity-markets` for individual security measures; `investment` for investment performance; `portfolio-management` for multi-asset weighting and attribution; `risk-management` for loss and stress measures.
- **Statistics vs probability vs quantitative analysis:** use `statistics` for sample summaries; `probability` for supported theoretical distributions; `quantitative-analysis` for combined simulation, regression, and numerical-analysis workflows.
- **Tax vs tax-related calculations in other domains:** select and configure the tax rule in `tax`; pass its explicit application into a consuming workflow. Other domains must not invent tax rates or jurisdiction policy.

### Folder documentation index

Every top-level folder below has its own guide:

- [`accounting/README.md`](src/core/accounting/README.md) — Choose this when the question is about accounting measurements or statement arithmetic using classifications and inputs already determined by the caller.
- [`algebra/README.md`](src/core/algebra/README.md) — Choose this for direct linear or quadratic equation solving and polynomial arithmetic, not for domain-specific financial models that already expose a named façade.
- [`arithmetic/README.md`](src/core/arithmetic/README.md) — Choose this for an isolated scalar operation such as powers, roots, logarithms, absolute values, or explicit rounding.
- [`basic-finance/README.md`](src/core/basic-finance/README.md) — Choose this when the problem is a general financial calculation or rate/growth conversion and does not yet require a specialized accounting, lending, pricing, or valuation workflow.
- [`business-finance/README.md`](src/core/business-finance/README.md) — Choose this for questions about how a business earns profit, the margin profile of its operations, break-even volume, cash conversion, or working-capital needs.
- [`calculus/README.md`](src/core/calculus/README.md) — Choose this when a model needs a numerical derivative, a numerical integral, or an area estimate from ordered data points.
- [`cash-flow/README.md`](src/core/cash-flow/README.md) — Choose this when a workflow needs a reusable, validated cash-flow representation before applying NPV, IRR, amortization, or valuation logic.
- [`combinatorics/README.md`](src/core/combinatorics/README.md) — Choose this when the business or research question asks how many possible arrangements or selections exist.
- [`corporate-finance/README.md`](src/core/corporate-finance/README.md) — Choose this for financing mix, cost of capital, capital structure, project cash-flow NPV, or debt-versus-equity funding comparisons.
- [`cost-accounting/README.md`](src/core/cost-accounting/README.md) — Choose this when a workflow needs to understand or allocate the cost of producing, purchasing, or delivering a product or service.
- [`curves/README.md`](src/core/curves/README.md) — Choose this when a domain needs repeatable lookup/interpolation across a one-dimensional set of known points.
- [`dates/README.md`](src/core/dates/README.md) — Choose this when time between contractual dates matters and must be calculated independently of local time zones or implicit calendar conventions.
- [`derivatives/README.md`](src/core/derivatives/README.md) — Choose this when the instrument itself is a derivative and the output is a theoretical contract price, payoff, volatility, Greek, or swap-leg value.
- [`equity-markets/README.md`](src/core/equity-markets/README.md) — Choose this when the unit of analysis is a share/security or listed equity and the task concerns its price, return, yield, volatility, beta, or market multiple.
- [`errors/README.md`](src/core/errors/README.md) — Use this when handling, surfacing, or testing a defined QuantiFi failure rather than relying on message text or generic exceptions.
- [`financial/README.md`](src/core/financial/README.md) — Agents maintaining a core financial calculation should inspect this folder when they need an existing safe monetary helper instead of duplicating currency-aware arithmetic.
- [`fixed-income/README.md`](src/core/fixed-income/README.md) — Choose this when the instrument is a bond or fixed-income cash-flow schedule and the task concerns price, yield, accrued interest, duration, or discounting.
- [`geometry/README.md`](src/core/geometry/README.md) — Choose this when the problem involves geometric dimensions, areas, perimeters, distances, midpoints, slopes, or simple volumes/surface areas.
- [`interpolation/README.md`](src/core/interpolation/README.md) — Choose this when a value between known ordered observations must be estimated under a defined interpolation rule.
- [`investment/README.md`](src/core/investment/README.md) — Choose this when measuring the performance or efficiency of an investment, portfolio, or invested-capital base over explicit periods.
- [`linear-algebra/README.md`](src/core/linear-algebra/README.md) — Choose this when a numerical workflow requires explicit matrix/vector operations or linear-system solutions.
- [`loans-credit/README.md`](src/core/loans-credit/README.md) — Choose this when the primary object is a loan, repayment schedule, borrower obligation, lending disclosure rate, or credit exposure.
- [`modeling/README.md`](src/core/modeling/README.md) — Choose this when a workflow needs explicit, reusable forecast assumptions and scenario variants before applying domain-specific formulas.
- [`number-theory/README.md`](src/core/number-theory/README.md) — Choose this for exact integer relationships or modular arithmetic rather than decimal financial calculations.
- [`numeric/README.md`](src/core/numeric/README.md) — Choose this when implementing a numeric boundary or financial formula and you need to preserve decimal precision, currency semantics, or resource limits.
- [`optimization/README.md`](src/core/optimization/README.md) — Choose this when one scalar decision variable must optimize a deterministic objective over a known closed interval.
- [`portfolio-management/README.md`](src/core/portfolio-management/README.md) — Choose this when the unit of analysis is a multi-asset portfolio and the task concerns weighting, allocation, portfolio risk, attribution, or benchmark-relative analysis.
- [`pricing/README.md`](src/core/pricing/README.md) — Choose this when the output is a selling price, discounted price, tiered price, tax-inclusive breakdown, or price/demand relationship.
- [`probability/README.md`](src/core/probability/README.md) — Choose this when a model requires the probability or density under a supported distribution, or a quantile/CDF calculation.
- [`quantitative-analysis/README.md`](src/core/quantitative-analysis/README.md) — Choose this when the workflow is an analytical model or research calculation that combines statistical data, simulation, regression, or numerical methods.
- [`rates/README.md`](src/core/rates/README.md) — Choose this when the question is about rate basis or converting a rate to a compatible compounding period before a domain calculation.
- [`risk-management/README.md`](src/core/risk-management/README.md) — Choose this when the question asks how much may be lost, how a portfolio/exposure responds to shocks, or how a risk forecast performs against observed outcomes.
- [`saas-economics/README.md`](src/core/saas-economics/README.md) — Choose this when the business model is recurring subscription revenue and the question concerns retention, recurring revenue quality, acquisition efficiency, or customer economics.
- [`solvers/README.md`](src/core/solvers/README.md) — Choose this when a scalar equation must be solved for a root over a known sign-changing interval.
- [`startup-finance/README.md`](src/core/startup-finance/README.md) — Choose this when the workflow concerns a startup's cash survival, hiring/spend forecast, runway, next funding need, or simple priced-equity round.
- [`statistics/README.md`](src/core/statistics/README.md) — Choose this when summarizing observed data or measuring the relationship, dispersion, or shape of numeric samples.
- [`tax/README.md`](src/core/tax/README.md) — Choose this when a financial workflow needs to calculate tax from a rule that the caller has explicitly selected and configured.
- [`time-value/README.md`](src/core/time-value/README.md) — Choose this when cash-flow timing and discounting are central, particularly for a stream of cash flows across periods or dates.
- [`trigonometry/README.md`](src/core/trigonometry/README.md) — Choose this when a calculation requires trigonometric functions or triangle side/angle relationships.
- [`types/README.md`](src/core/types/README.md) — Choose this when defining or consuming a shared numeric/financial input or result contract, rather than inventing a structurally similar local type.
- [`units/README.md`](src/core/units/README.md) — Choose this when numeric values represent physical or dimensional quantities and compatible-unit checks are necessary.
- [`utils/README.md`](src/core/utils/README.md) — Choose this when integrating or validating serialized QuantiFi payloads, creating supported reusable objects, inspecting untrusted payload structures, or migrating stored payload versions.
- [`validation/README.md`](src/core/validation/README.md) — Choose this when implementing a public boundary or domain helper that must consistently validate an amount, currency, scalar range, or period index.
- [`valuation/README.md`](src/core/valuation/README.md) — Choose this when the desired output is enterprise value, equity value, intrinsic per-share value, free cash flow, or a DCF/comparable-company sensitivity.


## Tests and validation

Use focused tests for each changed contract, including invalid and adversarial inputs where applicable. Keep expected-value/reference tests for numerical formulas.

Run from the repository root:

```sh
npm run typecheck
npm test
npm run build
npm run verify:package
npm run verify:architecture
npm run examples
npm run check
```

Run `npm run check` before considering a change release-ready. Report any command that could not be executed; do not describe unexecuted tests as passing.

## Change discipline

Keep pull requests scoped and reviewable. Include a concise summary, compatibility notes, verification output, and relevant documentation updates. Do not commit credentials, local environment files, generated build output, or unrelated changes.

## Formula catalogue maintenance

- The human-readable source of formula scope, IDs, conventions, and research traceability is `docs/FORMULA_CATALOG.md`.
- The machine-readable catalogue is generated by `scripts/generate-formula-catalog.mjs` into `src/core/catalog/formula-catalog.generated.ts`; do not edit generated output directly.
- After changing formula IDs, method JSDoc, public exports, or catalogue rows, run `npm run catalog:generate` and `npm run catalog:check`.
- The generator derives method signatures from the TypeScript compiler API and preserves unsupported/opaque types as adapter-required or unsupported. Never invent parameter schemas.
- Formula metadata is descriptive only. It must never contain executable functions or provide arbitrary method dispatch.
- Keep implementation and validation statuses separate. Do not promote formulas to validated without reviewed independent reference/invariant evidence.
- Add Vitest coverage for catalogue lookup, filter behavior, immutability, parser shorthand IDs, duplicate detection, and generated output consistency.

## Formula catalogue maintenance

- `docs/FORMULA_CATALOG.md` is the human-readable source for formula IDs, domain placement, descriptions, conventions, and research traceability.
- `scripts/generate-formula-catalog.mjs` generates `src/core/catalog/formula-catalog.generated.ts`; never edit generated output directly.
- After changing formula IDs, method JSDoc, public exports, or formula rows, run `npm run catalog:generate` and `npm run catalog:check`.
- The generator derives method signatures with the TypeScript compiler API. Unsupported/opaque types remain adapter-required or unsupported; do not invent parameter schemas.
- Formula metadata is descriptive only. It must never contain executable functions or provide arbitrary method dispatch.
- Keep implementation and validation statuses separate. Do not promote formulas to validated without reviewed independent reference/invariant evidence.
- Add Vitest coverage for catalogue lookup, filters, immutability, shorthand ID parsing, duplicate detection, and generator consistency.

## CLI architecture and maintenance

- The CLI is an adapter over the existing public QuantiFi API; do not copy or reimplement financial formulas in `src/cli.ts` or `src/cli-core/**`.
- Keep Commander parsing in `src/cli.ts`, runtime export discovery in `src/cli-core/catalog.ts`, argument parsing and runtime input hydration in `src/cli-core/arguments.ts`, and human/JSON formatting in `src/cli-core/output.ts`.
- Keep CLI runtime discovery aligned with the callable methods exposed by QuantiFi's public static façade and package-root exports.
- Reuse `QuantiFi.Catalog` for stable formula IDs, descriptions, parameter/return wire metadata, and implementation/validation status. Do not duplicate this formula metadata or treat catalogue references as an executable dispatch registry; calculations still invoke the corresponding public runtime API.
- Keep `--json` output as the original calculation return value, without a success envelope. In `both` mode, keep raw JSON on stdout and the human summary on stderr.
- Currency-bearing inputs must be hydrated as `MajikMoney` values. Do not introduce a CLI-specific money representation or currency conversion.
- Financial precision guidance must recommend decimal strings where exact decimal representation matters.
- Export `createProgram()` and `runProgram()` so Vitest can test the actual Commander parser without launching a second process.
- Add CLI tests under `test/cli.test.ts` and run `npm run test:cli` while developing CLI changes; the full `npm run check` remains the release gate.
- Keep the user-facing command syntax, executable names, input forms, output channels, and exit codes synchronized with `CLI_README.md`, `README.md`, and package metadata.
