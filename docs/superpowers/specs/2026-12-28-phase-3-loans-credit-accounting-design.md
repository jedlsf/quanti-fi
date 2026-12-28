# Phase 3 — Loans, Credit, and Accounting Design

**Status:** Implementation and focused test files are added on the Phase 3 branch. Test execution, full package validation, and packed-package verification remain open.

## Purpose and domain boundary

Phase 3 implements the existing `LoansAndCredit` and `Accounting` formula domains. It builds on Phase 1's isolated Decimal, MajikMoney adapters, date/day-count, cash-flow and rate primitives and Phase 2's TVM/root-discovery APIs. It does not add a new Money abstraction, jurisdiction database, accounting ledger, or statutory/compliance engine.

## LoansAndCredit

### Payment and amortization

- Level-payment input is principal, effective periodic rate (decimal fraction), and positive integer payment count.
- Zero-rate payment is principal divided by payment count.
- Interest accrues against opening balance for each period.
- Each row's interest is rounded at the MajikMoney boundary; payment and principal are kept reconcilable at currency precision.
- When QuantiFi derives the level payment, the final scheduled payment is adjusted to clear the remaining rounded balance.
- When the caller supplies a contractual payment, the schedule retains that payment (capped at final payoff) and preserves any remaining amount as a balloon.
- Negative amortization is rejected; automatic capitalization of unpaid interest is not part of the initial model.
- Schedule timing is a regular period index. Actual-date accrual is a separate method and always requires an explicit day count.

### Rate distinctions and jurisdiction-labelled calculations

- Periodic rate, nominal annual rate, and effective annual rate are distinct.
- `usRegZClosedEndApr` solves regular consecutive periodic cash flows and annualizes the unit-period rate. It retains an actuarial / US Rule method label. The initial implementation is explicitly limited to equal payment periods and does not determine legal amount-financed or finance-charge treatment, or cover irregular transactions.
- `philippineBspBankEffectiveInterestRate` solves the caller's dated cash flows against net proceeds using an explicit date/day-count basis. It does not determine whether the product or lender is covered by the BSP rule and does not infer finance-charge inclusions.
- The methods are not generic replacements for one another or universal APR functions. A result cannot establish regulatory compliance.

### Other credit calculations

- Accrued simple interest uses principal × annual rate × explicit year fraction.
- LTV and DSCR require matching-currency amounts and a non-zero denominator.
- The PD × LGD × EAD helper is named *simplified expected credit loss*. It is an approximation and must not be represented as a complete IFRS 9 ECL computation.

## Accounting

All methods are arithmetic over typed, caller-classified monetary inputs. They do not decide recognition or presentation policy.

- Depreciation: straight-line, declining-balance, double-declining-balance, sum-of-years-digits, and units-of-production. All methods require same-currency cost/residual or carrying/residual inputs and cap depreciation at residual value.
- Intangible amortization: straight-line for an explicit finite life; `usefulLife: null` represents an indefinite life and returns zero amortization. Impairment is outside scope.
- Accrual and deferral helpers: incurred expense less paid; earned revenue less collected; straight-line cumulative prepayment/deferred revenue recognition slice over explicit elapsed and total periods.
- Working capital: net working capital plus operating working capital with explicit cash and interest-bearing current debt exclusions.
- Liquidity ratios: current ratio and quick ratio. Quick ratio requires a named numerator component policy (cash/securities/receivables or current assets less inventory/prepayments).
- Statements: typed simplified income-statement arithmetic; balance sheet totals and equation reconciliation; indirect operating cash-flow bridge; and classified cash-flow statement totals/closing cash.
- Basic EPS is arithmetic from caller-determined attributable profit and weighted-average ordinary shares; it does not calculate diluted EPS.
- The amortized-cost roll-forward is simplified and omits new originations, derecognition, impairment movements, and foreign-exchange changes.

No API claims IFRS, PFRS, US GAAP, or other accounting-standard compliance. The applicability/effective date of standards and local endorsement remain the consuming entity's responsibility.

## Public API and package

The existing root and `/loans-credit` and `/accounting` package entrypoints are retained. The static facades are exported by the existing core and `QuantiFi` namespace barrels. The domain entrypoints export their input/result types.

## Validation required before merge

- Focused loan payment/rate, regular APR and dated EIR, day-count, schedule rounding/reconciliation, balloon, payoff, currency, and negative-amortization tests.
- Depreciation method, salvage floor, finite/indefinite intangible, accrual/recognition, ratio, currency, statement reconciliation, EPS, and simplified roll-forward tests.
- Root API and direct domain-barrel identity checks.
- `npm run check` and `npm run verify:package` from a clean dependency-installed checkout.
