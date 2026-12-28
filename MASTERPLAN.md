# QuantiFi Masterplan

**Package:** @thezelijah/quanti-fi  
**Status:** Phases 0–11, including all 18 financial domains, universal mathematical families, and selected professional formula additions, are merged to `main`. Phase 12 consumer examples, end-to-end integration tests, and dependency-direction checks are authored on `feat/phase-12-cross-domain-model-integration`; run `npm run check` before merge.

## Mission

QuantiFi is the universal mathematical and calculation foundation for the Majikah ecosystem. It centralizes reusable, accurate, documented mathematical primitives and formula families so current and future industry-focused SDKs do not maintain subtly different implementations of arithmetic, units, statistics, probability, linear algebra, numerical methods, measurement, finance, or other common calculations.

The current 18 financial domains are the first professional formula collection built on the universal foundation. Industry engines own application workflows, mutable business state, external data and policy; they consume QuantiFi rather than becoming dependencies of it. QuantiFi is not a ledger, data provider, tax filing service, brokerage integration, or investment adviser.

## Product goals

- One cohesive, tree-shakeable TypeScript ESM package with explicit subpath exports.
- A universal mathematical foundation with reusable formula families and explicit public foundation subpaths.
- Eighteen current financial formula domains, each represented by a static class façade and independent public import path; future industry-neutral and specialist formula families are added by governed catalogue phases.
- Shared pure primitives under src/core; domains delegate rather than duplicate algorithms.
- MajikMoney is the only currency-bearing public abstraction.
- decimal.js provides scalar precision using an isolated context.
- Strict types, deterministic errors, and comprehensive public JSDoc.
- Each implemented formula is traceable to catalogue IDs, source references, conventions, and tests.
- Tax is a reusable cross-cutting capability, not a global tax mode or nineteenth formula domain.
- Phase 1.5 provides immutable TaxProfile and TaxContext objects, versioned percentage/progressive rules, deterministic effective-date resolution, and explicit per-call TaxApplication calculations.
- Phase 2 implements the BasicFinance and TimeValueOfMoney formula families through static façades, reusing the shared MajikMoney/Decimal, cash-flow, day-count, rate, and root-solving primitives.

## Architectural decisions

### Package shape

The package exposes root, 18 explicit financial-domain subpaths, explicit reusable foundation subpaths (numeric, statistics, probability, linear algebra, solvers, units, calculus, interpolation, optimization, curves, dates, rates, cash-flow and modeling), general mathematics subpaths (arithmetic, algebra, combinatorics, number theory, geometry and trigonometry), /tax, and /utils. Wildcard exports are not used. Package verification checks runtime JavaScript and declaration files. The QuantiFi static namespace exposes readonly references to foundation namespaces and all existing domain façades.

### Money and precision

- Currency values use MajikMoney; no competing Money class.
- Rates, ratios, yields, probabilities, and scalar results use Decimal unless a numerical algorithm explicitly documents binary64.
- High-precision calculations use major-unit decimal strings and retain Decimal intermediates until documented currency output boundaries.
- No implicit currency conversion or mixed-currency aggregation.
- QuantiFi's own Decimal constructor is cloned and configured independently; QuantiFi does not call Decimal.set.

### Tax configuration

- Immutable TaxProfile + reusable TaxContext + explicit per-call TaxApplication.
- Caller-owned, versioned rules with deterministic explicit effective-date resolution and rejection of duplicate/overlapping versions.
- Defensive profile snapshots and copy-on-write rule/metadata updates.
- Percentage and progressive marginal calculations with per-call calculation overrides.
- MajikMoney currency-bearing bases/thresholds/amounts; isolated Decimal rates and intermediates.
- Treatment metadata is descriptive and does not decide taxable base or inclusive/exclusive price semantics.
- No inferred current date, location, jurisdiction, or statutory rates.
- Tax-aware formulas explicitly choose a rule and taxable base; unrelated formulas remain tax-free.
- Initial rule models: percentage and progressive marginal rules.
- No global initialization, embedded law database, tax filing, or compliance claim.

### Dependency boundaries

- Shared algorithms live in the lowest sensible src/core module.
- Domain dependencies are one-way; shared math does not hide behind circular imports.
- Higher-level Majikah SDKs may depend on QuantiFi; QuantiFi does not depend on them.
- Majik Invoice integration is a future adapter, not a core dependency.

## Universal mathematical architecture

### Layer model
1. Numerical primitives: isolated Decimal, normalization, validation, typed errors, and MajikMoney currency adapters.
2. Universal mathematical foundations: units/dimensions, calculus, interpolation, curves, statistics, probability, linear algebra, solvers and optimization.
3. Reusable formula families: broadly reusable mathematical formula collections governed by the formula catalogue.
4. Professional/industry formula domains: the current 18 financial domains and future specialized formula families where reusable.
5. Separate industry engines: application workflows, persistent state, external data and policy. These may depend on QuantiFi; QuantiFi must not depend on them.

### Dependency rules
- Dependencies flow from higher layers to lower layers only.
- Shared mathematical functions live in the lowest sensible module and are not duplicated in domain façades.
- Domain APIs may retain compatibility wrappers that delegate to shared mathematical functions.
- Public package exports are explicit and stable; consumers should not deep-import internal implementation paths.
- Unit/dimensional calculations are separate from currency. MajikMoney remains the only currency-bearing abstraction.
- QuantiFi remains one universal package; a separate general-purpose math package is not introduced.

### Formula maturity
Every formula family is planned across Foundational, Operational, Analytical, and Advanced/Specialized maturity levels. These are planning categories, not a declaration that every professional discipline or industry is fully implemented. The professional coverage matrix records present, partial and missing areas and must be kept aligned with formula-catalogue evidence.

## Phase 5 domain boundaries

### Startup finance
- Burn is based on caller-selected cash inflows/outflows; the SDK does not infer whether capex, taxes, financing or one-time flows belong in a burn definition.
- Constant-burn runway and forecast-based runway are separate. Forecast periods are caller-defined; a reserve threshold is explicit; funding need is the maximum cumulative reserve shortfall within the horizon.
- Simple priced-round dilution uses caller-supplied pre-money valuation, investment and fully diluted existing shares. It does not model SAFEs, convertible notes, option/warrant conversion, preferences, or pool top-ups.

### SaaS economics
- MRR is normalized from recurring contract amounts and month-based billing intervals, with a declared recurring-discount basis. One-time, tax, usage and delinquency handling are caller-owned.
- Annualized run-rate ARR (12 × MRR) is distinct from annual recurring contract value.
- GRR uses opening-cohort MRR less contraction/churn and excludes expansion; NRR includes only explicit expansion/reactivation/contraction/churn movements. New customers do not enter the opening cohort.
- Simple churn-ratio LTV is an explicitly approximate steady-state metric; discounted cohort LTV uses per-period contribution, survival, and discount assumptions.

### Corporate finance
- CAPM basis and beta estimation are caller-owned and must be consistent.
- WACC weights use market-value debt, equity, and optional preferred equity and must sum to one. After-tax debt cost requires an explicit no-tax, scalar rate, or TaxApplication over taxable income before the interest deduction.
- Hamada beta transformations are assumption-driven approximations. Project NPV has an explicit period-zero cash flow and periodic discount rate.
- No statutory tax rate, interest deductibility, financing recommendation, or market data is inferred.

## Phase 6 domain boundaries

### Investment
- CAGR delegates to BasicFinance.cagr rather than duplicating the shared formula. HPR/ROI includes ending value and distributions relative to positive beginning capital; ROIC/ROE/ROA use caller-defined period results and positive average capital bases.
- TWR geometrically links caller-calculated sub-period returns. MWR builds investor-perspective dated cash flows and uses the shared XIRR candidate scanner; contributions are negative, receipts/ending value positive, and all discovered roots remain visible.
- Risk-adjusted return methods use explicit periodic return series. Sharpe and information ratio use sample standard deviation; Treynor and Jensen alpha require caller beta; Sortino names its MAR and target downside denominator. No metric annualizes implicitly.

### Equity markets
- Market capitalization declares basic/diluted shares. EPS arithmetic accepts caller-prepared numerator and weighted-average shares; the diluted method does not infer convertible, option, or warrant adjustments.
- P/E declares trailing/forward and basic/diluted/adjusted basis. Dividend yield requires an already annualized dividend-per-share input and explicit trailing/forward basis.
- Historical volatility uses sample standard deviation of log returns. Square-root-of-time annualization requires explicit periods per year and documents its serial-correlation assumption. Historical beta uses sample covariance/benchmark variance for aligned caller-selected series.
- The domain does not fetch prices, normalize corporate actions, select benchmarks, or provide market data.

### Valuation
- NOPAT/FCFF requires non-negative EBIT and one explicit TaxApplication; the existing tax engine does not infer tax benefits on negative EBIT. FCFE assumes caller-supplied net income is already after tax.
- FCFF is discounted at an explicitly named WACC to produce enterprise value; FCFE is discounted at an explicitly named cost of equity to produce equity value. Forecasts cover periods 1..n and terminal value is measured at period n.
- Gordon-growth terminal value requires an explicit next-period cash flow and a discount rate greater than perpetual growth. Exit-multiple terminal value is separate. DDM uses per-share dividends and cost of equity.
- DCF sensitivity retains Decimal precision until currency output boundaries. Comparable multiple selection, metric normalization, forecast assumptions, and peer selection are caller-owned.
- EV-to-equity value is bridged through explicit cash, non-operating assets, debt, and other senior claims. Implied per-share value requires a basic/diluted share-count basis.

All Phase 6 currency values use MajikMoney. Scalar formulas use the isolated QuantiFi Decimal context. Market data, FX, accounting classification, tax, benchmarks, dates, terminal assumptions, and company selection are not inferred.

## Phase 7 domain boundaries

### FixedIncome
- Bond cash flows are generated only from caller-supplied coupon periods, payment dates, principal repayments, and day-count conventions. The library does not infer a frequency, calendar, business-day adjustment, holiday, stub, amortization, or payment lag.
- Accrued interest uses an explicit accrual start, settlement date, notional, coupon rate, and shared day-count convention. Dirty price discounts only post-settlement positive cash flows; clean price is dirty price less caller-supplied accrued interest.
- Yield solving names clean vs. dirty quote basis, requires accrued interest for clean quotes, and returns a convergence flag, price residual, iteration count, and search bracket. YTM/YTC use caller-supplied cash-flow schedules; YTW evaluates explicit redemption scenarios and returns each candidate result.
- Yield compounding frequency and day-count convention are explicit. Yield solver bounds and tolerance are caller-configurable. No market-specific yield or settlement method is inferred.
- Duration and convexity are computed from discounted dated cash flows under the selected yield-compounding convention. DV01 is a first-order one-basis-point increase estimate, not a full curve-risk bucket decomposition.
- Discount curves are caller-supplied positive discount-factor nodes with strictly increasing maturities. Linear zero-rate, linear discount-factor, and log-linear discount-factor interpolation are supported. Extrapolation and curve bootstrapping are not inferred; dates are mapped using an explicit day-count convention.

### Derivatives
- Forward/futures pricing requires a positive spot, risk-free rate, maturity, and either continuous yield or known discrete distributions. Futures and forwards coincide under the deterministic-rate assumption. Discrete distribution dates/times and cash amounts are caller-owned.
- Black-Scholes-Merton models European options with positive spot/strike, constant annualized volatility, continuous risk-free rate and dividend yield, and positive time to maturity. Its normal CDF reuses the shared documented approximation; model outputs are theoretical, not executable quotes.
- BSM Greeks document vega and rho per 1.0 unit change and theta for calendar-time passage per year. Implied volatility returns bounded-solver convergence and model-price residuals; no volatility smile/surface or quote normalization is inferred.
- The CRR tree supports European and American exercise using caller-selected step count and explicit risk-free/dividend/volatility inputs. Its finite step result is model-dependent and is not a market calibration.
- Seeded Monte Carlo supports European vanilla options under risk-neutral GBM. It uses a non-zero unsigned 32-bit seed, 100–1,000,000 paths, deterministic Box-Muller normals, and optional antithetic variates. Each antithetic pair is one independent estimator observation when computing standard error. Path evolution and online statistics use binary64; price/standard-error outputs use MajikMoney and an unrounded Decimal standard-error diagnostic. A generic stochastic-process/Monte Carlo engine is deferred to Phase 8.
- Swap calculations require explicit period notionals, accrual fractions, discount factors, and floating fixings. Fixed/floating cash flows omit principal exchanges unless modeled by a separate supplied cash-flow schedule. Curve selection, collateral, payment lags, and conventions are caller-owned.

Phase 7 continues to use MajikMoney for currency-bearing values, the isolated QuantiFi Decimal context for scalar arithmetic, the shared normal-distribution approximation, and shared bisection root-finding. No market feed, execution service, collateral framework, clearing/margin calculation, or regulatory determination is included.

## Phase 8 quantitative analysis, portfolio management, and risk boundaries

### QuantitativeAnalysis
- Distribution support builds on the existing binomial, Poisson, normal-density, and approximate normal-CDF primitives, adding Bernoulli and lognormal density calculations plus a bounded standard-normal quantile.
- Seeded simulation uses xorshift32 uniform draws and Box-Muller normal draws. The generator is deterministic for a supplied seed and is not cryptographic randomness.
- Monte Carlo summaries report sample variance, standard error, and a caller-selected normal-approximation interval. Independence and the suitability of the interval are caller assumptions.
- Geometric Brownian motion returns terminal path outcomes for explicit drift, volatility, horizon, step count, path count, and seed. The process is a model choice, not an empirical claim about asset returns. Path evolution uses binary64; outputs are normalized into the isolated Decimal context.
- OLS uses column-pivoted modified Gram-Schmidt QR rather than explicitly forming normal equations. Rank-deficient designs fail with a typed error; coefficients retain input predictor ordering.
- Trapezoidal integration consumes ordered tabulated observations. Golden-section minimization assumes a unimodal objective over caller-supplied bounds and returns the final bracket and convergence status.

### PortfolioManagement
- Portfolio returns and expected returns use explicit, fully invested weights; weights are distinct from notional exposures.
- Covariance/correlation estimation consumes aligned asset return series and an explicit sample/population choice. Portfolio risk calculations validate square, symmetric, positive-semidefinite covariance matrices.
- Risk contribution reports marginal, component, and percentage contribution to volatility. Diversification ratio is restricted to long-only non-negative weights.
- Minimum-variance allocation uses projected gradient descent under a full-investment constraint and caller-supplied box bounds. Convergence diagnostics are returned; a non-converged result is not silently treated as optimal.
- The efficient-frontier helper samples constrained mean-variance utility optima at caller-supplied risk-aversion levels. It is not an exhaustive target-return frontier or a capital-allocation-line construction.

### RiskManagement
- Historical and simulation VaR use the empirical nearest-rank loss quantile and preserve distinct estimator labels. Simulation VaR consumes caller-supplied simulated losses; it does not generate market scenarios.
- Parametric VaR explicitly assumes normally distributed monetary losses and uses the shared approximate normal CDF inverse.
- Empirical expected shortfall uses the quantile-integral definition and fractional empirical mass at the VaR boundary, including for discrete samples with repeated values.
- Drawdown consumes positive, same-currency wealth observations. Downside deviation requires an explicit minimum acceptable return and does not annualize.
- Sensitivity, stress, and scenario calculations use caller-supplied monetary P&L exposures per full factor-unit change and explicit decimal shocks. They are first-order linear approximations, not nonlinear instrument revaluation.
- Market data, portfolio holdings reconstruction, stress scenario design, Basel capital treatment, liquidity horizons, collateral, and regulatory determinations remain outside the SDK.

Phase 8 continues to use MajikMoney for all monetary inputs and outputs, the isolated QuantiFi Decimal context for scalar calculations, and existing shared probability/statistics/solver primitives. No new dependency or CI workflow is introduced.

## Phase 9 universal mathematical foundations boundaries

- QuantiFi is the universal/root mathematical SDK for the Majikah ecosystem, not a finance-only library. The current financial formula domains are its first professional formula collection.
- New \`units\` APIs support explicit SI base dimensions and unit definitions, Decimal conversion scales, affine offsets, physical quantities, compatible arithmetic and derived dimensions. Currency remains exclusively MajikMoney.
- Numerical calculus uses five-point finite differences, composite trapezoid and Simpson 1/3 integration. Step sizes, bounds and interval counts are explicit.
- Interpolation uses explicit x/y knots, strict ordering, linear/log-linear methods and error/linear/flat extrapolation. Generic Curve delegates to those methods. FixedIncome-specific DiscountCurve behavior remains its current specialized adapter.
- Scalar optimization exposes bounded golden-section minimization/maximization with a final bracket and convergence diagnostics. The QuantitativeAnalysis method remains compatible and delegates.
- Statistics and probability are expanded in shared modules. QuantitativeAnalysis Bernoulli, lognormal, normal quantile and tabulated integration methods remain as compatibility facades that delegate to shared primitives.
- Vector/matrix functions use Decimal arithmetic and preserve non-mutation. Matrix rank uses a relative tolerance; Cholesky requires symmetric positive-definite input and rejects semidefinite matrices.
- Existing Decimal context, MajikMoney adapters, 18 financial domain APIs, tax design, root exports and existing subpaths are preserved.
- The new public foundations are available as explicit package subpaths and readonly QuantiFi namespace objects. Package verification covers runtime and declaration files for every path.
- Phase 9 does not implement every possible formula, physical unit, distribution, tensor, symbolic operation, differential equation, time series method, or domain-specific standard. Those remain governed by Phase 10/11 formula research and prioritization.
- No separate math package, new runtime dependency, CI workflow, market-data source or industry workflow engine is added.

Phase 9 source, public contracts, authored tests and architecture documentation are merged. Test execution, full validation and packed-package verification remain merge gates.

## Phase 10 general mathematical formula families

Phase 10 adds reusable mathematics that belongs in the universal SDK rather than in an industry-specific formula domain.

- `arithmetic` provides real absolute value, powers, roots, exponentials, natural/common/arbitrary-base logarithms and explicit rounding operations. Negative bases require integer exponents; logarithm arguments and bases follow real-domain constraints; (0^0) and zero to negative powers are rejected.
- `algebra` provides degenerate-aware real linear equation solving, real quadratic roots, and descending-coefficient polynomial evaluation/addition/subtraction/multiplication. Complex roots are deliberately outside this phase.
- `combinatorics` provides exact bigint factorials, permutations and combinations, with and without replacement. Work is bounded. The existing Probability `combinations` export remains a compatibility re-export of the same function.
- `number-theory` distinguishes signed truncating remainder from non-negative Euclidean modulo; it also provides exact bigint GCD/LCM, divisibility, congruences, modular exponentiation, and Decimal arithmetic/geometric sequences.
- `geometry` provides common circle, rectangle, triangle, cuboid, sphere and cylinder measurements plus planar distance, midpoint and slope. Length values must share a caller-selected unit; outputs inherit the corresponding area/volume unit.
- `trigonometry` provides explicit radians/degrees conversion, real circular trigonometric/inverse functions, atan2 and selected law-of-cosines/triangle-area formulae. Complex trigonometry is excluded.
- The existing `rates` subpath provides generic unit-rate and average-rate-of-change formulas alongside nominal/effective/periodic/continuous annual-rate conversions and compounding. Phase 10 extends the same namespace without duplicating its established financial conversion APIs.

The implementation uses QuantiFi's isolated Decimal context for real scalar formulas and bigint for exact integer counting/number theory. No currency abstraction is introduced; MajikMoney remains the only money type. Graph algorithms, tensor/vector calculus, symbolic algebra, complex numbers, and differential equations are deferred pending demonstrated cross-industry requirements.

Phase 10 source and tests are merged to `main`. Test execution, typecheck, build and packed-package verification remain required validation gates.

## Phase 11 professional and industry formula-domain completion

Phase 11 audits the existing 18 financial formula façades and extends only selected reusable professional formula gaps. It does not introduce new domain abstractions, choose business/accounting policy, maintain mutable ledgers, fetch market data, or claim standards or regulatory compliance.

### Selected formula additions

- **Accounting:** IAS 2 lower-of-cost-and-net-realisable-value measurement; IAS 36 recoverable amount, impairment and capped reversal (with goodwill exclusion); IAS 12 separate deferred-tax asset/liability measurement for caller-recognized temporary differences.
- **CostAccounting:** caller-ordered FIFO issue costing and periodic weighted-average inventory costing.
- **BusinessFinance:** DSO/DIO/DPO, cash-conversion cycle and period-level driver-based working-capital balances.
- **Investment:** three-factor DuPont decomposition of ROE.
- **EquityMarkets and Valuation:** P/B, P/S, EV/EBITDA and EV/revenue multiples under their appropriate domain owners.
- **PortfolioManagement:** single-period, long-only Brinson-Fachler allocation, selection and interaction attribution with reconciliation.
- **QuantitativeAnalysis:** rolling descriptive statistics and lagged autocorrelation for equally spaced observations.
- **RiskManagement:** zero-mean EWMA volatility with explicit initial variance/decay factor and Kupiec unconditional-coverage VaR backtesting.

### Explicit boundaries and deferrals

The phase records, but does not implement, full lease accounting, foreign-currency translation, consolidation, journals/period-close, standards-complete reporting, advanced deferred-tax recognition/offsetting, integrated three-statement budgeting, full IFRS 9 expected-credit-loss modelling, multi-period/long-short attribution, stochastic-volatility/jump models, parameter calibration, advanced nonlinear optimization and conditional/independence VaR backtesting. The separate pre-Phase 2 proposal for StochasticCalculus and FundManagement domain scaffolds is also deferred: the current Phase 11 scope does not add empty domain façades, and both boundaries require concrete public contracts and validated formula families before they warrant package subpaths. Those workflows require policy, richer contract/data models or numerical validation beyond a shared arithmetic SDK.

### Evidence and validation policy

Every added formula has a stable catalogue ID, public JSDoc, source references and focused tests. The source register adds S52–S58 and the professional coverage matrix records what remains incomplete. The existing 18 domain maturity marks are not promoted solely because methods were added. Focused test execution, full typecheck, build, package verification and packed-tarball import checks remain required; formulas remain Implemented, not Validated, until those gates and independent reference/invariant reviews are complete.

## Phase 12 — Cross-domain models and consumer integration

Phase 12 demonstrates composition using the existing public calculation contracts. It adds examples and integration coverage rather than introducing additional formula façades or application-specific mutable state.

### Consumer-side compositions

- **Finance/accounting:** CostAccounting COGS flows into Accounting statements and reconciliations; LoansAndCredit produces a payment schedule and total interest; StartupFinance forecasts reserve breaches and funding needs.
- **Commerce/product/service:** CostAccounting builds allocated unit cost; Pricing applies an explicit markup and sequential discounts; CostAccounting reconciles contribution and break-even economics.
- **Subscription/SaaS:** SaaSEconomics normalizes annual/monthly recurring items into MRR, forecasts sequential MRR movements, derives ARR run-rate, and composes CAC, LTV, and CAC payback.
- **Investment/quantitative:** Valuation discounts explicit FCFF and terminal value; FixedIncome generates dated coupon/principal cash flows and prices them; PortfolioManagement and RiskManagement calculate volatility, VaR, and drawdown.

The examples under `examples/` import QuantiFi through the package's public name and export map. Their assumptions, currencies, timing, classifications, discount rates, and risk inputs remain caller-owned. The examples are consumer integration patterns, not implementations of the separate Majik Product, Majik Service, or Majik Subscription engines.

### Dependency and money compatibility

QuantiFi remains a lower-level dependency. The Phase 12 architecture check scans package dependency sections and QuantiFi source imports for downstream Majik Product, Majik Service, and Majik Subscription packages. Integration tests compile and execute using the installed `@thezelijah/majik-money` type/runtime; the lockfile currently resolves Majik Money 2.2.0. Currency-bearing inputs continue to use MajikMoney, and no replacement money abstraction is introduced.

### Scope boundaries

Phase 12 does not add cross-SDK imports, product catalogs, order/subscription/customer persistence, inventory ledgers, accounting policy, market data, brokerage connectivity, or portfolio holdings. Actual industry engines own those workflows and depend on QuantiFi; examples only demonstrate the calculation boundary.

## Current financial formula domains

- BasicFinance — @thezelijah/quanti-fi/basic-finance
- TimeValueOfMoney — @thezelijah/quanti-fi/time-value
- LoansAndCredit — @thezelijah/quanti-fi/loans-credit
- Accounting — @thezelijah/quanti-fi/accounting
- BusinessFinance — @thezelijah/quanti-fi/business-finance
- Pricing — @thezelijah/quanti-fi/pricing
- CostAccounting — @thezelijah/quanti-fi/cost-accounting
- StartupFinance — @thezelijah/quanti-fi/startup-finance
- SaaSEconomics — @thezelijah/quanti-fi/saas-economics
- CorporateFinance — @thezelijah/quanti-fi/corporate-finance
- Valuation — @thezelijah/quanti-fi/valuation
- Investment — @thezelijah/quanti-fi/investment
- EquityMarkets — @thezelijah/quanti-fi/equity-markets
- FixedIncome — @thezelijah/quanti-fi/fixed-income
- Derivatives — @thezelijah/quanti-fi/derivatives
- PortfolioManagement — @thezelijah/quanti-fi/portfolio-management
- QuantitativeAnalysis — @thezelijah/quanti-fi/quantitative-analysis
- RiskManagement — @thezelijah/quanti-fi/risk-management

Tax is exposed separately through Tax, TaxProfile, TaxContext, TaxApplication, versioned TaxRule types, and typed calculation results. The engine supports caller-defined percentage and progressive marginal rules only; no statutory rates are bundled.

## Source structure

~~~text
src/
  index.ts
  quanti-fi.ts
  core/
    numeric/        isolated Decimal context and MajikMoney adapters
    arithmetic/     elementary real arithmetic, exponents and logarithms
    algebra/        real equations and polynomial operations
    combinatorics/  exact integer permutations, factorials and combinations
    number-theory/  divisibility, modular arithmetic and sequences
    geometry/       planar coordinates, planar shapes and solids
    trigonometry/   trigonometric functions and triangle relations
    validation/     numeric, period, currency and invariant checks
    errors/         typed QuantiFi errors
    types/          shared numeric and financial contracts
    dates/          date-only and day-count calculations
    units/          physical dimensions, unit definitions and quantities
    calculus/       numerical derivatives and integration
    interpolation/  linear and log-linear interpolation
    curves/         generic immutable scalar curves
    optimization/   bounded scalar optimization
    cash-flow/      signed cash flows and immutable series
    rates/          nominal/effective/periodic/continuous conversions
    solvers/        root finding and convergence diagnostics
    statistics/     descriptive statistics and paired-sample metrics
    probability/    reusable discrete and continuous distributions
    linear-algebra/ vector/matrix primitives and decompositions
    modeling/       periods, assumptions, forecasts and scenarios
    utils/          typed payloads, factories, inspection and migrations
    tax/            immutable tax profiles/contexts, versioned rules, resolver, and calculation engine
    financial/      internal shared MajikMoney aggregation and calculation helpers
    <18 formula domains>/
~~~

The shared mathematical layer is organized as pure, reusable primitives with explicit public foundation subpaths. All eighteen current financial formula domains have Phase 0–8 source implementations and public barrels. Phase 9 expands general-purpose units, calculus, interpolation, curves, optimization, statistics, probability and linear-algebra foundations without changing the current domain API. The 18 financial domains are one formula collection, not the boundary of QuantiFi.

## Phase 1 implementation boundaries

- Decimal precision is isolated from decimal.js global settings inside QuantiFi's own constructor.
- Currency conversion crosses the boundary through MajikMoney major-unit decimal strings, never a JavaScript number.
- Date-only values are timezone-neutral; rate basis, compounding frequency, and day-count convention remain explicit.
- Cash-flow series use one currency and one timeline type; period zero is retained.
- Solver APIs return convergence diagnostics rather than silently accepting a failed root.
- The normal CDF is explicitly approximate; callers must not interpret it as an exact tail probability.
- Payload migrations are caller-supplied pure functions; parsing never revives prototypes or executes payload content.
- Majik Money 2.2.0 currently calls Decimal.set during module initialization. QuantiFi clones its own Decimal constructor before loading that adapter, but the upstream import side effect can still alter the consumer's shared Decimal defaults; this remains a pre-release dependency concern.

## Delivery order

1. Repository/package foundation and the shared numerical kernel (Phases 0–1.5).
2. The current 18 financial formula domains (Phases 2–8).
3. Universal mathematical foundations and public calculation subpaths (Phase 9).
4. General mathematical formula catalogue expansion: arithmetic/algebra, geometry, trigonometry, discrete mathematics and additional reusable families (Phase 10).
5. Professional/industry formula-domain completion across the six coverage profiles and four maturity levels (Phase 11).
6. Cross-domain model composition and separate industry-engine integrations (Phase 12).
7. Full validation, API documentation, compatibility and release readiness (Phase 13).

See ROADMAP.md for phases and exit criteria, CHECKLIST.md for actionable completion status, and docs/FORMULA_CATALOG.md for formula-level scope.

## Phase 3 implementation boundaries

LoansAndCredit uses effective periodic rates for period-based loan schedules, rounds interest at each currency row boundary, and exposes both derived fully amortizing payments and caller-supplied contractual payment schedules. The derived final installment clears the rounded remaining balance; contractual-payment schedules preserve any residual as a balloon. Actual-date accrued interest requires an explicit day-count convention.

Nominal annual rate and effective annual rate are separate formulas. The US closed-end Regulation Z method is limited to consecutive equal-period payments and retains an explicit actuarial/US Rule method label; it does not infer amount financed or finance-charge treatment. Philippine BSP bank EIR solves dated borrower cash flows against caller-supplied net proceeds with an explicit day-count. Neither method is a universal APR calculation or a regulatory-compliance determination. The simplified PD × LGD × EAD method is an expected-loss approximation only, not a complete IFRS 9 ECL engine.

Accounting methods calculate from caller-classified monetary inputs. Depreciation/amortization methods apply explicit useful-life, residual-value, and production assumptions; accrual and recognition helpers perform arithmetic only. Financial statements calculate totals and reconciliation identities rather than deciding recognition, presentation, or standards compliance. QuantiFi does not claim IFRS, PFRS, or US GAAP compliance from these computations.

## Phase 4 implementation boundaries

BusinessFinance reports revenue/expense totals, profit and margin layers, contribution economics, break-even/target-profit quantities, operating leverage, and revenue/expense ratios. Tax-aware after-tax profit requires a caller-supplied taxable base and exactly one explicit TaxApplication.

Pricing keeps markup-on-cost distinct from margin-on-selling-price, compounds stacked discounts sequentially, and offers all-units and graduated volume tiers. Elasticity results preserve sign and use named point or midpoint/arc methods. Linear-demand revenue maximization is limited to Q = a − bP; value-based pricing requires explicit reference value and value-capture assumptions. Tax-added price composition requires a caller-selected rule explicitly marked additive; inclusive decomposition also requires a caller-supplied taxable base and an inclusive total that reconciles against the selected rule.

CostAccounting implements periodic COGS, explicit cost classification and behavior, single-product CVP, proportional overhead allocation, absorption costing, activity-based costing, standard-cost variance, and batch/unit/allocated unit cost. Allocation bases, activity drivers, relevant ranges, and standards are caller-owned assumptions. Currency rounding is reconciled at allocation boundaries.

All three domains use MajikMoney for currency values and QuantiFi Decimal intermediates. Tax calculations use the existing Tax engine; no statutory rate lookup or treatment is inferred. These methods are calculation utilities, not an inventory ledger or accounting compliance engine.

## Quality gates

A formula is not complete because a class exists or the code compiles. Each formula needs a catalogue ID, source references, equation and variable definitions, units/conventions/rounding, strict types, typed validation, reference/boundary/invariant tests, public JSDoc, and packed-package verification. Publication is blocked until npm run check and packed-package verification pass.

## Non-goals and anti-goals

- No live market-data acquisition or broker connectivity in the core.
- No payment processing, money movement, or ledger persistence.
- No tax filing or universal statutory compliance claim.
- No built-in jurisdiction rate defaults or implicit geolocation.
- No custom Money class or second currency library.
- No global Decimal settings or global tax initialization.
- No unverified formulas or silent convention choices.
- No placeholder class counted as implemented functionality.
