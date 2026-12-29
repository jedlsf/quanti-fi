# Utilities

> **Classification:** Shared infrastructure  
> **Location:** `src/core/utils/`

## Purpose and ownership

Stable utility entrypoint for payload building/parsing, input inspection, migrations, and cash-flow/scenario factories.

This folder owns the calculation or infrastructure responsibility described above. Select it based on the question the application must answer—not merely because one of its formulas appears somewhere in a larger workflow.

## Industry and workflow fit

**Industries and teams:** SDK integrations, persisted calculation payloads, import/export workflows, and application adapters.

**Best used when:** Choose this when integrating or validating serialized QuantiFi payloads, creating supported reusable objects, inspecting untrusted payload structures, or migrating stored payload versions.

## Capabilities

- Payload construction and parsing with bounded structural validation and defensive handling.
- Factories for cash-flow and scenario records.
- Inspection utilities for payload structure.
- Migration and upgrade helpers for supported stored payloads.

## Typical implementation workflow

Use the public `utils` entrypoint for supported serialization/factory/migration tasks. Treat external payloads as untrusted, validate before use, and persist schema/version metadata needed for migrations.

## Public surface and source map

Public `utils/index.ts` re-exports nested `payload`, `factories`, `inspection`, and `migrations` modules.

- **Domain barrel:** `src/core/utils/index.ts` (where the folder has a public barrel).
- **Implementation:** inspect the adjacent `.ts` modules for the exact method signatures, input validation, formula conventions, and result types.
- **Package imports:** prefer named exports from `@thezelijah/quanti-fi` or a package subpath explicitly declared in `package.json` `exports`. Never deep-import an implementation file from a consumer application.


## Boundaries and non-goals

This is not a business calculation domain or a general-purpose persistence/database adapter. Do not bypass schema validation or treat payload parsing as proof that underlying assumptions are correct.

## Related domains

- [validation](../validation/README.md)
- [errors](../errors/README.md)
- [cash-flow](../cash-flow/README.md)
- [modeling](../modeling/README.md)

## Guidance for coding agents

Before implementing a change in this folder, read this guide and inspect its barrel, implementation, types, and focused tests. Reuse neighboring domain helpers where their semantics match. Preserve explicit units, currencies, timing, assumptions, and bounded-work behavior; do not silently infer missing business policy.
