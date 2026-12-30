# Formula Catalogue API Architecture

## Purpose

Expose QuantiFi's formula coverage as a stable, typed, machine-readable package API. This enables MCP servers, documentation tooling, SDK consumers, and other integrations to discover existing calculations without scraping Markdown or maintaining a competing formula registry.

## Source-of-truth boundaries

- `docs/FORMULA_CATALOG.md` owns human-readable formula IDs, domain placement, descriptions, formula conventions, research source IDs, and explicit status labels.
- TypeScript declarations and JSDoc own actual public API names, parameter types, return types, and method documentation.
- The generator joins those two sources into a deterministic metadata snapshot.
- `src/core/catalog` exposes immutable lookup/list/search functions over that generated snapshot.
- Existing domain modules remain the only implementation owners. Catalogue descriptors never contain executable references.

## Build-time generation

`scripts/generate-formula-catalog.mjs` uses the TypeScript 6 JavaScript Compiler API to inspect public source declarations. QuantiFi's normal typecheck and build continue to use TypeScript 7.1.2. The `typescript-compiler-api` npm alias pins the TypeScript 6.0.2 API separately because TypeScript 7.1.2 does not expose the legacy JavaScript Compiler API used by this declaration-inspection tool. The build scripts invoke the TypeScript 7 compiler by explicit file path so the two package binaries cannot collide.

The generator parses the formula tables in `docs/FORMULA_CATALOG.md` and joins each stable ID to public API references in the row or, where a row omits the API column, to a JSDoc `Formula ID:` reference.

The generated TypeScript file is written to `src/core/catalog/formula-catalog.generated.ts`. It is generated output, ignored by Git, and recreated by npm lifecycle hooks before typecheck, tests, and builds. Runtime modules do not read Markdown or invoke the TypeScript compiler.

The generator fails on duplicate IDs and unknown formula domains. A missing or ambiguous TypeScript declaration is preserved as an unresolved/unsupported API reference rather than guessed into a callable method.
## Formula descriptor

A descriptor is emitted per stable formula ID. Its fields include:
- `id`: stable formula identifier;
- `domainId`, `domainName`, `domainCategory`: owning domain taxonomy;
- `name`, `description`: human-facing metadata;
- `sourceIds`: traceability identifiers from the source register;
- `implementationStatus`: planned, in-progress, implemented, or deferred;
- `validationStatus`: pending, validated, or not-applicable;
- `mcpCompatibility`: direct, partial, adapter-required, or unsupported;
- `operations`: one or more public TypeScript declarations associated with the formula ID;
- `source`: human catalogue path and row line.

One formula may map to multiple operations, such as rounding families or curve operations. Grouped formula IDs remain individually searchable. When a documentation row groups multiple IDs and API references, the generator pairs them by order only when the counts match; otherwise it preserves the row's references without claiming an exact one-to-one mapping.

## Type conversion

The compiler-derived metadata converts:
- `DecimalInput` and `QuantiFiDecimalInstance` to a decimal-string wire type;
- `MajikMoney` to an object with decimal amount string and explicit currency code;
- `bigint` to a base-10 integer string;
- `Date` to an explicit ISO datetime string;
- arrays, unions, tuples, and bounded object/interface shapes recursively.

Opaque class instances, callback/function parameters, unresolved symbols, recursive shapes, objects exceeding the property bound, and unsupported TypeScript types are marked as requiring a specialized adapter or unsupported. The generator never fabricates a schema for an unknown type.

## Public functions

- `getFormulaCatalog()`: immutable full snapshot.
- `getFormulaDescriptor(id)`: exact ID lookup.
- `listFormulaCatalog(options?)`: domain/status/compatibility filtering.
- `searchFormulaCatalog(query, options?)`: case-insensitive metadata search.
- `listFormulaDomains()`: domain taxonomy with formula counts.
- `getFormulaCatalogStats()`: schema version and aggregate counts.

All returned catalogue values are recursively frozen. Searches are bounded to 256 characters and never execute code.

## Status and safety semantics

Implementation and validation are distinct. Unless a row explicitly says Validated, validation status remains pending. A direct wire-compatible operation is not automatically approved for MCP execution: the consuming integration must create a reviewed static executor and validate any required adapter. The catalogue never supports user-controlled property lookup, reflection, dynamic import, expression evaluation, or execution.

## Versioning and compatibility

The catalogue schema version is independent of the npm package version. Breaking descriptor changes require a major schema version. New optional metadata and new formula IDs can be additive changes. The package API is exported through `@thezelijah/quanti-fi/catalog` and the root `QuantiFi.Catalog` namespace.
