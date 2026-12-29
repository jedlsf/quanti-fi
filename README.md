# QuantiFi

<img width="340" height="227" alt="Thats my quant my math specialist!" src="https://github.com/user-attachments/assets/b52fc385-7a6c-4f06-a00a-96bf11d69fa6" />

**QuantiFi** is the universal mathematical and calculation SDK for the Majikah ecosystem. It provides reusable numerical foundations and formula families for current and future industry-focused SDKs; its 18 financial domains are the first professional formula collection built on the same foundation.

- Package: @thezelijah/quanti-fi
- Language: TypeScript
- Runtime: ESM / NodeNext
- Money abstraction: @thezelijah/majik-money
- Numerical arithmetic: isolated decimal.js context

> Project status: Phases 0–11, including all 18 financial domains, the universal mathematical families, and selected professional formula additions, are merged to `main`. Phase 12 adds runnable cross-domain consumer examples, integration tests, and dependency-direction verification on the current feature branch. Execute `npm run check` before merge; validation is not inferred from authored tests.

## Implemented shared kernel

- Isolated 100-significant-digit Decimal context using half-even rounding.
- MajikMoney major-unit decimal-string adapters.
- Typed QuantiFi errors and shared numeric, period, and currency validation.
- Date-only parsing/arithmetic and ACT/360, ACT/365F, ACT/ACT-ISDA, 30/360 US, and 30E/360 year fractions.
- Signed cash-flow construction, single-currency series, deterministic ordering, and aggregation.
- Nominal/effective/periodic/continuous rate conversions.
- Bisection root finding with convergence diagnostics.
- Decimal-based descriptive statistics and probability distributions; vector/matrix operations; root finding and convergence diagnostics.
- SI unit/dimensional quantities; numerical differentiation and integration; linear/log-linear interpolation; generic curves; bounded scalar optimization.
- Financial-period, assumption, forecast, and scenario composition primitives.
- Explicit versioned payload builders/parsers, inspection diagnostics, migration/upgrading, and cash-flow/scenario factories.

BasicFinance and TimeValueOfMoney expose Phase 2 formulas; LoansAndCredit and Accounting expose Phase 3 formulas; BusinessFinance, Pricing, and CostAccounting expose Phase 4 formulas; StartupFinance, SaaSEconomics, and CorporateFinance expose Phase 5 formulas; Investment, EquityMarkets, and Valuation expose Phase 6 formulas; FixedIncome and Derivatives expose Phase 7 formulas; PortfolioManagement, QuantitativeAnalysis, and RiskManagement expose Phase 8 formulas. Phase 8 adds seeded simulation and geometric Brownian motion, Monte Carlo estimates, QR-based OLS, numerical integration and minimization, weighted portfolio statistics, covariance/correlation, constrained mean-variance allocation, VaR/expected shortfall, drawdown, and explicit sensitivity/stress/scenario calculations. All 18 current financial formula domains have source implementations. QuantiFi also publishes general mathematical foundations so consuming SDKs can share units, calculus, statistics, probability, linear algebra, solvers, interpolation, curves and optimization. Currency values use MajikMoney; physical quantities use explicit SI dimensions; scalar calculations use the isolated Decimal context. High-throughput stochastic paths in the existing quantitative-finance models use documented binary64 evolution. QuantiFi does not infer market data, company comparables, portfolio holdings, scenario design, statutory tax treatment, or investment recommendations. Tax remains a separate cross-cutting module with immutable profiles/contexts and caller-owned versioned rules.

## Dependency caveat

Majik Money 2.2.0 configures its own decimal.js constructor when its module is imported. QuantiFi creates its isolated Decimal constructor before loading the MajikMoney adapters, so QuantiFi calculations retain their own configured context; however, the upstream Majik Money module-load side effect can still change the consumer's shared decimal.js defaults. Resolve this upstream or explicitly accept/document it before the first public release.

## Documentation and project controls

- [Universal mathematical SDK architecture](docs/architecture/UNIVERSAL_MATHEMATICAL_SDK.md)
- [Professional coverage matrix](docs/architecture/PROFESSIONAL_COVERAGE_MATRIX.md)
- [Masterplan](MASTERPLAN.md)
- [Roadmap](ROADMAP.md)
- [Project checklist](CHECKLIST.md)
- [Phase 12 consumer integration examples](examples/README.md)
- [Phase 9 design](docs/superpowers/specs/2026-12-29-phase-9-universal-mathematical-foundations-design.md)
- [Phase 9 implementation plan](docs/superpowers/plans/2026-12-29-phase-9-universal-mathematical-foundations-implementation-plan.md)
- [Architecture design](docs/superpowers/specs/2026-12-28-quanti-fi-design.md)
- [Phase 6 design](docs/superpowers/specs/2026-12-29-phase-6-investment-equity-valuation-design.md)
- [Phase 6 implementation plan](docs/superpowers/plans/2026-12-29-phase-6-investment-equity-valuation-implementation-plan.md)
- [Phase 7 design](docs/superpowers/specs/2026-12-29-phase-7-fixed-income-derivatives-design.md)
- [Phase 7 implementation plan](docs/superpowers/plans/2026-12-29-phase-7-fixed-income-derivatives-implementation-plan.md)
- [Tax profile and calculation context design](docs/superpowers/specs/2026-12-28-tax-profile-context-design.md)
- [Formula coverage catalogue](docs/FORMULA_CATALOG.md)
- [Financial formula research](docs/research/FORMULA_RESEARCH.md)
- [Research source register](docs/research/SOURCE_REGISTER.md)
- [Implementation plan](docs/superpowers/plans/2026-12-28-quanti-fi-implementation-plan.md)
- [Phase 2 design](docs/superpowers/specs/2026-12-28-phase-2-basic-finance-tvm-design.md)
- [Phase 2 implementation plan](docs/superpowers/plans/2026-12-28-phase-2-basic-finance-tvm-implementation-plan.md)
- [Phase 3 design](docs/superpowers/specs/2026-12-28-phase-3-loans-credit-accounting-design.md)
- [Phase 3 implementation plan](docs/superpowers/plans/2026-12-28-phase-3-loans-credit-accounting-implementation-plan.md)
- [Phase 4 design](docs/superpowers/specs/2026-12-28-phase-4-business-finance-pricing-cost-accounting-design.md)
- [Phase 4 implementation plan](docs/superpowers/plans/2026-12-28-phase-4-business-finance-pricing-cost-accounting-implementation-plan.md)

## Package setup

~~~sh
npm install
~~~

| Command | Purpose |
|---|---|
| npm run typecheck | Strict TypeScript validation |
| npm test | Run Vitest |
| npm run build | Clean and compile ESM JavaScript and declarations |
| npm run verify:package | Verify root, domain, foundation, tax and utils export targets |
| npm run check | Run the complete validation sequence |

~~~ts
import {
  QuantiFi, SI_UNITS, createQuantity, convertQuantity,
  differentiate, integrateSimpson, normalQuantile, Curve,
} from "@thezelijah/quanti-fi";
import { createQuantity as createMeasuredQuantity, SI_UNITS as Units } from "@thezelijah/quanti-fi/units";
import { linearInterpolate } from "@thezelijah/quanti-fi/interpolation";

const distance = createMeasuredQuantity({ value: "1.5", unit: Units.kilometer });
const meters = convertQuantity(distance, Units.meter);
const derivative = differentiate((x) => x.pow(2), 3);
const area = integrateSimpson((x) => x.pow(2), 0, 1, 100);
const z975 = normalQuantile("0.975");
const curve = Curve.create({
  points: [{ x: 0, y: 1 }, { x: 2, y: 5 }],
  interpolation: "linear",
  extrapolation: "error",
});
const curveValue = curve.valueAt(1);
const sharedStatistics = QuantiFi.Statistics.mean([1, 2, 3]);
const interpolated = linearInterpolate([{ x: 0, y: 0 }, { x: 10, y: 20 }], 4);
~~~

## Public entrypoints

The package provides the root entrypoint, 18 financial-domain subpaths, explicit mathematical foundation subpaths, /tax, and /utils. All exports are explicit and verified; consumers should not deep-import internal files. Physical units are explicit and never represent currency. BasicFinance rates use decimal fractions and never infer a compounding frequency. TimeValueOfMoney separates periodic and dated cash flows; XNPV/XIRR require an explicit valuation date and day-count basis. For example:

~~~ts
import { QuantiFi, BasicFinance, TimeValueOfMoney, LoansAndCredit, Accounting, BusinessFinance, Pricing, CostAccounting, FixedIncome, Derivatives, CashFlowSeries, createCashFlow, Tax, TaxContext, TaxProfile } from "@thezelijah/quanti-fi";
import { Pricing as PricingDomain } from "@thezelijah/quanti-fi/pricing";
import { Tax as TaxDomain } from "@thezelijah/quanti-fi/tax";
import { MajikMoney } from "@thezelijah/majik-money";

const effectiveAnnualRate = BasicFinance.nominalToEffectiveAnnual("0.12", 12);
const presentValue = TimeValueOfMoney.presentValue(
  MajikMoney.fromMajor("121", "USD"),
  "0.1",
  2,
);
const flows = CashFlowSeries.create([
  createCashFlow({ amount: MajikMoney.fromMajor("-100", "USD"), timing: { type: "period", period: 0 } }),
  createCashFlow({ amount: MajikMoney.fromMajor("60", "USD"), timing: { type: "period", period: 1 } }),
  createCashFlow({ amount: MajikMoney.fromMajor("60", "USD"), timing: { type: "period", period: 2 } }),
]);
const npv = TimeValueOfMoney.netPresentValue(flows, "0.1");
const irrCandidates = TimeValueOfMoney.irr(flows);

const monthlyLoanPayment = LoansAndCredit.payment({
  principal: MajikMoney.fromMajor("10000", "USD"),
  periodicRate: "0.01",
  numberOfPayments: 12,
});
const loanSchedule = LoansAndCredit.amortizationSchedule({
  principal: MajikMoney.fromMajor("10000", "USD"),
  periodicRate: "0.01",
  numberOfPayments: 12,
});
const depreciation = Accounting.straightLineDepreciation({
  cost: MajikMoney.fromMajor("1200", "USD"),
  residualValue: MajikMoney.fromMajor("200", "USD"),
  usefulLife: "5",
});
const grossMargin = BusinessFinance.grossMargin({
  revenue: MajikMoney.fromMajor("1000", "USD"),
  costOfGoodsSold: MajikMoney.fromMajor("400", "USD"),
});
const targetUnitPrice = Pricing.targetGrossMarginPrice({
  unitCost: MajikMoney.fromMajor("80", "USD"),
  targetGrossMargin: "0.2",
});
const cogs = CostAccounting.costOfGoodsSold({
  openingInventory: MajikMoney.fromMajor("100", "USD"),
  purchases: MajikMoney.fromMajor("300", "USD"),
  closingInventory: MajikMoney.fromMajor("50", "USD"),
});

const profile = TaxProfile.create({
  id: "business-default",
  name: "Business Default",
  rules: [{
    id: "sales-tax",
    version: "v1",
    calculation: { kind: "percentage", rate: "0.075" },
    treatment: "additive",
  }],
});
const context = TaxContext.create({ profile, defaultEffectiveDate: "2026-06-01" });
const bondDirtyPrice = FixedIncome.dirtyPrice({
  settlementDate: "2026-01-01",
  dayCountConvention: "ACT/ACT-ISDA",
  compoundingFrequency: 2,
  cashFlows: [
    { paymentDate: "2026-07-01", amount: MajikMoney.fromMajor("25", "USD") },
    { paymentDate: "2027-01-01", amount: MajikMoney.fromMajor("1025", "USD") },
  ],
  yieldRate: "0.05",
});
const optionModel = Derivatives.blackScholesMerton({
  optionType: "call",
  spotPrice: MajikMoney.fromMajor("100", "USD"),
  strikePrice: MajikMoney.fromMajor("100", "USD"),
  riskFreeRate: "0.05",
  dividendYield: "0",
  volatility: "0.2",
  timeToMaturityYears: "1",
});
const simulatedOption = Derivatives.monteCarloOptionPrice({
  optionType: "call",
  spotPrice: MajikMoney.fromMajor("100", "USD"),
  strikePrice: MajikMoney.fromMajor("100", "USD"),
  riskFreeRate: "0.05",
  dividendYield: "0",
  volatility: "0.2",
  timeToMaturityYears: "1",
  paths: 20_000,
  seed: 42_424_242,
  antitheticVariates: true,
});

const taxResult = Tax.calculate({
  taxableBase: MajikMoney.fromMajor("1000", "USD"),
  application: { context, ruleId: "sales-tax" },
});
// Date-based valuation uses a caller-selected day-count convention:
// TimeValueOfMoney.xnpv(datedFlows, "0.1", "2026-01-01", "ACT/ACT-ISDA");
import { buildPayload, upgradePayload } from "@thezelijah/quanti-fi/utils";
~~~

All eighteen current financial formula domains expose formula methods through Phase 8: BasicFinance, TimeValueOfMoney, LoansAndCredit, Accounting, BusinessFinance, Pricing, CostAccounting, StartupFinance, SaaSEconomics, CorporateFinance, Investment, EquityMarkets, Valuation, FixedIncome, Derivatives, PortfolioManagement, QuantitativeAnalysis, and RiskManagement. LoansAndCredit provides payment/amortization, balances/payoff, dated accrual, rate conversions, scoped jurisdiction-specific rate calculations, and credit metrics. Accounting provides asset depreciation/amortization, accrual and recognition arithmetic, working capital and liquidity ratios, and typed statement totals/reconciliations. Phase 4–9 focused test files have been authored, but execution, typecheck, build, and packed-package verification remain pending; do not treat source presence or test-file presence as passing validation.

## Design principles

- One cohesive SDK with independent, tree-shakeable domain entrypoints.
- A universal, layered mathematical SDK with reusable foundation subpaths and a strongly typed static façade for current professional formula domains.
- Shared, reusable, pure implementation primitives under src/core.
- MajikMoney for every currency-bearing value; no competing Money abstraction.
- Decimal arithmetic for financial scalar calculations and explicit numerical policies.
- Strict TypeScript, no explicit or inferred any, and JSDoc for all public APIs.
- Explicit formulas, units, assumptions, conventions, and rounding behavior.
- Immutable caller-defined tax profiles and calculation contexts; no global tax configuration or implicit statutory defaults.

## General mathematical formula families

The universal API includes explicit `/arithmetic`, `/algebra`, `/combinatorics`, `/number-theory`, `/geometry`, and `/trigonometry` subpaths for real scalar functions, polynomial operations, exact counting, modular arithmetic, sequences, Euclidean measurements, and trigonometric calculations. The established `/rates` subpath includes generic unit rate and average rate of change as well as nominal/effective/periodic/continuous rate conversion and compounding. See the formula catalogue for conventions and limits.


## Selected Phase 11 professional methods

The current feature branch adds selected professional formulas to existing domain façades: IAS 2 inventory measurement, IAS 36 impairment, IAS 12 deferred-tax measurement, FIFO and periodic weighted-average inventory costing, working-capital operating-cycle/forecast drivers, DuPont ROE decomposition, equity/enterprise trading multiples, Brinson-Fachler attribution, rolling statistics, autocorrelation, EWMA volatility and Kupiec unconditional VaR coverage diagnostics.

These are explicit calculation methods, not complete accounting, budgeting, investment-management or regulatory engines. Lease accounting, FX translation, consolidation, full three-statement planning, full expected-credit-loss, multi-period attribution and advanced quantitative models remain documented deferrals. See the [Phase 11 formula catalogue](docs/FORMULA_CATALOG.md), [professional coverage matrix](docs/architecture/PROFESSIONAL_COVERAGE_MATRIX.md) and [roadmap](ROADMAP.md). Validation remains pending on the feature branch.

## Formula domains

The package currently exposes 18 implemented financial formula domains covering basic finance, time value of money, credit, accounting, business finance, pricing, startup/SaaS finance, corporate finance, valuation, investments, equity markets, fixed income, derivatives, portfolio management, quantitative analysis, and risk management. These are one industry-oriented formula collection, not the limit of QuantiFi. General mathematical formula families and future industry-neutral domains are tracked by the [roadmap](ROADMAP.md) and [professional coverage matrix](docs/architecture/PROFESSIONAL_COVERAGE_MATRIX.md).

Tax is a cross-cutting calculation capability, not a nineteenth formula domain. Its initial percentage/progressive engine does not include statutory rate tables, tax filing, composite/cascading rules, or automatic tax treatment. See the [formula catalogue](docs/FORMULA_CATALOG.md) and [tax design](docs/superpowers/specs/2026-12-28-tax-profile-context-design.md).

## Phase 12 cross-domain consumer examples

Runnable examples show how independent finance/accounting, commerce/product/service, subscription/SaaS, and investment/quantitative engines compose QuantiFi's existing public domain APIs. They run after `npm run build` with `npm run examples`. Focused end-to-end tests cover startup runway, SaaS forecasts, pricing/cost, loan schedules, DCF, bond cash flows, portfolio risk, and MajikMoney type compatibility. See [examples/README.md](examples/README.md).

`npm run verify:architecture` checks that QuantiFi's package dependency sections and source imports do not depend on higher-level Majik Product, Majik Service, or Majik Subscription engines. Consumer-facing examples import QuantiFi; the reverse dependency is prohibited.

## Ecosystem relationship

QuantiFi depends on Majik Money and is intended to be a lower-level calculation dependency for Majik Product, Majik Service, Majik Subscription, and other Majikah SDKs. It must not depend on those higher-level product or service libraries.

## Current limitations

The core package does not fetch live market data, connect to brokerages, process payments, maintain an accounting ledger, file taxes, or make investment recommendations. QuantiFi computes from explicit inputs supplied by the caller; data acquisition, application workflows, persistent industry state, and specialist regulatory processes belong in separate consuming industry engines.
