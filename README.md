# QuantiFi

**QuantiFi** is a modular TypeScript library for financial mathematics, quantitative finance, business finance, and financial modelling.

- Package: @thezelijah/quanti-fi
- Language: TypeScript
- Runtime: ESM / NodeNext
- Money abstraction: @thezelijah/majik-money
- Numerical arithmetic: isolated decimal.js context

> Project status: Phase 0 package foundation, Phase 1 shared mathematical kernel, Phase 1.5 tax engine, and Phase 2–7 domain implementations are present. Phase 4–7 focused tests, npm run check, and packed-package verification remain pending.

## Implemented shared kernel

- Isolated 100-significant-digit Decimal context using half-even rounding.
- MajikMoney major-unit decimal-string adapters.
- Typed QuantiFi errors and shared numeric, period, and currency validation.
- Date-only parsing/arithmetic and ACT/360, ACT/365F, ACT/ACT-ISDA, 30/360 US, and 30E/360 year fractions.
- Signed cash-flow construction, single-currency series, deterministic ordering, and aggregation.
- Nominal/effective/periodic/continuous rate conversions.
- Bisection root finding with convergence diagnostics.
- Decimal-based descriptive statistics, binomial/Poisson probability mass, normal density/CDF approximation, and matrix operations.
- Financial-period, assumption, forecast, and scenario composition primitives.
- Explicit versioned payload builders/parsers, inspection diagnostics, migration/upgrading, and cash-flow/scenario factories.

BasicFinance and TimeValueOfMoney expose Phase 2 formulas; LoansAndCredit and Accounting expose Phase 3 formulas; BusinessFinance, Pricing, and CostAccounting expose Phase 4 formulas; StartupFinance, SaaSEconomics, and CorporateFinance expose Phase 5 formulas; Investment, EquityMarkets, and Valuation expose Phase 6 formulas. Phase 6 adds CAGR, holding-period and capital returns, TWR/MWR, risk-adjusted ratios, capitalization, EPS/dividend/P-E/volatility/beta metrics, explicit-tax NOPAT/FCFF, FCFE, terminal values, FCFF/WACC enterprise DCF, FCFE/cost-of-equity equity DCF, DDM, sensitivity, comparable multiples, and the enterprise-to-equity bridge. Three formula domains remain planned: PortfolioManagement, QuantitativeAnalysis, and RiskManagement. Phase 7 adds coupon cash-flow scheduling, dated bond price/yield/duration/convexity, discount curves and forward rates, deterministic-carry forwards/futures, European Black-Scholes-Merton and Greeks, bounded implied volatility, CRR binomial valuation, put-call parity, and fixed/floating swap arithmetic. Currency values use MajikMoney and scalar calculations use isolated Decimal intermediates; the SDK does not infer accounting policy, statutory tax treatment, customer attribution, market data, company comparables, or investment recommendations. Tax remains a separate cross-cutting module with immutable profiles/contexts and caller-owned versioned rules.

## Dependency caveat

Majik Money 2.2.0 configures its own decimal.js constructor when its module is imported. QuantiFi creates its isolated Decimal constructor before loading the MajikMoney adapters, so QuantiFi calculations retain their own configured context; however, the upstream Majik Money module-load side effect can still change the consumer's shared decimal.js defaults. Resolve this upstream or explicitly accept/document it before the first public release.

## Documentation and project controls

- [Masterplan](MASTERPLAN.md)
- [Roadmap](ROADMAP.md)
- [Project checklist](CHECKLIST.md)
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
| npm run verify:package | Verify root/domain/tax/utils export targets |
| npm run check | Run the complete validation sequence |

## Public entrypoints

The package provides the root entrypoint, 18 formula-domain subpaths, /tax, and /utils. BasicFinance rates use decimal fractions and never infer a compounding frequency. TimeValueOfMoney separates periodic and dated cash flows; XNPV/XIRR require an explicit valuation date and day-count basis. For example:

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

Fifteen of the eighteen formula domains now expose formula methods through Phase 7: BasicFinance, TimeValueOfMoney, LoansAndCredit, Accounting, BusinessFinance, Pricing, CostAccounting, StartupFinance, SaaSEconomics, CorporateFinance, Investment, EquityMarkets, Valuation, FixedIncome, and Derivatives. PortfolioManagement, QuantitativeAnalysis, and RiskManagement remain planned scaffolds. LoansAndCredit provides payment/amortization, balances/payoff, dated accrual, rate conversions, scoped jurisdiction-specific rate calculations, and credit metrics. Accounting provides asset depreciation/amortization, accrual and recognition arithmetic, working capital and liquidity ratios, and typed statement totals/reconciliations. Phase 4–7 tests, the complete validation sequence, and packed-package verification remain pending; do not treat source presence as verified test execution.

## Design principles

- One cohesive SDK with independent, tree-shakeable domain entrypoints.
- A strongly typed static façade for every financial domain.
- Shared, reusable, pure implementation primitives under src/core.
- MajikMoney for every currency-bearing value; no competing Money abstraction.
- Decimal arithmetic for financial scalar calculations and explicit numerical policies.
- Strict TypeScript, no explicit or inferred any, and JSDoc for all public APIs.
- Explicit formulas, units, assumptions, conventions, and rounding behavior.
- Immutable caller-defined tax profiles and calculation contexts; no global tax configuration or implicit statutory defaults.

## Planned domains

Basic financial mathematics, time value of money, loans and credit, accounting, business finance, pricing, cost accounting, startup finance, SaaS economics, corporate finance, valuation, investment mathematics, equity markets, fixed income, derivatives, portfolio management, quantitative analysis, and risk management.

Tax is a cross-cutting calculation capability, not a nineteenth formula domain. Its initial percentage/progressive engine does not include statutory rate tables, tax filing, composite/cascading rules, or automatic tax treatment. See the [formula catalogue](docs/FORMULA_CATALOG.md) and [tax design](docs/superpowers/specs/2026-12-28-tax-profile-context-design.md).

## Ecosystem relationship

QuantiFi depends on Majik Money and is intended to be a lower-level calculation dependency for Majik Product, Majik Service, Majik Subscription, and other Majikah SDKs. It must not depend on those higher-level product or service libraries.

## Current limitations

The core package does not fetch live market data, connect to brokerages, process payments, maintain an accounting ledger, file taxes, or make investment recommendations. QuantiFi computes from explicit inputs supplied by the caller; data acquisition and application workflows belong in consuming applications or optional adapters.
