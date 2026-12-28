# Quantitative Finance Formula Coverage and Stochastic Calculus Domain Design

**Date:** 2026-12-28  
**Status:** Proposed design — awaiting owner approval  
**Package:** `@thezelijah/quanti-fi`  
**Scope:** Formula coverage alignment before Phase 2 implementation

## 1. Intent

Before implementing Phase 2, QuantiFi must have a stable domain map for the requested quantitative-finance formulas. The existing 18 formula domains already cover most of the requested work, and the shared `statistics` and `probability` modules already provide some reusable primitives. The main architectural gap is a clear public home for continuous-time stochastic calculus: geometric Brownian motion, Itô's lemma, and martingale concepts.

This design adds one formula domain, `StochasticCalculus`, making 19 formula domains. It also makes the ownership and implementation status of all 19 requested formulas explicit in the formula catalogue and project planning documents.

The objective is a coherent SDK API, not 19 independent copies of mathematics. Shared calculations remain in `src/core/statistics`, `src/core/probability`, `src/core/linear-algebra`, and other canonical kernel modules; domain façades compose those primitives for financial use cases.

## 2. Goals

1. Map every requested formula to one canonical QuantiFi domain or shared-core primitive.
2. Add `StochasticCalculus` as the nineteenth formula domain, with its own static façade, source folder, barrel, and explicit package subpath.
3. Keep Bayesian probability, expected value, variance, correlation, and related generic methods in the existing shared probability/statistics modules.
4. Make Black–Scholes–Merton, risk-neutral pricing, put-call parity, CAPM, Sharpe, portfolio variance, Kelly, volatility targeting, and parametric VaR explicit in the formula catalogue.
5. Align the design spec, formula catalogue, formula research, source register, implementation plan, roadmap, checklist, README, package exports, and package verifier.
6. Preserve phase ordering so stochastic calculus is available before continuous-time derivative-pricing methods depend on it.
7. Require every formula to have explicit units, timing, assumptions, numerical method, boundary behavior, references, tests, and public API ownership before it is marked implemented.

## 3. Non-goals

- Implement the 19 formulas in this documentation/domain-alignment change.
- Add separate `Statistics` or `Probability` formula domains. Their shared-core modules already exist and are the correct home for general-purpose primitives.
- Turn QuantiFi into a market-data provider, trading system, backtester, brokerage integration, portfolio optimizer-as-a-service, or investment adviser.
- Infer risk-free rates, expected returns, volatility forecasts, asset data, probabilities, distributions, or market conventions.
- Claim that finite sample paths can prove a continuous-time process is a martingale.
- Treat volatility annualization, volatility targeting, and volatility estimation as interchangeable.
- Treat a risk-neutral pricing formula as a claim that real-world expected returns equal the risk-free rate.

## 4. Approaches considered

### A. Keep 18 domains and put stochastic calculus inside QuantitativeAnalysis

**Advantages:** No new package subpath or façade; smallest package change.

**Trade-offs:** QuantitativeAnalysis would own statistical analysis, regression, Monte Carlo, optimization, and continuous-time stochastic calculus. This blurs a meaningful mathematical boundary and makes derivative-pricing dependencies less explicit.

### B. Add StochasticCalculus as domain 19 — selected

**Advantages:** Gives Brownian motion, Itô processes, geometric Brownian motion, Itô's lemma, and martingale concepts a coherent, discoverable public home. Derivatives can explicitly depend on stochastic-calculus primitives; QuantitativeAnalysis can continue to own statistics, probability applications, regression, simulation, and optimization.

**Trade-offs:** Requires updating the explicit package export map, root façade, package verifier, domain inventory, documentation, and scaffold tests.

**Decision:** Select B. This follows the requested rule to create a new domain when the existing domains do not provide a suitable boundary. The user's requested list leaves the implementation tools and API naming to the design; these are the proposed defaults.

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
| Phase 6 | Investment, EquityMarkets, Valuation | Equity return/volatility inputs and the Investment risk-adjusted-return relationship; canonical Sharpe method remains in PortfolioManagement |
| Phase 7 | **StochasticCalculus**, FixedIncome, Derivatives | GBM, Itô's lemma, martingales, risk-neutral pricing, Black–Scholes–Merton, put-call parity |
| Phase 8 | QuantitativeAnalysis, PortfolioManagement, RiskManagement | Bayes, expected value, log returns, OLS, correlation/variance applications, portfolio variance, Sharpe, volatility scaling, Kelly, parametric VaR |

Phase 7 must deliver the required stochastic-calculus contracts before or together with any Derivatives formula that depends on them. The domain scaffolding/export may be introduced during this formula-coverage alignment, but this is not implementation of the mathematical formulas.

## 9. Repository and documentation changes required after approval

1. Add `StochasticCalculus` placeholder class and barrel at `src/core/stochastic-calculus/`.
2. Add explicit `./stochastic-calculus` runtime/type/default entries in `package.json`.
3. Export the new class through `src/core/index.ts`, `src/index.ts`, and `QuantiFi.StochasticCalculus` in `src/quanti-fi.ts`.
4. Extend `scripts/verify-package.mjs` and public API tests to require the new root export and package subpath.
5. Update the canonical domain count and formula ownership table in `docs/FORMULA_CATALOG.md`.
6. Update the architecture specification, `MASTERPLAN.md`, `ROADMAP.md`, and `CHECKLIST.md`.
7. Update `docs/research/FORMULA_RESEARCH.md` with the required definitions, equations, variables, assumptions, units, and review invariants.
8. Extend `docs/research/SOURCE_REGISTER.md` with stochastic calculus, Kelly, volatility-managed portfolios, Bayes, and expected-value references and update the domain/source map.
9. Update the main implementation plan to include the new domain in the correct dependency order and add acceptance tests for every requested formula.
10. Update README domain count, import examples, architecture summary, and documentation links. Update any duplicate/redirect documentation index only if it contains a stale domain count.

No formula method is moved to `Implemented` by creating this scaffold. Formula statuses remain Planned until code, JSDoc, reference/boundary/invariant tests, and package exports are complete.

## 10. Acceptance criteria

- All 19 requested formulas have one canonical owner and a documented status.
- The 18 existing domains retain their responsibilities; StochasticCalculus is the only new formula domain.
- Generic statistical/probability implementations remain in shared core and are not duplicated in domain modules.
- Derivatives explicitly depends on the supported stochastic-calculus interfaces for continuous-time methods.
- The new domain has an explicit public subpath and the same root/static façade export conventions as the existing domains.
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
