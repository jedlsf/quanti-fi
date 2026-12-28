# Phase 8 Implementation Plan — Quantitative Analysis, Portfolio Management, and Risk

**Date:** 2026-12-29  
**Base:** main after merged Phase 7 PR #13  
**Branch:** feat/phase-8-quantitative-portfolio-risk  
**Delivery:** One consolidated Phase 8 pull request.

## Implementation sequence

1. Reconfirm existing package subpaths, root exports, QuantiFi façade references, and shared statistical/numerical primitives.
2. Add typed QuantitativeAnalysis contracts and implement distributions, bounded normal quantile, seeded PRNG sequences, Monte Carlo estimation, GBM terminal simulation, QR OLS, trapezoidal integration, and golden-section minimization.
3. Add typed PortfolioManagement contracts and implement weighted returns, expected return, sample/population covariance, correlation, variance/volatility, tracking error, beta, diversification ratio, risk contributions, bounded minimum-variance allocation, and sampled utility frontier.
4. Add typed RiskManagement contracts and implement historical/parametric/simulation VaR, empirical quantile-integral expected shortfall, drawdown, downside deviation, one-factor sensitivity, linear stress, and scenario analysis.
5. Add focused reference, boundary, invariant, deterministic-seed, and public API tests for all three domains.
6. Update formula catalogue, formula research implementation notes, README, CHECKLIST, ROADMAP, MASTERPLAN, and Phase 8 design/implementation-plan documents.
7. Run focused tests, typecheck, full package checks, build, and packed root/subpath verification on a dependency-installed checkout; resolve failures before merge.

## Architecture constraints

- Reuse MajikMoney as the only currency-bearing public abstraction.
- Reuse the isolated QuantiFi Decimal context for scalar calculations and monetary intermediates.
- Reuse existing shared statistics, probability, root-finding, matrix, and validation primitives.
- Do not add parallel money, normal-distribution, covariance, or root-solving implementations.
- Public APIs require typed contracts, complete method JSDoc, stable formula IDs, and source traceability.
- Keep random simulation deterministic under explicit seeds; never represent simulation PRNGs as cryptographic randomness.
- Keep binary64 path evolution isolated from monetary accounting and normalize public scalar outputs into QuantiFi Decimal.
- Return convergence/rank diagnostics and reject unsupported or invalid assumptions.
- Do not add runtime dependencies or CI workflows.

## Numerical and modeling boundaries

- Normal quantiles inherit the shared CDF approximation and are bounded to the documented probability range.
- GBM assumes geometric Brownian motion and takes drift, volatility, horizon, steps, paths, and seed as explicit inputs; total simulation work is bounded.
- OLS uses column-pivoted modified Gram-Schmidt QR and rejects rank-deficient designs. No causal inference or robust standard errors are claimed.
- Portfolio return series must be aligned. Covariance estimator, weights, bounds, and optimization controls are explicit. Covariance matrices are checked for symmetry and positive semidefiniteness.
- The mean-variance frontier samples caller-supplied risk-aversion levels. It is not an exhaustive frontier or target-return equality solver.
- VaR estimator and loss currency are explicit. Simulation VaR accepts caller-generated monetary losses; it does not generate them.
- Expected shortfall uses the quantile-integral definition with fractional empirical tail mass at the VaR boundary.
- Stress and scenario analysis are first-order linear P&L calculations from caller-provided exposures and shocks.

## Completion gates

- [x] Implement all three domain façades and their typed public contracts.
- [x] Add formula IDs, source references, method JSDoc, and domain barrel exports.
- [x] Add focused domain tests and root/domain public API coverage.
- [x] Update formula catalogue, research notes, README, roadmap, checklist, masterplan, and phase documents.
- [ ] Execute focused Phase 8 tests and public API tests.
- [ ] Run npm run check (typecheck, complete Vitest suite, build, package verification).
- [ ] Verify root, /portfolio-management, /quantitative-analysis, and /risk-management imports from a packed tarball.

No tests, typecheck, build, or packed-package checks are claimed as passing until they are actually executed.
