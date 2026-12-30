# Formula Catalogue

## Purpose and ownership

The catalogue is the machine-readable metadata view of the human-maintained formula scope in `docs/FORMULA_CATALOG.md`. It describes stable IDs, domains, public API references, parameter/return types, source IDs, implementation state, validation state, and consumer wire compatibility.

It does not implement, wrap, or execute formulas. The formula methods remain owned by their existing domain modules.

## Generated source

`src/core/catalog/formula-catalog.generated.ts` is generated from:

1. `docs/FORMULA_CATALOG.md` for formula IDs, domain placement, human descriptions, conventions, source references, and explicit status labels.
2. Public TypeScript source declarations and JSDoc for method signatures and type metadata.

The generator uses the TypeScript 6 JavaScript Compiler API through the pinned `typescript-compiler-api` alias. The repository's normal typecheck and build remain on TypeScript 7.1.2, invoked through its explicit binary path. This separation is intentional: the current TypeScript 7 compiler package does not expose the legacy JavaScript Compiler API required for declaration introspection.

Do not edit the generated file. Run:

```sh
npm run catalog:generate
npm run catalog:check
```

The generator runs before typecheck, tests, and build. It is deterministic and fails on duplicate IDs or formula rows with an unresolvable domain.

## Public API

Import `getFormulaCatalog`, `getFormulaDescriptor`, `listFormulaCatalog`, `searchFormulaCatalog`, `listFormulaDomains`, and `getFormulaCatalogStats` from the package root or `@thezelijah/quanti-fi/catalog`.

The exported descriptors are recursively frozen and metadata-only. No functions, constructors, executable expressions, or closures are included.

## Type metadata and wire safety

Decimal values are represented as decimal strings, `MajikMoney` as amount string plus explicit currency code, BigInt as base-10 strings, and dates as explicit ISO strings. Object/interface properties are bounded and recursively described. Callback types, opaque class instances, unresolved declarations, and unsupported types are not marked as directly JSON-compatible.

MCP compatibility is descriptive only. A consuming server still requires a static, reviewed adapter for every formula it exposes. This catalogue is not a dynamic method dispatcher.

## Status semantics

- `implemented`: a public implementation is documented in the formula catalogue and resolved to a current TypeScript declaration.
- `planned`: no current public operation was resolved.
- `in-progress`: explicitly marked by the human catalogue.
- `deferred`: explicitly deferred by the human catalogue.
- `validated`: the formula catalogue explicitly records validated status; otherwise validation remains `pending`.

Implementation and validation status are independent. Never infer validation from a passing smoke test or the existence of a method.
