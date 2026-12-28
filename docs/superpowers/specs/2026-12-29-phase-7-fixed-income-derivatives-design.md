# Phase 7 Design — Fixed Income and Derivatives

**Date:** 2026-12-29  
**Package:** `@thezelijah/quanti-fi`  
**Domains:** `FixedIncome`, `Derivatives`  
**Status:** Implemented on feature branch; validation pending.

## Goals

Implement the Phase 7 formula domains using the existing shared kernel. The domains must expose documented, typed static APIs; retain currency amounts as MajikMoney; use the isolated QuantiFi Decimal context for scalar calculations; reject ambiguous or invalid assumptions; and return numerical solver diagnostics instead of silently accepting unstable results.

## Shared-kernel reuse

- `DateOnly`, `parseDateOnly`, and `yearFraction` provide timezone-neutral date handling and the supported day-count conventions.
- `QuantiFiDecimal` and `toDecimal` handle rate, yield, volatility, time, curve, and ratio arithmetic.
- `moneyToDecimal` / `decimalToMoney` preserve major-unit decimal strings and apply currency rounding only at output boundaries.
- `assertMoney`, `assertSameCurrency`, and `assertNonNegativeMoney` enforce currency and amount invariants.
- `solveBisection` provides deterministic bounded root solving with convergence, residual, iteration, and bracket diagnostics.
- `normalCumulativeProbability` / `normalProbabilityDensity` provide the shared, documented approximate normal distribution implementation.

No parallel money, date, day-count, normal-distribution, or root-solving implementation is introduced.

## FixedIncome API

### Bond schedules and accrual

Bond schedules are generated from explicit coupon periods: accrual start, accrual end, payment date, and optional principal repayment. Periods must be ordered and contiguous. Coupon amount is notional × annual coupon rate × day-count year fraction. A coupon period can include caller-specified principal repayment. The API does not infer maturity principal, coupon frequency, stub periods, business-day rules, holidays, calendars, amortization, payment lag, or payment-date adjustments.

Accrued interest uses the explicit notional, annual coupon rate, accrual start, settlement date, and day-count convention. The caller supplies the relevant preceding coupon date.

### Pricing and yields

Bond cash flows are positive holder receipts. Dated prices discount only cash flows strictly after settlement. Dirty/full price is the discounted sum. Clean price is dirty price less supplied accrued interest. Quote basis is mandatory when solving a yield; clean quotes require accrued interest to obtain the dirty target, while dirty quotes reject an extra accrued-interest input.

The yield equation uses nominal annual yield compounded (m) times per year and exponent (m \times yearFraction(settlement,payment)). Day-count convention and compounding frequency are explicit. YTM and YTC consume caller-supplied cash-flow schedules. Yield-to-worst evaluates caller-supplied redemption scenarios and selects the lowest converged yield.

Yield solvers use shared bisection, explicit bounds/tolerance/iteration controls, and return model price, target price, unrounded model-minus-target residual, convergence state, iteration count, and final bracket.

### Risk and curves

Macaulay duration is the PV-weighted year fraction; modified duration applies the nominal-compounding adjustment. Convexity is the analytical second derivative of the dated cash-flow price expression. DV01 is a first-order one-basis-point parallel-yield price-change magnitude. It is not key-rate duration, spread duration, or a full curve revaluation.

Discount curves use supplied positive discount factors at strictly increasing positive year maturities. Supported interpolation methods are linear zero rate, linear discount factor, and log-linear discount factor. The reference-date discount factor is one. Extrapolation and bootstrapping are explicitly rejected/not implemented. Dated queries require the caller's day-count convention. Zero and forward rates are continuously compounded.

## Derivatives API

### Forwards and futures

Forward fair value uses continuous carry (F=S\exp((r-q)T)). Known discrete distributions are supported as an alternative: their present value is subtracted from spot before continuous financing to maturity. Continuous yield and discrete distributions are mutually exclusive. Forward and futures prices are treated as equal under the deterministic-rate assumption; stochastic-rate convexity adjustment is out of scope. Settlement payoff uses explicit long/short position and non-negative quantity.

### Options

The model includes option intrinsic value and time value from a supplied premium; European Black-Scholes-Merton pricing; analytic delta, gamma, theta, vega, and rho; bounded implied-volatility solving; European put-call parity residual; and a finite-step Cox-Ross-Rubinstein binomial tree with European or American exercise.

BSM requires positive spot and strike, positive time, positive constant annualized volatility, continuous risk-free rate, and continuous dividend yield. The shared normal CDF is an approximation whose documented absolute error is inherited by model values. Vega/rho are reported per 1.0 change; theta is calendar-time passage per year. Implied volatility reports unrounded model repricing residual and convergence diagnostics. No volatility surface, smile interpolation, calibration, market quote normalization, or data source is inferred.

CRR step count is explicit and bounded. Risk-neutral probability must lie in [0, 1]. American exercise compares intrinsic value with continuation value at each node. These models are estimates under their assumptions, not executable prices or market recommendations.

### Swaps

Fixed and floating swap legs calculate coupon amounts and present values from caller-supplied notional, accrual fraction, discount factor, and, for floating legs, observed/forward fixing plus optional spread. The par fixed rate is floating-leg PV divided by the discounted fixed-leg annuity.

No principal exchange, payment calendar, reset date generation, payment lag, discount-curve selection, collateral/CSA framework, clearing, margin, or trade execution is inferred. Those contractual details remain with the caller.

## Error and output policy

All money values in one operation must use the same currency. Bond cash flows and coupon cash flows must be non-negative holder receipts. Spot and strike must be positive for BSM. Time, volatility, curve nodes, discount factors, coupon fractions, and swap discount factors must satisfy positive/ordered constraints. Unsupported inputs throw QuantiFiError with stable error codes.

All result collections are readonly and frozen where they are created. Decimal diagnostics preserve full internal precision. MajikMoney outputs round only at the public currency boundary.

## Formula identifiers and references

The formula catalogue records:
- FixedIncome: `FI.BOND.CASH_FLOWS`, `FI.COUPON.ACCRUAL`, `FI.BOND.ACCRUED_INTEREST`, `FI.BOND.PRICE.DIRTY`, `FI.BOND.PRICE.CLEAN`, `FI.BOND.YIELD.CURRENT`, `FI.BOND.DISCOUNT_PREMIUM`, `FI.BOND.YTM`, `FI.BOND.YTC`, `FI.BOND.YTW`, `FI.DURATION.MACAULAY`, `FI.DURATION.MODIFIED`, `FI.CONVEXITY.BOND`, `FI.DURATION.DV01`, `FI.CURVE.DISCOUNT_FACTOR`, `FI.CURVE.ZERO_RATE`, `FI.CURVE.FORWARD_RATE`.
- Derivatives: `DER.FORWARD.CONTINUOUS_CARRY`, `DER.FUTURES.CONTINUOUS_CARRY`, `DER.FORWARD.PAYOFF`, `DER.OPTION.INTRINSIC`, `DER.OPTION.TIME_VALUE`, `DER.BSM.EUROPEAN`, `DER.BSM.GREEKS`, `DER.OPTION.IMPLIED_VOLATILITY.BSM`, `DER.OPTION.CRR_TREE`, `DER.OPTION.PUT_CALL_PARITY`, `DER.SWAP.FIXED_LEG`, `DER.SWAP.FLOATING_LEG`, `DER.SWAP.PAR_RATE`.

Source IDs are linked in `docs/FORMULA_CATALOG.md` and `docs/research/SOURCE_REGISTER.md`.

## Validation strategy

Reference tests cover coupon accrual and schedule generation, clean/dirty price parity, current yield, discount/premium signs, YTM/YTC/YTW solver results, duration/convexity/DV01, curve interpolation and no-extrapolation, continuous and discrete carry, long/short payoff, option intrinsic/time value, BSM price and Greeks, implied-volatility repricing, put-call parity, CRR European/American properties, swap PVs/par rate, currency mismatches, invalid inputs, and root/domain API references.

The focused tests and full package gates are tracked in `CHECKLIST.md`. Source presence does not mean test execution has passed.


## Seeded Monte Carlo option pricing

European vanilla Monte Carlo is part of Phase 7 and uses risk-neutral geometric Brownian motion:

\[
S_T=S_0\exp((r-q-\tfrac12\sigma^2)T+\sigma\sqrt{T}Z)
\]

The simulated discounted payoff is averaged over a bounded path count. A non-zero unsigned 32-bit seed drives a deterministic xorshift32 generator; Box-Muller transforms the uniform draws into standard normal variates. Antithetic variates are enabled by default and require an even number of paths. For antithetic simulation, each paired payoff average is one independent observation for Welford sample-variance and standard-error calculation.

Path generation/statistics use binary64 because Monte Carlo sampling error dominates exact scalar representation at this scale; the output currency estimate and rounded standard error are MajikMoney, and an unrounded Decimal standard-error diagnostic is also returned. Path counts are bounded from 100 through 1,000,000, and non-finite binary64 parameters/path outcomes are rejected. The method is European vanilla only. A generic stochastic-process framework, Monte Carlo calibration, exotic payoff simulation, local/stochastic volatility, and broader variance-reduction catalogues remain out of scope.

## Currency and diagnostics

All currency-bearing values—including option Greeks whose units are option-currency per full volatility/rate change, pricing residuals, and Monte Carlo standard errors—are returned as MajikMoney. Where currency rounding can conceal numerical convergence detail, a separately named unrounded Decimal diagnostic is returned (`residualUnrounded` or `standardErrorUnrounded`). Dimensionless ratios/Greeks, rates, durations, and curve quantities remain Decimal.
