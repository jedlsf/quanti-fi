# QuantiFi Package Foundation Scaffold Implementation Plan

> For agentic workers: execute this foundation scaffold in an isolated branch. Steps use checkbox syntax.

**Goal:** Turn the planning-only repository into a buildable, typed ESM package skeleton with explicit public entrypoints for every formula domain and the cross-cutting tax and utility modules.

**Architecture:** Preserve one package, one root QuantiFi façade, 18 static domain façades, and dedicated Tax and Utils subpaths. Create placeholders only; calculation behavior remains assigned to the shared-kernel, tax, and domain implementation phases.

**Tech Stack:** TypeScript 7.1.x, NodeNext ESM, Vitest 5.1.x, Majik Money 2.2.x, decimal.js 10.6.x, Node package-export verification.

**Spec:** docs/superpowers/specs/2026-12-28-quanti-fi-design.md and docs/superpowers/specs/2026-12-28-tax-profile-context-design.md

## Global constraints

- Package name is @thezelijah/quanti-fi; initial version is 0.1.0.
- Package format is ESM with explicit export-map entries; no wildcard exports.
- Node engine follows the selected Vitest support range.
- Currency-bearing values use MajikMoney; no replacement money type.
- Shared scalar financial arithmetic uses an isolated Decimal context when implemented.
- Domain classes are static façades with private constructors and no mutable calculation state.
- Placeholder classes and barrels must not claim formulas are implemented.
- QuantiFi cannot depend on higher-level Majikah SDKs or Majik Invoice.
- Tax is cross-cutting, not a nineteenth formula domain.
- Relative ESM source imports use .js specifiers.

## Review focus

1. Every package export points to emitted runtime and declaration files.
2. Root façade references match all named exports.
3. Folder, class, subpath, and catalogue names agree.
4. Placeholder classes contain no invented methods or formulas.
5. Build scripts are cross-platform and match the declared Node engine.

## File structure

- package.json: ESM metadata, dependencies, scripts, export map.
- tsconfig files and vitest.config.ts: strict compiler, build, typecheck, and test configuration.
- src/index.ts and src/quanti-fi.ts: named root API and static façade.
- src/core/<domain>/: placeholder class and public index.ts for each formula domain.
- src/core/tax/: Tax, TaxProfile, TaxContext placeholders and planned tax modules.
- src/core/utils/: utility barrel and responsibility-based subfolder barrels.
- src/core/<shared-module>/index.ts: shared mathematical infrastructure barrels.
- test/public-api.test.ts: root export and façade consistency checks.
- scripts/: portable cleanup and package export verification.
- CHECKLIST.md, ROADMAP.md, MASTERPLAN.md: independent project execution controls.
- .github/PULL_REQUEST_TEMPLATE.md: standard review requirements.

## Task 1: Package manifest and tooling

- [ ] Create package.json with 21 explicit exports: root, 18 formula domains, tax, and utils.
- [ ] Add strict base, build, and typecheck TypeScript configurations.
- [ ] Add Vitest configuration and scripts for build, typecheck, test, package verification, and the consolidated check command.
- [ ] Add package verification and build cleanup scripts.
- [ ] Validate manifest and reject wildcard exports.

## Task 2: Public API and source scaffold

- [ ] Create all 18 placeholder domain classes and matching index.ts barrels.
- [ ] Create root index, core index, and static QuantiFi façade.
- [ ] Create Tax, TaxProfile, and TaxContext placeholders plus tax module barrels.
- [ ] Create shared-core and utility subfolder barrels.
- [ ] Add public API scaffold tests.

## Task 3: Project controls and design finalization

- [ ] Create root CHECKLIST.md, ROADMAP.md, and MASTERPLAN.md.
- [ ] Move roadmap authority to the root and leave a docs/ compatibility pointer.
- [ ] Add pull-request template.
- [ ] Update README and mark architecture/tax designs finalized without claiming runtime formula support.

## Task 4: Verification

- [ ] Run typecheck, tests, build, and package verification when dependencies are installed.
- [ ] Run a Node smoke test against emitted root and subpath modules.
- [ ] Review package export map against each source barrel.
- [ ] Review diff for scope creep, broken links, and false completion claims.
