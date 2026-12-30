# Financial Helpers

> **Classification:** Internal infrastructure  
> **Location:** `src/core/financial/`

## Purpose and ownership

Low-level money arithmetic helpers shared by higher-level financial domains, including same-currency addition, subtraction, summation, ratios, and safe Decimal-to-money conversion.

This folder owns the calculation or infrastructure responsibility described above. Select it based on the question the application must answer—not merely because one of its formulas appears somewhere in a larger workflow.

## Industry and workflow fit

**Industries and teams:** Cross-domain financial implementation infrastructure; not a direct business workflow or standalone industry domain.

**Best used when:** Agents maintaining a core financial calculation should inspect this folder when they need an existing safe monetary helper instead of duplicating currency-aware arithmetic.

## Capabilities

- Same-currency money aggregation and arithmetic with rounding at the MajikMoney boundary.
- Non-negative money validation for cost/price/allocation calculations.
- Money ratios using positive denominators and Decimal-to-MajikMoney conversion.

## Typical implementation workflow

Prefer the existing helpers when implementing a financial formula. Validate currency and sign semantics first, retain Decimal precision internally, and convert to MajikMoney only at the intended output boundary.

## Public surface and source map

Internal helpers in `money-calculations.ts`; this folder is not a standalone named package subpath or domain façade.

- **Implementation:** `money-calculations.ts` contains the shared internal helpers; inspect its callers for the intended sign, currency, and rounding semantics.
- **Visibility:** this folder has no public barrel or package subpath. It is an internal implementation dependency, not a consumer-facing import surface.


## Boundaries and non-goals

Treat as an implementation dependency, not a consumer-facing import path. Higher-level code should expose domain-specific methods and use `MajikMoney`; do not introduce a parallel money type.

## Related domains

- [numeric](../numeric/README.md)
- [validation](../validation/README.md)
- [accounting](../accounting/README.md)
- [business-finance](../business-finance/README.md)

## Guidance for coding agents

Before implementing a change in this folder, read this guide and inspect the helper implementation, its neighboring callers, related types, and focused tests. Reuse neighboring domain helpers where their semantics match. Preserve explicit units, currencies, timing, assumptions, and bounded-work behavior; do not silently infer missing business policy.

## Command-line interface

This is a shared infrastructure folder, not a separate QuantiFi domain namespace. The CLI intentionally exposes public calculation namespaces and package-root callables rather than every internal helper, error contract, or type definition in `src/core`.

| Task | Command | Example |
|---|---|---|
| List callable package-root exports | `quantifi operations core --json` | `quantifi operations core --json` |
| Inspect a root-exported operation | `quantifi describe core <operation> --json` | `quantifi describe core <operation> --json` |
| Run a root-exported operation | `quantifi core <operation> --args-json '<json-array>' --json` | `quantifi core <operation> --args-json '<json-array>' --json` |
| List an owning domain's calculations | `quantifi operations <domain> --json` | `quantifi operations basic-finance --json` |

Only operations shown by `quantifi operations core --json` are callable through the `core` group. Internal types and error contracts are consumed by the public domain APIs; they are not CLI commands. See the [CLI Guide](../../../CLI_README.md) for invocation and input details.
