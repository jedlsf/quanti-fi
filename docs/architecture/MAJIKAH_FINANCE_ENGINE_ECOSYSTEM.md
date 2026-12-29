# Majikah Finance Engine Ecosystem — Proposed Architecture

> **Status:** Proposed design for review; no engine implementations are implied by this document.
> **Scope:** Cross-package architecture for reusable Majikah finance engines and an integrated suite.
> **Upstream calculation foundation:** `@thezelijah/quanti-fi`

## 1. Intent

Build a universal ecosystem of independently installable, composable business-finance engines. Each engine owns a distinct business capability and can be used by an external developer on its own. A Majikah Finance Suite can compose the same engines into a unified product without becoming the owner of their domain logic.

The design must support businesses of different sizes and industries, different jurisdictions and accounting policies, and both embedded-SDK and separately deployed use cases.

The central rule is:

**QuantiFi calculates. Engines own business capabilities and workflows. The suite composes engines.**

## 2. Goals

- Reuse QuantiFi for deterministic mathematics, financial formulas, numerical methods, rates, dates, money-aware calculations, and bounded numerical workloads.
- Keep every engine usable independently without requiring the integrated suite.
- Establish explicit ownership of records, policies, calculations, and workflows.
- Avoid circular dependencies and direct access to another engine's internal database or implementation.
- Support versioned contracts, auditability, tenant isolation, idempotent integration, and reproducible calculations.
- Keep jurisdiction-specific, industry-specific, and organization-specific policies replaceable rather than hard-coded into universal foundations.
- Allow an initial modular application deployment and future independent service deployments without changing domain contracts.

## 3. Non-goals

- Do not turn QuantiFi into a business application, ledger, payroll, tax-filing, budgeting, or workflow system.
- Do not start with microservices, a mandatory event bus, or a shared database.
- Do not build every adjacent operational system (HRIS, CRM, ERP, billing, procurement, inventory, banking) as part of the first engine portfolio.
- Do not claim statutory, accounting-standard, tax, payroll, regulatory, or investment compliance merely because a calculation is available.
- Do not create a universal catch-all finance package containing every entity and policy.
- Do not make one engine's internal classes, persistence schema, or database tables another engine's public contract.

## 4. Architecture approaches considered

### A. Layered modular engine ecosystem — selected

Independent engine packages share a small set of stable integration contracts. Each engine has its own domain model, application use cases, and ports. A suite/composition layer wires engines and adapters together.

**Trade-off:** Requires upfront boundaries and contract governance, but supports reuse, independent versioning, testing, and future deployment flexibility.

### B. Fully independent sibling packages

Every engine defines its own integration metadata and cross-domain mappings.

**Trade-off:** Fast to start, but risks repeated definitions for tenant, source, period, audit, identity, event, and idempotency context.

### C. One integrated finance package

All capabilities live in one package or one tightly coupled application.

**Trade-off:** Simplifies early orchestration but undermines independent installation and creates a large dependency and release surface.

Approach A is selected because the product strategy requires both independently consumable engines and an integrated suite.

## 5. Logical layers

```text
External systems and existing Majikah products
(Billing, commerce, SKU catalogue, HRIS, bank feeds, CRM, procurement)
                         |
                Integration adapters
                         |
             Suite / workflow composition
        (orchestration, tenant auth, APIs, UI, jobs)
                         |
         +---------------+----------------+
         |               |                |
    Accounting        Tax Engine       Payroll
         |               |                |
    Budget Engine   Pricing Engine    KPI Engine
         |               |
 Financial Modeling   Costing Engine
         |
    Cash & Runway

       Shared engine contracts / event envelope
                         |
               QuantiFi + MajikMoney
```

The diagram shows logical responsibilities, not mandatory direct package dependencies. Peer engines communicate through public ports/contracts and suite orchestration; they do not import each other's internals.

MajikProduct, MajikService, and MajikSubscription are upstream commercial-domain SDKs that supply optional offering, cost, planning, and metric information through adapters. They are not finance engines and are not mandatory dependencies of finance-engine cores. See [Commercial-Domain SDK Integration](./MAJIKAH_FINANCE_ENGINE_COMMERCIAL_INTEGRATIONS.md) for the source boundaries, engine-by-engine integration matrix, adapter rules, and acceptance criteria.

### Layer 0 — Calculation and money foundations

- `@thezelijah/quanti-fi`: mathematical and financial calculations, numerical methods, formula APIs, date/rate/cash-flow foundations.
- `@thezelijah/majik-money`: currency-bearing value representation and currency-safe arithmetic.
- Physical units remain separate from money.
- Existing QuantiFi formulas should be reused before introducing parallel formula implementations.

### Layer 1 — Minimal interoperability contracts

A proposed `@thezelijah/majik-finance-contracts` package may contain only genuinely cross-engine integration primitives:

- Opaque tenant, actor, business-object, and external-reference identifiers.
- Source/provenance references and calculation/run identifiers.
- Correlation and causation identifiers.
- Idempotency metadata for commands and consumers.
- Versioned integration event envelope and common audit metadata.
- Serialization DTO conventions for dates and monetary values.

This package must not become a shared domain model. Each engine owns its own business entities and invariants. Runtime money values continue to use MajikMoney; any wire-format money DTO is serialization-only and must be reconstructed into MajikMoney at the receiving boundary.

Create this package only after a contract inventory confirms at least two engines need each shared primitive. Avoid speculative abstractions.

### Layer 2 — Independent domain engines

Each engine exposes public use cases and typed contracts. It owns its state and business invariants, and delegates mathematical calculations to QuantiFi.

### Layer 3 — Integration and composition

A suite or consuming application owns orchestration, user experience, transport, authentication, authorization, tenant provisioning, job scheduling, provider credentials, persistence selection, and deployment topology.

Adapters translate between external systems and engine ports. No engine assumes a particular database, web framework, message broker, cloud provider, or UI.

## 6. Engine ownership and boundaries

| Engine | Owns | Does not own |
|---|---|---|
| Accounting | Chart of accounts, journal lifecycle, balanced postings, ledger balances, accounting periods, period close, reversals, reconciliation workflow state, financial reporting projections | Source invoices, sales orders, employee master records, bank-provider feeds, tax-law interpretation |
| Tax | Tax rule packs, jurisdiction and effective-date versions, taxable classifications, tax assessments/calculations, tax obligations and filing work products when supported by a jurisdiction module | General ledger, payroll employee master, commercial invoices, universal statutory tables embedded in QuantiFi |
| Costing | Cost objects, cost pools, drivers, allocation policies, cost model versions, inventory/service cost calculations and cost history | Product catalogue ownership, inventory quantities, sales prices, accounting ledger |
| Pricing | Price books, price versions, commercial rules, discount policies, quotes and price calculation records | Cost source-of-truth, tax-law authority, product/service catalogue ownership |
| Financial Modeling | Model definitions, model versions, dependency graphs, assumptions, forecast runs, scenarios, outputs and provenance | Actual ledger balances, approved budgets, source transactions, hidden market assumptions |
| Budget Management | Budget structures, versions, allocations, ownership, commitments/encumbrances, approvals, revisions and variance snapshots | Ledger posting, supplier invoices, payroll source records, forecast engine internals |
| Cash & Runway | Cash-position snapshots, liquidity views, inflow/outflow projections, burn/runway calculations, reserve policies and funding scenarios | Bank account source-of-truth, invoice ownership, payroll runs, general ledger |
| Payroll | Payroll-specific employee references, compensation components, pay calendars, pay runs, earnings/deductions, payslip records and posting instructions | Full HRIS/employee lifecycle, universal tax rules, general ledger posting authority |
| KPI & Performance | Metric definitions, formula/version metadata, dimensions, targets, observations/snapshots, lineage and performance views | Source financial transactions, ledger facts, employee private data beyond authorized aggregates |

### 6.1 Accounting boundary

Accounting is the system of record for posted accounting entries and balances. Operational systems own the transactions that cause them. Accounting accepts validated posting instructions from those systems, enforces balanced journal invariants, and records immutable posting history.

The first accounting scope should focus on general-ledger foundations. Accounts receivable, accounts payable, invoicing, procurement, and banking integrations can be separate engines or adapters later.

### 6.2 Tax is independent

Tax is a sibling engine, not an Accounting submodule. It serves multiple consumers including Payroll, Pricing, Accounting, invoicing, and commerce.

Tax calculation receives explicitly classified facts and selected, versioned rules. Consumers obtain tax results through an integration port or suite workflow. Accounting receives resulting posting instructions or tax reporting facts; it does not determine tax law.

Jurisdiction packs must be separate, effective-dated, versioned, source-traceable, and independently tested. A generic tax engine must not infer a rate or treatment from locale.

### 6.3 Cash & Runway boundary

The engine combines actual cash information and forecast cash flows from authorized sources. It must distinguish actual, committed, forecast, and scenario-only values. A runway result must retain its assumptions, source snapshots, period, and scenario version.

QuantiFi's StartupFinance methods remain calculation primitives; the engine adds the state and workflow to manage multiple entities, revenue streams, expense schedules, financing events, and alternative scenarios.

### 6.4 Financial Modeling versus Budget Management

Financial Modeling answers: **What may happen under these assumptions?**

Budget Management answers: **What has been planned or authorized, who owns it, what is committed, and how does actual performance compare?**

A budget can consume an approved forecast, but an assumption change in a model must not silently rewrite an approved budget.

### 6.5 Payroll and sensitive information

Payroll consumes employee and time data from an HRIS or workforce source through adapters. It owns payroll-specific snapshots and pay-run records. It requests jurisdictional tax calculations and emits accounting posting instructions.

Payroll data requires strict tenant isolation, fine-grained authorization, encryption, retention controls, and redacted observability. KPI consumers should receive authorized aggregates, not unrestricted personal payroll records.

## 7. Dependency rules

### 7.1 Allowed dependencies

- Every engine may depend on QuantiFi and MajikMoney as appropriate.
- Engines may depend on the minimal finance contracts package once it exists.
- External adapters may depend on the engine contracts they implement.
- The integrated suite may depend on multiple engine packages and adapters.
- MajikProduct, MajikService, and MajikSubscription may be consumed through optional source adapters and engine-owned public ports. None is a mandatory runtime dependency of a finance-engine core.
- Product, Service, Subscription, and SKU systems remain authoritative for their commercial catalogue and offering-level domain data. Finance engines must not duplicate or mutate that ownership.

### 7.2 Prohibited dependencies

- No circular engine dependencies.
- No direct imports of another engine's internal source modules.
- No direct reads/writes against another engine's database.
- No dependency from QuantiFi back into Majikah business engines.
- No mandatory direct dependency from a finance-engine core on MajikProduct, MajikService, or MajikSubscription; source-specific integration belongs in optional adapters or suite composition.
- No suite, UI, API, database, cloud, or provider dependency in a domain core package.
- No engine may treat another engine's event stream as a substitute for a documented query/consistency contract.

### 7.3 Dependency map

| Engine | Calculation foundations | Cross-engine integration | Commercial SDK integration |
|---|---|---|---|
| Accounting | QuantiFi, MajikMoney | Receives validated posting instructions; exposes ledger queries/events | Conditional and indirect: transaction-triggered adapters only; catalogue definitions and forecasts are not posting sources |
| Tax | QuantiFi, MajikMoney | Exposes tax assessment contracts to Payroll, Pricing, Accounting, and commerce | Optional source-specific tax-fact adapters for Product, Service, and Subscription |
| Costing | QuantiFi, MajikMoney | Cost objects, cost pools, allocation policies, and cost history | Optional cost-source adapters for all three SDKs; Service has particularly rich labor/resource inputs |
| Pricing | QuantiFi, MajikMoney | Price books, policy governance, analysis, and quote orchestration | Optional offer/quote adapters for all three SDKs; delegate offer-specific quote semantics to the source SDK |
| Financial Modeling | QuantiFi, MajikMoney | Versioned models, assumptions, scenarios, and forecast runs; reads actuals and external assumptions | Optional planning-source adapters for all three SDKs |
| Budget Management | QuantiFi, MajikMoney | Reads actuals from Accounting and forecasts from Modeling; owns approvals and constraints | Optional proposal inputs from all three SDKs; never changes approved budgets implicitly |
| Cash & Runway | QuantiFi, MajikMoney | Reads actual cash/postings plus billing, payroll, funding, receivables/payables sources | Forecast adapters for all three SDKs; Subscription is especially useful; forecasts are not actual receipts |
| Payroll | QuantiFi, MajikMoney | HR/time adapters; Tax calculation port; Accounting posting port | No direct dependency; service labor rates are not employee compensation |
| KPI & Performance | QuantiFi, MajikMoney where needed | Read/metric adapters from all authorized engines and external systems | Optional metric/observation adapters for all three SDKs with explicit formula and measurement-basis mapping |

This table describes integration value and public ports, not mandatory direct package dependencies. The detailed source capabilities, responsibilities, mapping requirements, ownership rules, adapter groupings, and acceptance criteria are defined in [Commercial-Domain SDK Integration](./MAJIKAH_FINANCE_ENGINE_COMMERCIAL_INTEGRATIONS.md).

## 8. Integration contract rules

- Prefer synchronous command/query APIs when the caller needs an immediate validated result.
- Use versioned events for cross-engine notification and downstream projections, not as the only authoritative record.
- Event envelopes should carry event ID, event type, schema version, occurred-at timestamp, tenant reference, source, correlation ID, causation ID, actor/audit context where applicable, and a typed payload.
- Consumers must be idempotent and tolerate duplicate delivery. Ordering is scoped to an aggregate or source stream; do not assume global ordering.
- Use transactional outbox/inbox patterns when a committed business transaction must reliably publish an event.
- Keep event payloads minimal; use references for sensitive or large objects.
- Commands must have explicit authorization and idempotency semantics.
- Distinguish effective date, transaction date, accounting date, and processing timestamp.
- Every derived forecast, report, assessment, or KPI snapshot should record formula/version, source references, and material assumptions.
- Do not rely on a shared database or cross-engine table joins as an integration contract.

## 9. Standard engine package structure

Each engine should use a consistent, modest structure:

```text
src/
  domain/          entities, invariants, policies, domain events
  application/     command/query use cases and orchestration
  ports/           repository, clock, ID, provider and integration interfaces
  contracts/       public input, output, command, query and event types
  adapters/        optional concrete adapters; never leak them into domain
  index.ts         deliberately curated public exports
test/
  unit/
  integration/
  contract/
  security/
examples/
docs/
  README.md
  API_REFERENCE.md
  ARCHITECTURE.md
  SECURITY.md
```

Do not create empty folders or speculative abstractions. Split runtime adapters into separate packages only when their dependencies or release cadence justify it. Domain packages remain persistence- and transport-agnostic.

## 10. Universal requirements

- Tenant-scoped identity and authorization at every persisted-data boundary.
- Explicit actor, source, timestamp, correlation, and audit metadata for state changes.
- Append-only financial posting history; corrections use reversals/adjustments rather than rewriting finalized records.
- Effective-dated and versioned policies and calculation inputs.
- Exact decimal/currency handling through MajikMoney and QuantiFi; never use binary floating-point for ledger monetary amounts.
- Explicit date, timezone, calendar, period, rate, tax, and rounding conventions.
- Idempotent commands, event consumers, retries, and external callbacks.
- Data minimization, encryption, retention/deletion policy, and redacted logs for sensitive information.
- Reproducible calculations with input snapshots, formula version, and source provenance.
- Stable public exports, JSDoc, compatibility policy, package verification, and consumer-install smoke tests.
- No regulatory or standards-compliance claim without jurisdictional scope and independent evidence.

## 11. Universal versus jurisdiction-specific design

The engine kernel defines neutral contracts and extension points. Local rules belong in independently versioned jurisdiction packs or adapters.

Examples include tax computation, payroll withholding/contributions, statutory payroll calendars, accounting presentation rules, statutory reports, and regulatory filing formats. Each pack must state jurisdiction, effective dates, source authority, version, supported cases, exclusions, and test evidence.

Universal architecture does not mean one generic formula or one rule set is correct everywhere.

## 12. Proposed delivery order

This is a dependency-aware sequencing outline, not an implementation task list. The work can overlap where public contracts are stable. Commercial SDK adapters should be delivered as vertical slices alongside their first consumers rather than deferred until every engine exists.

1. **Ecosystem foundation:** package conventions, source/target port patterns, versioning, tenant/audit/idempotency metadata, provenance, contract tests, and source-status vocabulary. Inventory the public MajikProduct, MajikService, and MajikSubscription contracts; extract only repeated shared primitives.
2. **Accounting + Tax:** build the general-ledger foundation and the independent Tax kernel/rule-pack architecture. These can proceed in parallel once the foundation and integration boundaries are agreed. Define transaction tax facts and posting contracts; never post from catalogue definitions or forecasts.
3. **Costing + Financial Modeling:** develop enterprise cost objects/pools/allocations and versioned model/assumption/scenario foundations. Their core work can proceed in parallel. Add Product, Service, and Subscription cost-source and planning-source adapters as the target contracts stabilize.
4. **Pricing + Payroll:** Pricing builds price governance and orchestration over offer-specific quote APIs after Costing and Tax ports are usable. Payroll develops its independent pay-run domain against Accounting and Tax ports; these streams can overlap. Payroll must not depend directly on the commercial catalogue SDKs.
5. **Budget Management:** build budgets, versions, allocations, commitments, approvals, revisions, and variance analysis after Accounting actuals and Financial Modeling forecasts are available. Commercial forecasts and cost plans are proposal inputs, never budget authority.
6. **Cash & Runway:** build actual cash snapshots, scheduled flows, burn, runway, reserves, and funding scenarios. Add commercial forecast sources alongside authoritative billing, payments, settlement, receivables/payables, Payroll, Accounting, and bank integrations.
7. **KPI & Performance:** build versioned metrics, targets, observations, snapshots, and lineage after source semantics stabilize. Add Product, Service, and Subscription metric adapters with explicit formula, period, and denominator mapping.
8. **Integrated suite and adapter packaging:** compose workflows, access control, APIs, UI, observability, and deployment adapters. Extract independently installable integration packages only when real consumers and release needs justify them.

Accounting and Tax are independent; neither must be implemented as a submodule of the other. Costing and Financial Modeling can begin in parallel after foundation contracts. Pricing needs stable Costing and Tax ports for richer integrated workflows, while Payroll can proceed in parallel once Accounting and Tax contracts are stable. Budget follows Accounting and Modeling; Cash benefits from Accounting and Payroll; KPI is best built after source semantics are stable.

See [Commercial-Domain SDK Integration](./MAJIKAH_FINANCE_ENGINE_COMMERCIAL_INTEGRATIONS.md) for the detailed adapter delivery strategy, source ownership, and integration acceptance criteria.

Build a vertical slice and independently validated release for each engine before expanding its scope. Work can be parallelized only after shared contracts and interfaces are agreed.

## 13. Calls to preserve

- The product strategy is both standalone engines and an integrated suite.
- The design target is universal; no single country or industry is the default.
- QuantiFi remains the upstream calculation library and is not absorbed into a new finance monolith.
- Tax remains independent of Accounting.
- Engine cores remain independent of specific transport, database, cloud, UI, and provider technology.
- The proposed shared contracts package is intentionally thin and must be justified by repeated use.
- Initial engine list: Accounting, Tax, Costing, Pricing, Financial Modeling, Budget Management, Cash & Runway, Payroll, and KPI & Performance.
- Adjacent operational systems are connected through adapters and are not silently added to this initial scope.

## 14. Review questions

1. Should the shared contracts package be created as a distinct package, or should its first few contracts live in the initial engines until repeated reuse is demonstrated? The proposal favors a minimal package only after a contract inventory.
2. Should Accounting begin with a general-ledger-only scope, leaving AP/AR, invoicing, and bank feeds to future engines/adapters? The proposal favors general-ledger-first.
3. Which first jurisdiction should receive a concrete Tax/Payroll rules pack? The architecture remains universal, but each initial pack needs a bounded jurisdiction and authoritative sources.
