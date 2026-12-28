# Phase 8 Design — Quantitative Analysis, Portfolio Management, and Risk

**Date:** 2026-12-29  
**Package:** @thezelijah/quanti-fi  
**Domains:** QuantitativeAnalysis, PortfolioManagement, RiskManagement  
**Status:** Implemented on feature branch; validation pending.

## Goals

Complete the final three formula-domain implementations using the shared QuantiFi kernel. Each domain exposes a documented static API with immutable typed inputs/results, explicit conventions, deterministic behavior where a seed is supplied, numerical diagnostics, and independent reference/boundary tests.

Money-bearing values continue to use MajikMoney. Scalar formula values use the isolated QuantiFi Decimal context. Binary64 is confined to the high-throughput GBM path evolution; its seed, process assumptions, path/step count, and output normalization are explicit.

## QuantitativeAnalysis

### Distribution and quantile methods
- Bernoulli mass and lognormal density use explicit distribution parameters.
- Normal density and CDF delegate to the shared probability module. Standard-normal quantile uses the shared approximate CDF and bounded bisection.
- The shared binomial, Poisson, normal density, and normal CDF primitives remain the sole implementation for those existing formulas; this phase does not add duplicate probability helpers.

### Randomness and simulation
- xorshift32 generates reproducible uniform draws in (0, 1). Box-Muller transforms them into standard-normal draws.
- These are deterministic simulation PRNGs, not cryptographic random generators. A non-zero unsigned 32-bit seed is mandatory.
- Monte Carlo estimation accepts independent numeric observations and reports arithmetic mean, unbiased sample variance, standard error, and a caller-selected normal-approximation interval. Independence and suitability of the normal interval are assumptions.
- Geometric Brownian motion simulates terminal values from explicit initial value, annual drift, annual volatility, horizon, step count, path count, seed, and optional antithetic variates. It does not infer whether GBM is an appropriate return model. Path evolution uses binary64, bounded total work, and Decimal-normalized outputs.

### Regression and numerical methods
- OLS uses column-pivoted modified Gram-Schmidt QR rather than normal equations. It includes an optional intercept, rejects rank deficiency, and returns coefficients in caller predictor order plus fitted values, residuals, R-squared, adjusted R-squared, residual standard error, and degrees of freedom.
- Trapezoidal integration accepts strictly increasing tabulated x/y observations.
- Golden-section minimization accepts a scalar objective callback and finite bracket, assumes unimodality, and returns the final bracket and convergence status.

## PortfolioManagement

- Portfolio weights are explicit and must sum to one. Return observations are supplied as one aligned time series per asset.
- Expected return is the weighted sum of asset expected returns. Covariance/correlation matrices are estimated from aligned return observations; covariance offers sample or population estimation.
- Portfolio variance is w'Σw and volatility is its square root. Covariance matrices used by portfolio risk/optimization must be square, symmetric, and positive semidefinite.
- Tracking error uses sample standard deviation of aligned active returns. Beta uses sample portfolio/benchmark covariance divided by sample benchmark variance.
- Risk contribution returns marginal, component, and percentage contribution to portfolio volatility. Diversification ratio uses long-only, non-negative weights.
- Minimum-variance allocation uses projected gradient descent under full investment and caller-supplied box bounds. The solver reports convergence and iterations rather than implying that every bounded run converged.
- The frontier method samples constrained mean-variance utility optima at caller-supplied non-negative risk-aversion levels. It is deterministic but is not an exhaustive continuous frontier or a target-return equality solver.

## RiskManagement

- Historical and simulation VaR use a nearest-rank empirical loss quantile and have separate estimator labels. Simulation VaR consumes caller-supplied simulated monetary losses.
- Parametric VaR assumes normal monetary losses and uses the shared approximate normal quantile.
- Empirical expected shortfall uses the quantile-integral definition. For a finite sample, fractional tail observation mass is included at the VaR boundary to handle discrete atoms.
- Maximum drawdown accepts positive, same-currency wealth observations and returns the peak/trough indices, amount, and fraction.
- Downside deviation uses an explicit minimum acceptable return and all observations in the denominator; it is not annualized.
- One-factor sensitivity uses a finite-difference monetary change and explicit factor shock size.
- Linear stress and scenario analysis multiply caller-supplied monetary P&L-per-unit exposures by explicit decimal factor shocks. Impacts are itemized, accumulated with Decimal precision, and rounded only at MajikMoney boundaries.

## Public contracts and formula IDs

Each method has typed input/result contracts in its domain types file, method-level JSDoc, stable catalogue IDs, and source IDs:
- PortfolioManagement: PORT.RETURN.WEIGHTED, PORT.RETURN.EXPECTED, PORT.COVARIANCE.MATRIX, PORT.CORRELATION.MATRIX, PORT.RISK.VARIANCE, PORT.RISK.VOLATILITY, PORT.TRACKING_ERROR, PORT.BETA, PORT.DIVERSIFICATION.RATIO, PORT.RISK.CONTRIBUTION, PORT.OPTIMIZATION.MIN_VARIANCE, PORT.EFFICIENT_FRONTIER.
- QuantitativeAnalysis: QUANT.DIST.BERNOULLI, QUANT.DIST.LOGNORMAL.DENSITY, QUANT.NORMAL.QUANTILE, QUANT.RNG.XORSHIFT32, QUANT.RNG.NORMAL.BOX_MULLER, QUANT.MONTE_CARLO.ESTIMATE, QUANT.PROCESS.GBM, QUANT.REGRESSION.OLS, QUANT.INTEGRATION.TRAPEZOIDAL, QUANT.OPTIMIZATION.GOLDEN_SECTION.
- RiskManagement: RISK.VAR.HISTORICAL, RISK.VAR.PARAMETRIC.NORMAL, RISK.VAR.SIMULATION, RISK.ES.EMPIRICAL_QUANTILE_INTEGRAL, RISK.DRAWDOWN.MAXIMUM, RISK.DOWNSIDE.DEVIATION, RISK.SENSITIVITY.ONE_FACTOR, RISK.STRESS.LINEAR, RISK.SCENARIO.LINEAR.

## Explicit exclusions

No market-data retrieval, stochastic-volatility or jump-diffusion engine, arbitrary probability-distribution framework, portfolio holdings reconstruction, transaction-cost model, target-return constrained optimizer, continuous exact efficient frontier, nonlinear valuation stress, collateral/CSA, Basel capital calculation, regulatory compliance determination, or investment recommendation is included.

No new runtime dependency or CI workflow is introduced. Existing public package subpaths and QuantiFi façade references are reused rather than duplicated.

## Validation strategy

Tests cover seeded reproducibility and GBM deterministic limits; normal quantile behavior; Monte Carlo error diagnostics; QR coefficient recovery and rank deficiency; numerical integration/minimization; portfolio return/covariance/correlation and risk decomposition; optimizer constraints and frontier direction; VaR estimator distinctions; fractional-tail expected shortfall; drawdown indices; downside deviation; money-aware sensitivity; and multi-factor scenario reconciliation.

Focused domain tests, root API tests, typecheck, the full package test suite, build, and packed-package verification are merge gates. Source or test presence is not a passing validation result.
