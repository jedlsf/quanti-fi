# Errors

> **Classification:** Shared infrastructure  
> **Location:** `src/core/errors/`

## Purpose and ownership

Stable error types and machine-readable error codes used consistently across QuantiFi public calculations and validation boundaries.

This folder owns the calculation or infrastructure responsibility described above. Select it based on the question the application must answer—not merely because one of its formulas appears somewhere in a larger workflow.

## Industry and workflow fit

**Industries and teams:** Every application integrating the SDK; developer tooling, APIs, financial services, and test suites.

**Best used when:** Use this when handling, surfacing, or testing a defined QuantiFi failure rather than relying on message text or generic exceptions.

## Capabilities

- `QuantiFiError` provides a stable error contract and codes for validation, numeric, collection, and resource-boundary failures.
- Supports structured details for identifying the invalid input or failed calculation condition.

## Typical implementation workflow

Catch `QuantiFiError` at the integration boundary, branch on its stable code, and present a safe user-facing message. Preserve details internally for diagnostics; do not make control flow depend on human-readable message strings.

## Public surface and source map

`QuantiFiError` and its error contract from `errors/index.ts`.

- **Domain barrel:** `src/core/errors/index.ts` (where the folder has a public barrel).
- **Implementation:** inspect the adjacent `.ts` modules for the exact method signatures, input validation, formula conventions, and result types.
- **Package imports:** prefer named exports from `@thezelijah/quanti-fi` or a package subpath explicitly declared in `package.json` `exports`. Never deep-import an implementation file from a consumer application.


## Boundaries and non-goals

Do not swallow errors or silently replace failed financial calculations with zero. Do not invent new error codes when an existing code already expresses the failure.

## Related domains

- [validation](../validation/README.md)
- [numeric](../numeric/README.md)
- [utils](../utils/README.md)

## Guidance for coding agents

Before implementing a change in this folder, read this guide and inspect its barrel, implementation, types, and focused tests. Reuse neighboring domain helpers where their semantics match. Preserve explicit units, currencies, timing, assumptions, and bounded-work behavior; do not silently infer missing business policy.

## Command-line interface

This is a shared infrastructure folder, not a separate QuantiFi domain namespace. The CLI intentionally exposes public calculation namespaces and package-root callables rather than every internal helper, error contract, or type definition in `src/core`.

| Task | Command | Example |
|---|---|---|
| List callable package-root exports | `quantifi operations core --json` | `quantifi operations core --json` |
| Inspect a root-exported operation | `quantifi describe core <operation> --json` | `quantifi describe core <operation> --json` |
| Run a root-exported operation | `quantifi core <operation> --args-json '<json-array>' --json` | `quantifi core <operation> --args-json '<json-array>' --json` |
| List an owning domain's calculations | `quantifi operations <domain> --json` | `quantifi operations basic-finance --json` |

Only operations shown by `quantifi operations core --json` are callable through the `core` group. Internal types and error contracts are consumed by the public domain APIs; they are not CLI commands. See the [CLI Guide](../../../CLI_README.md) for invocation and input details.
