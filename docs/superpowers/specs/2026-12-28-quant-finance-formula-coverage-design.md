# Quantitative Finance Formula Coverage and Stochastic Calculus Domain Design

**Date:** 2026-12-28  
**Status:** Deferred design proposal — domain scaffolds require separate API and phase approval; not part of Phase 11  
**Package:** `@thezelijah/quanti-fi`  
**Scope:** Formula coverage alignment before Phase 2 implementation

## Scope disposition

This design remains a proposal for a later, separately scoped domain-boundary phase. It is not a Phase 11 deliverable and neither empty facade should be added merely to satisfy a historical count target. Phase 11 prioritizes selected, executable formula gaps within the current 18 canonical domains. Existing geometric Brownian-motion simulation remains in QuantitativeAnalysis for now. A future StochasticCalculus proposal must specify actual stochastic-process contracts and independently validated methods; a future FundManagement proposal must specify NAV/unitization and caller-supplied fee terms including timing, fee base, hurdles, high-water marks, crystallization and class/allocation treatment. Keep the original scaffold plan unchecked until that separate scope is approved.

## 1. Intent

Before implementing Phase 2, QuantiFi must have a stable domain map for the requested quantitative-finance formulas. The existing 18 formula domains already cover most of the requested work, and the shared `statistics` and `probability` modules already provide some reusable primitives. The first architectural gap is a clear public home for continuous-time stochastic calculus: geometric Brownian motion, Itô's lemma, and martingale concepts. The expanded scope also reveals a separate boundary for fund-level NAV and fee-contract calculations, which should not be mixed into general investment-return metrics.

This design adds two formula domains, `StochasticCalculus` and `FundManagement`, bringing the package to 20 formula domains. It also makes the ownership and implementation status of the original 19 requested formulas explicit, and adds six quantitative-investing, hedge-strategy, leverage, and fund-economics topics to the domain map. Those six topics are a mixture of strategy categories, exposure models, and fee calculations; they are not all standalone formulas.

The objective is a coherent SDK API, not one independent implementation per requested formula or strategy concept. Shared calculations remain in `src/core/statistics`, `src/core/probability`, `src/core/linear-algebra`, and other canonical kernel modules; domain façades compose those primitives for financial use cases.

## 2. Goals

1. Map every requested formula to one canonical QuantiFi domain or shared-core primitive.
2. Add `StochasticCalculus` and `FundManagement` as the nineteenth and twentieth formula domains, each with its own static façade, source folder, barrel, and explicit package subpath.
3. Keep Bayesian probability, expected value, variance, correlation, and related generic methods in the existing shared probability/statistics modules.
4. Make Black–Scholes–Merton, risk-neutral pricing, put-call parity, CAPM, Sharpe, portfolio variance, Kelly, volatility targeting, parametric VaR, statistical-arbitrage research, investment leverage, long/short exposure, global-macro strategies, and hedge-fund fee economics explicit in the domain map and formula catalogue.
5. Align the design spec, formula catalogue, formula research, source register, implementation plan, roadmap, checklist, README, package exports, and package verifier.
6. Preserve phase ordering so stochastic calculus is available before continuous-time derivative-pricing methods depend on it.
7. Require every formula to have explicit units, timing, assumptions, numerical method, boundary behavior, references, tests, and public API ownership before it is marked implemented.

## 3. Non-goals

- Implement formula methods, strategy models, or fund-fee calculations in this documentation/domain-alignment change.
- Add separate `Statistics` or `Probability` formula domains. Their shared-core modules already exist and are the correct home for general-purpose primitives.
- Turn QuantiFi into a market-data provider, trading system, backtester, brokerage integration, portfolio optimizer-as-a-service, or investment adviser.
- Infer risk-free rates, expected returns, volatility forecasts, asset data, probabilities, distributions, or market conventions.
- Claim that finite sample paths can prove a continuous-time process is a martingale.
- Treat volatility annualization, volatility targeting, and volatility estimation as interchangeable.
- Treat a risk-neutral pricing formula as a claim that real-world expected returns equal the risk-free rate.
- Treat statistical arbitrage as guaranteed or risk-free arbitrage, or promise that historical/backtested results will persist.
- Add live market-data ingestion, broker connectivity, order execution, short-borrow sourcing, portfolio administration, custody, or investor onboarding to the calculation core.
- Treat 2 and 20 as a universal or default fee schedule, or infer high-water-mark, hurdle, crystallization, equalization, or investor-allocation terms not supplied by the caller.
- Treat quantitative funds, global macro, or long/short as one universal formula or one homogeneous strategy.

## 4. Approaches considered

### A. Keep 18 domains and put stochastic calculus inside QuantitativeAnalysis

**Advantages:** No new package subpath or façade; smallest package change.

**Trade-offs:** QuantitativeAnalysis would own statistical analysis, regression, Monte Carlo, optimization, and continuous-time stochastic calculus. This blurs a meaningful mathematical boundary and makes derivative-pricing dependencies less explicit.

### B. Add StochasticCalculus as domain 19 — selected

**Advantages:** Gives Brownian motion, Itô processes, geometric Brownian motion, Itô's lemma, and martingale concepts a coherent, discoverable public home. Derivatives can explicitly depend on stochastic-calculus primitives; QuantitativeAnalysis can continue to own statistics, probability applications, regression, simulation, and optimization.

**Trade-offs:** Requires updating the explicit package export map, root façade, package verifier, domain inventory, documentation, and scaffold tests.

**Decision:** B is retained from the original approved scope. The additional FundManagement domain (approach C, recommended below) is proposed to keep fund-level fee mechanics and NAV calculations separate from portfolio and investment-return mathematics.

### C. Add FundManagement as domain 20 — recommended for the expanded scope

**Advantages:** Gives fund-level economics a coherent home: NAV/unitization, management-fee accruals, performance or incentive fees, high-water marks, hurdle rates, crystallization, and net-of-fee investor returns. It can cover multiple fund vehicles and contractual fee structures rather than hard-coding hedge-fund conventions into Investment.

**Trade-offs:** Adds a second domain scaffold and another public import path, export, verifier entry, and documentation surface. Its first formula scope must remain limited to deterministic calculations based on caller-supplied fund terms; it is not fund administration or accounting compliance.

**Alternative considered:** Keep these calculations under Investment. That is smaller, but mixes investor return metrics with fund-level fee-contract mechanics, which have distinct bases, timing, investor/class allocation, and contractual rules.

**Recommendation:** Add FundManagement as the twentieth domain. The 18 existing domains remain unchanged; StochasticCalculus is domain 19 and FundManagement is domain 20.

## 5. Formula-to-domain ownership

The table distinguishes existing catalogue coverage from existing shared implementation. A formula mentioned in a domain's scope is not considered implemented until its domain API, JSDoc, tests, references, and package export are complete.

| Requested formula | Canonical owner | Current coverage | Design decision |
|---|---|---|---|
| Sharpe ratio | PortfolioManagement | Already named in Investment and PortfolioManagement catalogue scope; formula method remains planned | Make `PortfolioManagement.sharpeRatio` the canonical calculation. Broader Investment risk-adjusted-return methods reuse it rather than copy the formula. |
| Black–Scholes–Merton | Derivatives | Already in Derivatives catalogue/research; implementation remains planned | Explicit European call/put pricing methods; retain exercise-style and model assumptions. |
| Volatility scaling | PortfolioManagement, with RiskManagement limits | Volatility and annualization are covered; target-volatility scaling is not explicit | Add a target-volatility scale factor distinct from annualizing standard deviation. Require forecast window, sampling frequency, target, rebalance timing, and exposure/leverage bounds. |
| Bayes' theorem | QuantitativeAnalysis; shared core/probability | Probability module exists; Bayes updating is not implemented or explicit in the catalogue | Add discrete-event and finite-hypothesis prior/likelihood/posterior updates. Reject zero evidence probability and invalid/non-normalized probabilities. |
| Geometric Brownian motion | StochasticCalculus | Research notes mention GBM; no dedicated domain/public API | Add GBM process definition, closed-form solution, conditional moments, and explicit parameter/time conventions. Path simulation depends on deterministic random-number infrastructure and may be delivered with the quantitative simulation work. |
| Correlation | Shared core/statistics; used by QuantitativeAnalysis and PortfolioManagement | Pearson correlation is already implemented in `src/core/statistics`; catalogue scope already names it | Keep one canonical implementation. Specify sample/population context, return frequency, paired observations, and zero-variance behavior. |
| Portfolio variance | PortfolioManagement | Already named in PortfolioManagement catalogue scope; not implemented as a domain formula | Add (w^\top\Sigma w), validating dimensions, weight conventions, covariance units/frequency, and covariance-matrix properties. |
| Risk-neutral pricing | Derivatives | Implicit in BSM/binomial research; not explicit as a named API/catalogue formula | Add discounted expected payoff under an explicitly supplied risk-neutral measure/discounting model. Never infer the measure or risk-free curve. |
| Kelly criterion | PortfolioManagement | Not explicit in the current catalogue | Add constrained expected-log-growth allocation for supported finite-outcome inputs; document full Kelly, fractional Kelly, admissible fractions, and estimation sensitivity. |
| Put-call parity | Derivatives | Already explicitly named in Derivatives catalogue/research; implementation remains planned | Add European option parity with consistent spot/forward, discount, dividend/carry, expiry, and exercise assumptions. |
| Parametric VaR | RiskManagement | Already named in RiskManagement catalogue scope; implementation remains planned | Explicitly add the normal-parametric method, confidence level, horizon, P&L/loss sign convention, mean treatment, and scaling assumptions. Do not make normality a universal default for every VaR request. |
| Expected value | QuantitativeAnalysis; shared core/probability | Mean/variance utilities exist; probability-weighted expectation is not an explicit shared API | Add weighted discrete expectation with probability normalization and convergence/input constraints. Distinguish a distribution expectation from the sample arithmetic mean. |
| Itô's lemma | StochasticCalculus | No dedicated domain/API; only general stochastic-process scope exists | Add one-dimensional Itô process first, with a typed multidimensional extension only where the input representation and tests support it. State differentiability and process assumptions. |
| Present value | TimeValueOfMoney | Already explicitly in the TimeValueOfMoney catalogue scope; method implementation remains planned | Keep this as the canonical discounted-cash-flow/time-value formula. Preserve period-zero and date-based timing distinctions. |
| Log returns | QuantitativeAnalysis; consumed by EquityMarkets/PortfolioManagement | Equity return/volatility scope exists; log-return transform is not explicit | Add \,\(\ln(P_t/P_{t-1})\)\, for strictly positive, consistently adjusted observations. State corporate-action and timestamp alignment requirements. |
| CAPM | CorporateFinance; EquityMarkets supplies beta inputs | Already explicit in CorporateFinance research/catalogue | Keep cost-of-equity CAPM in CorporateFinance. Keep beta estimation in EquityMarkets/QuantitativeAnalysis as appropriate; match risk-free rate, market premium, currency, and period basis. |
| Martingale | StochasticCalculus | No dedicated domain/API; risk-neutral martingale relationship is implicit in derivatives research | Define the filtration/adaptation and integrability contract. Provide model/property-level operations and pricing invariants; do not claim finite observations prove a process is a martingale. |
| Variance | Shared core/statistics; used by QuantitativeAnalysis and PortfolioManagement | Population/sample variance is already implemented in `src/core/statistics`; catalogue coverage is broad | Keep one canonical primitive and explicitly distinguish population from sample estimators and return units. |
| OLS regression | QuantitativeAnalysis | Already named in QuantitativeAnalysis catalogue/research; implementation remains planned | Add ordinary least squares with an explicit intercept/weight policy, rank-deficiency handling, coefficients, fitted values, residuals, and regression diagnostics. Use numerically stable least-squares methods rather than explicitly inverting (X^\top X). |

## 6. StochasticCalculus domain boundary

**Public class:** `StochasticCalculus`  
**Source folder:** `src/core/stochastic-calculus/`  
**Public package path:** `@thezelijah/quanti-fi/stochastic-calculus`  
**Static façade reference:** `QuantiFi.StochasticCalculus`

The initial scaffold consists of:

```text
src/core/stochastic-calculus/
  index.ts
  stochastic-calculus.ts
```

The placeholder class has no formula methods. Its future implementation may be decomposed into focused modules for Brownian/Wiener processes, Itô processes, geometric Brownian motion, Itô's lemma, and martingales when the domain-specific implementation plan is authored.

### In scope

- Brownian/Wiener process concepts and deterministic process inputs.
- Itô process representation with drift and diffusion terms.
- Geometric Brownian motion and its analytical solution/moments.
- Itô's lemma for supported scalar and, when designed/tested, multidimensional Itô processes.
- Martingale definitions, conditional-expectation relationships, and model-level martingale invariants.
- Mathematical contracts that the Derivatives domain needs for continuous-time pricing.

### Out of scope for the initial domain

- General-purpose stochastic integration engines for arbitrary user-defined integrands.
- A universal SDE solver suite, jump-diffusion library, Levy processes, local/stochastic volatility models, or measure-change engine unless a later design explicitly requires them.
- Treating sampled simulations as a proof of continuous-time martingale properties.
- Market calibration or live parameter estimation.

### Mathematical and numerical boundaries

- Process time is explicit and uses documented units (normally years for finance models); no implicit clock or locale is read.
- Drift, volatility, rates, and time basis must be dimensionally consistent.
- GBM's lognormal solution assumes its stated constant-parameter process; it is not asserted to describe all asset returns.
- Simulation uses reproducible random-number sources and is kept separate from exact monetary arithmetic. Do not model random paths with JavaScript `Math.random()` if seeded reproducibility is required.
- Monetary outputs use MajikMoney only at documented currency boundaries; stochastic state variables, returns, and probabilities are scalar Decimal or documented numerical arrays.
- Risk-neutral valuation is a Derivatives responsibility; StochasticCalculus provides the process and martingale mathematics it consumes.

## 7. Formula-specific conventions and safeguards

### Sharpe ratio

Use periodic portfolio return less a matched periodic risk-free return divided by the standard deviation of periodic excess returns. Return frequency, currency, nominal/real basis, and annualization must be explicit. The common square-root-of-time annualization is a convention with assumptions; it is not an unconditional identity.

### Volatility scaling

Keep these separate:

1. **Annualization:** converting a period volatility estimate into a stated annual basis.
2. **Target-volatility scaling:** deriving an exposure multiplier from target volatility divided by a supplied forecast/estimate of volatility, then applying caller-specified exposure and leverage bounds.

A scaling factor does not guarantee realized future volatility will equal the target.

### Kelly criterion

The general objective is to maximize expected log wealth subject to explicit feasible allocation constraints. The binary fixed-odds formula is a special case, not the only supported formulation. Fractional Kelly must be an explicit caller choice; the library must not silently damp or cap the result. Inputs are assumptions, not forecasts, and QuantiFi must not recommend that users deploy a calculated allocation.

### Bayesian update and expected value

Bayes updates require valid prior probabilities, likelihoods, and positive evidence probability. A finite-hypothesis update can be supported first. Expected value is a probability-weighted expectation, not an unweighted sample mean. Continuous posterior inference/integration remains a later extension unless separately designed.

### Parametric VaR

Define whether the input is a return or loss distribution, the tail convention, the confidence level, the horizon, and the scaling assumption. The initial parametric method is explicitly normal-parametric. Historical and simulation-based VaR remain separate methods.

### Martingale and risk-neutral pricing

A martingale is a process relative to a filtration and probability measure, with integrability and conditional-expectation conditions. A finite path cannot prove the mathematical property. Risk-neutral pricing uses the chosen model's discounted expected payoff under a specified risk-neutral measure; the SDK must not infer a measure, discount curve, or market input.

## 8. Phase placement

| Phase | Domains | Requested formula coverage to make explicit |
|---|---|---|
| Phase 2 | BasicFinance, TimeValueOfMoney | Present value and discounting conventions |
| Phase 5 | CorporateFinance | CAPM cost of equity |
| Phase 6 | Investment, EquityMarkets, Valuation, FundManagement | Equity return/volatility inputs, fund NAV/fee/net-return mechanics, and the Investment risk-adjusted-return relationship; canonical Sharpe method remains in PortfolioManagement |
| Phase 7 | **StochasticCalculus**, FixedIncome, Derivatives | GBM, Itô's lemma, martingales, risk-neutral pricing, Black–Scholes–Merton, put-call parity |
| Phase 8 | QuantitativeAnalysis, PortfolioManagement, RiskManagement | Bayes, expected value, log returns, OLS, correlation/variance applications, statistical-arbitrage research, long/short construction, portfolio variance, Sharpe, volatility scaling, Kelly, investment leverage, parametric VaR; global-macro research signals integrate with Investment |

Phase 7 must deliver the required stochastic-calculus contracts before or together with any Derivatives formula that depends on them. FundManagement's scaffold is included in the domain-alignment work, while its NAV and fee formulas are designed and implemented after the relevant Investment return foundations. The domain scaffolding/export may be introduced during this formula-coverage alignment, but this is not implementation of the mathematical formulas.

## 9. Repository and documentation changes required after approval

1. Add `StochasticCalculus` and `FundManagement` placeholder classes and barrels at `src/core/stochastic-calculus/` and `src/core/fund-management/`.
2. Add explicit `./stochastic-calculus` and `./fund-management` runtime/type/default entries in `package.json`.
3. Export both new classes through `src/core/index.ts`, `src/index.ts`, and `QuantiFi.StochasticCalculus` / `QuantiFi.FundManagement` in `src/quanti-fi.ts`.
4. Extend `scripts/verify-package.mjs` and public API tests to require both new root exports and package subpaths.
5. Update the canonical domain count and formula ownership table in `docs/FORMULA_CATALOG.md`.
6. Update the architecture specification, `MASTERPLAN.md`, `ROADMAP.md`, and `CHECKLIST.md`.
7. Update `docs/research/FORMULA_RESEARCH.md` with the required definitions, equations, variables, assumptions, units, and review invariants.
8. Extend `docs/research/SOURCE_REGISTER.md` with stochastic calculus, Kelly, volatility-managed portfolios, Bayes, and expected-value references and update the domain/source map.
9. Update the main implementation plan to include the new domain in the correct dependency order and add acceptance tests for every requested formula.
10. Update README domain count, import examples, architecture summary, FundManagement/StochasticCalculus descriptions, and documentation links. Update any duplicate/redirect documentation index only if it contains a stale domain count.

No formula method is moved to `Implemented` by creating this scaffold. Formula statuses remain Planned until code, JSDoc, reference/boundary/invariant tests, and package exports are complete.

## 10. Acceptance criteria

- All 19 requested formulas have one canonical owner and a documented status.
- The 18 existing domains retain their responsibilities; StochasticCalculus and FundManagement are the only new formula domains, for 20 total.
- Generic statistical/probability implementations remain in shared core and are not duplicated in domain modules.
- Derivatives explicitly depends on the supported stochastic-calculus interfaces for continuous-time methods.
- Both new domains have explicit public subpaths and the same root/static façade export conventions as the existing domains.
- Package verification and public API tests include the new subpath/class.
- Formula research and source register include each new/expanded formula scope and its assumptions.
- The roadmap/checklist distinguish scaffold availability from formula implementation and validation.
- No formula is claimed to be implemented or validated by this design-only step.

## 11. References informing the scope

- Steven E. Shreve, *Stochastic Calculus for Finance II: Continuous-Time Models* (2004), [Springer](https://link.springer.com/book/9780387401010): Brownian motion, continuous-time stochastic calculus, martingales, risk-neutral pricing, and related derivative models.
- J. L. Kelly Jr. (1956), *A New Interpretation of Information Rate*, [DOI](https://doi.org/10.1002/j.1538-7305.1956.tb03809.x): expected-log-growth foundation for the Kelly criterion.
- Alan Moreira and Tyler Muir (2017), *Volatility-Managed Portfolios*, [DOI](https://doi.org/10.1111/jofi.12513): volatility-managed exposure as a distinct portfolio strategy and its empirical assumptions.
- Siegrist, *Probability, Mathematical Statistics, and Stochastic Processes*, [LibreTexts](https://stats.libretexts.org/Bookshelves/Probability_Theory/Probability_Mathematical_Statistics_and_Stochastic_Processes): Bayes' theorem, expectation, conditional expectation, and distribution foundations.
- Existing source register references remain applicable for Sharpe, CAPM, Markowitz portfolio variance, OLS, normal-parametric risk, and Black–Scholes–Merton.

The detailed source identifiers and source limitations are to be added to `docs/research/SOURCE_REGISTER.md` during the approved documentation update.

---

## Addendum — Quantitative strategies, leverage, and fund economics

**Status:** Approved scope expansion to the proposed design; this addendum supersedes any earlier statement that StochasticCalculus is the only new domain.

The six requested topics map as follows:

| Topic | Canonical owner | Coverage decision |
|---|---|---|
| Statistical arbitrage | QuantitativeAnalysis; PortfolioManagement and RiskManagement consume its outputs | Add residual/spread analysis, pairs and relative-value research, cointegration and mean-reversion diagnostics, PCA/regression-based signals, and standardized spread metrics. PortfolioManagement owns position sizing and market-neutral constraints; RiskManagement owns leverage, liquidity, concentration, turnover, and stress exposures. This is statistical strategy research, not risk-free arbitrage or guaranteed performance. |
| Leverage | CorporateFinance for corporate leverage; RiskManagement for portfolio/fund leverage; PortfolioManagement for positions | CorporateFinance already covers financial leverage and capital structure. Explicitly add investment leverage measures such as gross/net exposure and leverage, financing and margin assumptions, collateral sensitivity, and exposure limits. Keep corporate debt/equity leverage distinct from long/short portfolio leverage. |
| Global macro | Investment; QuantitativeAnalysis provides analytical methods | Add global macro as a strategy/mandate category that may express views across rates, fixed income, FX, equity indices, commodities, and derivatives. Instrument formulas remain in their existing domains. Macro data, forecasts, and discretionary investment decisions are supplied by callers, not inferred by the SDK. |
| Long and short | PortfolioManagement; RiskManagement covers short-side risks | Add long/short portfolio construction, long and short exposures, gross and net exposure, beta/market neutrality, and combined return attribution. Explicitly model borrow cost, manufactured dividends, financing, margin, recall/buy-in, squeeze, and liquidity effects when requested. No broker, locate, or execution integration. |
| Two and twenty | FundManagement | Add configurable management-fee and performance/incentive-fee methods, with explicit fee base, accrual interval, day-count, deduction order, performance basis, high-water mark, hard/soft hurdle, catch-up, and crystallization. 2% plus 20% is an example schedule only; never use it as an SDK default. |
| Quantitative funds | FundManagement for fund-level structure/metrics; Investment for strategy taxonomy; QuantitativeAnalysis and PortfolioManagement for models | Add quantitative/systematic fund mandate metadata and supported fund-level NAV, fee, and net-performance calculations. Statistical arbitrage, global macro, and long/short are possible strategy categories, not synonyms for quantitative funds. No data ingestion, automated research, backtesting platform, or trading system. |

### FundManagement domain

- **Public class:** `FundManagement`.
- **Source folder:** `src/core/fund-management/` with `index.ts` and `fund-management.ts`.
- **Package path:** `@thezelijah/quanti-fi/fund-management`.
- **Static façade:** `QuantiFi.FundManagement`.
- **Initial scope:** fund NAV and NAV per unit/share class from caller-valued assets/liabilities and units; management-fee accrual using an explicit NAV/AUM basis, rate, interval, and day-count; performance/incentive fees with separately modelled hurdles, high-water marks, catch-up, crystallization, and fee deduction order; gross-to-net fund performance where fee terms are explicit; fund mandate/strategy metadata.
- **Out of scope:** legal fund formation, offering documents, regulatory reporting, tax allocations, fund accounting compliance, transfer agency, custody, capital calls, redemption processing, investor onboarding, broker connectivity, trading, and strategy execution.

### Fund-fee invariants

- Management fees and performance fees are separate calculations; either may exist without the other.
- The fee rate, fee base, accrual timing, day-count, crystallization frequency, and order of deductions are explicit.
- A hurdle and a high-water mark are separate conditions. Hurdles must specify hard/soft treatment and applicable return basis.
- Catch-up, equalization, and investor/share-class allocation require separate contractual inputs and formula variants.
- `2 and 20` is descriptive shorthand, not a legal standard, recommendation, or default rate. The applicable agreement controls.

### Strategy and exposure invariants

- Statistical-arbitrage methods may identify historical/statistical relationships; they do not certify riskless arbitrage or future profitability.
- Long exposure, short exposure, gross exposure, net exposure, beta neutrality, and leverage are separately named quantities.
- Corporate financial leverage remains under CorporateFinance; investment/fund leverage and its market-risk consequences are under RiskManagement.
- Global macro and quantitative fund are strategy/mandate classifications, not standalone equations.
- Portfolio and fund calculations consume explicit observations, prices, borrow assumptions, macro scenarios, and terms; QuantiFi does not fetch or estimate them implicitly.

### Phase placement updates

- **Phase 6:** add FundManagement after the relevant Investment return foundations; deliver fund NAV, management-fee and incentive-fee methods only after fee contracts and NAV conventions are specified.
- **Phase 8:** QuantitativeAnalysis owns statistical-arbitrage research methods; PortfolioManagement owns long/short construction and volatility/risk-adjusted sizing; RiskManagement owns investment leverage and short-side exposure controls.
- **Cross-domain:** Investment owns global-macro and quantitative-strategy classification; fixed-income, equity, derivative, and currency-related calculations remain in their instrument domains.

### Source register additions planned

- **S42:** Marco Avellaneda and Jeong-Hyun Lee (2010), *Statistical Arbitrage in the US Equities Market*, `https://doi.org/10.1080/14697680903124632` — original research on PCA/ETF regression, residual mean reversion, and market-neutral statistical-arbitrage strategies.
- **S43:** CFA Institute (2026), *Hedge Funds* and *Hedge Fund Strategies*, `https://www.cfainstitute.org/insights/professional-learning/refresher-readings/2026/hedge-funds-l1` and `https://www.cfainstitute.org/insights/professional-learning/refresher-readings/2026/hedge-fund-strategies` — professional educational material for hedge-fund vehicles, strategy categories, leverage, long/short, and global macro.
- **S44:** Jan Obłój and Paolo Guasoni, *The Incentives of Hedge Fund Fees and High-Water Marks*, `https://oxford-man.ox.ac.uk/wp-content/uploads/2020/05/The-Incentives-of-Hedge-Fund-Fees-and-High-Water-Marks.pdf` — academic model of performance fees, high-water marks, and management fees; its assumptions are not a universal contract.
- **S45:** CFA Institute Research Foundation (2018), *Alternative Investments: A Primer for Investment Professionals*, `https://www.cfainstitute.org/sites/default/files/-/media/documents/book/rf-publication/2018/rf-v2018-n1-1.pdf` — institutional background on hedge-fund terms, performance fees, and strategy taxonomy.

The final formula catalogue, research guide, source register, architecture documentation, implementation plan, README, package export map, root façade, and package verifier must all reflect **20 formula domains**: the original 18 plus StochasticCalculus and FundManagement. The six new topics must be represented as strategy, exposure, and fee-model coverage as appropriate, not inflated into six additional domains.
