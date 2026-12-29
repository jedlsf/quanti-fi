# QuantiFi consumer integration examples

These examples model how independent Majikah industry engines can consume QuantiFi as a lower-level calculation dependency. They use the package's public root entrypoint and the published Majik Money abstraction; they do not add consumer-engine dependencies to QuantiFi.

## Examples

| Example | Composition demonstrated |
| --- | --- |
| `finance-accounting.mjs` | Inventory COGS, income statement, balance-sheet reconciliation, cash-flow statement, loan amortization, and startup runway |
| `commerce-product-service.mjs` | Allocated unit cost, cost-plus pricing, sequential discounts, contribution analysis, and break-even units |
| `subscription-saas.mjs` | MRR normalization, sequential MRR forecast, ARR run-rate, CAC, LTV, and CAC payback |
| `investment-quantitative.mjs` | FCFF DCF, dated bond cash flows and price, portfolio volatility, VaR, and maximum drawdown |

## Run

From the package root, with dependencies installed:

```sh
npm run build
npm run examples
```

The examples import `@thezelijah/quanti-fi` by package name. Node resolves that self-reference through the same explicit export map used by downstream consumers.

## Integration boundaries

- Currency-bearing inputs and results use `MajikMoney`; rates and ratios use QuantiFi's Decimal-backed return types.
- Each example supplies its own business assumptions, timing, cash-flow classifications, pricing choices, and risk inputs.
- QuantiFi computes from the values provided. It does not own customer/product state, inventory ledgers, subscription state, accounting policy, portfolio holdings, market data, or workflow persistence.
- The examples are consumer-side integration patterns, not implementations of the separate Majik Product, Majik Service, or Majik Subscription engines.
