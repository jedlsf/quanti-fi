# Commercial-Domain SDK Integration with the Majikah Finance Engines

> **Status:** Proposed architecture; adapter implementations and runtime dependencies are not introduced by this document.
> **Parent architecture:** [Majikah Finance Engine Ecosystem](./MAJIKAH_FINANCE_ENGINE_ECOSYSTEM.md).
> **Commercial source SDKs:** [MajikProduct](https://github.com/jedlsf/majik-product), [MajikService](https://github.com/jedlsf/majik-service), and [MajikSubscription](https://github.com/jedlsf/majik-subscription).

## 1. Purpose

Define how the finance-engine ecosystem integrates with MajikProduct, MajikService, and MajikSubscription without duplicating their commercial-domain responsibilities or creating unnecessary package coupling.

The three SDKs are upstream commercial-domain systems. They describe offerings and their commercial or operational context. Finance engines consume selected information from those systems to perform broader financial policies, workflows, controls, forecasting, and reporting.

The governing principles are:

- **Commercial SDKs own their offering domains.** Product, service, and subscription definitions remain authoritative in their respective SDKs or consuming applications.
- **Finance engines own finance capabilities.** Engines own their financial records, policies, workflows, calculations, and invariants within their documented boundaries.
- **QuantiFi calculates.** Engines and commercial SDKs use QuantiFi and MajikMoney for applicable mathematical and monetary foundations.
- **Adapters translate.** Integration adapters map source-specific public contracts to the consuming engine's public ports and contracts.
- **Integration is optional.** A finance engine must remain independently usable without any of the three commercial SDKs or the integrated Majikah suite.

## 2. Upstream commercial SDK responsibilities

These descriptions reflect the current public boundaries of the three SDKs. Their runtime capabilities must be checked against the versioned public API rather than inferred from product names.

| SDK | Owns and provides | Important boundary |
|---|---|---|
| **MajikProduct** | A separately catalogueable product or offer; product metadata and lifecycle; base and tiered prices; cost components and unit profitability; aggregate inventory state; monthly sales forecasts and supply plans; product-level financial estimates. | It does not own customer orders, payment collection, demand-prediction algorithms, a multi-warehouse inventory system, tax calculation, accounting entries, or company-wide cash forecasts. Forecasts and product estimates are not actual transactions. |
| **MajikService** | A service offering; composable quotes; fixed, variable, labor, and resource costing; availability and capacity policies; booking and rental records; usage-related inputs and policies; service planning and financial estimates. | It is an in-memory domain SDK, not a database, payment processor, reservation-locking system, tax engine, payroll system, or complete customer/resource directory. Availability depends on caller-supplied snapshots. Quotes and cost estimates are not accounting postings or realized cash. |
| **MajikSubscription** | A reusable subscription-plan definition; billing terms; recurring and one-time pricing; seats, usage, add-ons, and feature entitlements; resource costing; subscriber forecasts; MRR, ARR, retention, ARPU, and assumption-based LTV/CAC estimates. | A plan is not an individual customer's subscription agreement. The SDK does not collect payments, create invoices, schedule renewals, persist measured usage, enforce access, or establish realized receipts. |

These SDKs are not substitutes for the finance engines. They already calculate offer-level prices, costs, and selected financial estimates; finance engines must preserve those useful capabilities rather than create competing implementations of the same offering-level rules.

## 3. Dependency policy

### 3.1 No mandatory commercial-SDK dependency in engine cores

**None of the nine finance-engine core packages should have a mandatory runtime dependency on MajikProduct, MajikService, or MajikSubscription.**

An engine may define an integration port that expresses the information it needs in engine-owned public contracts. A separate adapter or suite composition module may depend on the relevant commercial SDK and implement that port.

This gives consumers three choices:

1. Use a finance engine without any commercial SDK.
2. Use a finance engine with one or more optional commercial adapters.
3. Use the integrated suite to compose the SDKs, engines, and adapters.

### 3.2 Adapter dependency direction

```text
MajikProduct ---------+
MajikService ---------+--> Optional source adapter --> Finance-engine public port
MajikSubscription ---+                                |
                                                       v
                                                Finance-engine core
                                                       |
                                                       v
                                                QuantiFi + MajikMoney
```

An adapter may import only supported public package entry points and exported contracts. It must not import `src/**`, `dist/core/**`, or other internal implementation paths.

The engine core must not import the adapter, source SDK, suite, transport, database, cloud provider, or UI. The suite or consuming application wires the implementation to the engine port.

### 3.3 No universal commercial-offer abstraction

Do not force product, service, and subscription models into one catch-all shared offer entity. Their semantics differ: inventory and product supply are not service capacity; service bookings are not subscription agreements; subscription plan definitions are not active customer contracts.

Adapters should map each source into the smallest engine-owned contract needed for a specific use case. Reuse shared integration metadata only when repeated use across multiple engines justifies it. Preserve source identifiers and provenance rather than copying ownership.

### 3.4 Optional package placement

Begin with adapter modules in the suite or a dedicated integration workspace where this keeps development and release overhead proportionate. Extract separately installable adapter packages only when at least one of the following is true:

- The adapter has independent consumers outside the integrated suite.
- Its dependency set or release cadence differs materially from the engine or suite.
- It needs a separately controlled security, jurisdiction, or provider boundary.
- Its implementation and contract test surface are substantial enough to justify an independent package.

Do not create nine-by-three adapter packages simply because there are nine engines and three SDKs. Group adapters around coherent source and use-case boundaries.

## 4. Engine-by-engine integration matrix

The ratings indicate the value of an optional integration, not a mandatory engine dependency.

| Finance engine | MajikProduct | MajikService | MajikSubscription | Recommended integration |
|---|---|---|---|---|
| **Accounting** | Conditional | Conditional | Conditional | Indirect, transaction-triggered posting adapters. Use actual orders, completed service transactions, subscription agreements, invoices, payments, refunds, and other authoritative transaction records as applicable. Catalogue definitions and forecasts alone must never create ledger postings. |
| **Tax** | High | High | High | Source-specific tax-fact adapters for product classifications and sale lines, service quote/transaction lines, and subscription recurring or one-time charge lines. Tax owns jurisdictional rules and assessments. |
| **Costing** | High | Very high | High | Adapters for product cost components, service labor/resource/direct and indirect costs, and subscription recurring resource/shared-pool costs. Costing extends these into organization-wide cost models and allocations. |
| **Pricing** | Very high | Very high | Very high | Adapters for offer definitions and existing quote calculators. Pricing owns cross-offer price governance, price books, policy analysis, simulations, and orchestration; it must not reimplement every SDK's quote semantics. |
| **Financial Modeling** | Very high | Very high | Very high | Read adapters for versioned product, service, and subscription plans, forecasts, costs, and commercial assumptions. Modeling owns consolidated models, assumptions, scenarios, and forecast runs. |
| **Budget Management** | Medium | Medium | Medium | Optional inputs for planned sales, supply, service delivery, recurring resources, and operating-cost assumptions. Budget owns approved amounts, allocations, commitments, approvals, and revisions. |
| **Cash & Runway** | Medium | High | Very high | Forecast-source adapters for product sales/supply assumptions, service bookings and delivery expectations, and subscription subscriber/recurring-revenue forecasts. These are not actual cash receipts. |
| **Payroll** | None direct | Low, indirect only | None direct | No direct commercial-SDK dependency. Service labor-cost rates are not employee compensation or payroll records. Payroll may publish authorized labor-cost outputs to Costing, Accounting, Modeling, and Cash & Runway. |
| **KPI & Performance** | High | High | Very high | Metric/observation adapters for product margins and inventory measures, service economics/capacity measures, and subscription revenue/retention/acquisition measures. KPI owns metric definitions, target versions, lineage, and snapshots. |

## 5. Integration details by engine

### 5.1 Accounting — transaction-level, not catalogue-level

Accounting is the authoritative system of record for posted journal entries and ledger balances. The three commercial SDKs can provide contextual references, but they do not by themselves establish that an economic event has become an accounting transaction.

- **Product:** A product definition, price, inventory counter, or sales forecast is not a sale or posting. Integrate through the order, fulfilment, invoice, payment, refund, or other transaction system that owns the actual event.
- **Service:** A service definition or quote is not earned revenue. A booking or rental lifecycle may provide operational context, but posting requires the applicable completion, billing, settlement, deposit, and recognition facts from their authoritative workflows.
- **Subscription:** A reusable plan and its MRR/ARR estimate are not a customer agreement, invoice, renewal, or payment. Integrate through a future or external agreement/billing/payment workflow and its actual events.

Posting adapters must supply validated, balanced posting instructions with accounting dates, source references, currency, and idempotency context. Accounting must not import commercial SDK internals or read their storage directly.

### 5.2 Tax — common tax service, source-specific facts

All three commercial SDKs are useful sources of facts for a tax assessment. Adapters should supply the relevant transaction lines, amount basis, currency, product/service classification, customer/transaction context where available, and effective date.

Tax remains responsible for jurisdiction selection, effective-dated rule packs, taxability decisions, calculation, rounding policy, assessment provenance, and supported filing workflows. A source category or locale is not sufficient to infer tax treatment. The resulting explicit tax lines can be passed to the relevant offer quote or transaction workflow.

### 5.3 Costing — offering costs versus enterprise costing

The commercial SDKs retain their existing offer-level cost definitions and calculations:

- **MajikProduct:** product cost components, unit cost, unit profitability, and product-level COGS estimates.
- **MajikService:** direct/indirect, fixed/variable, labor/resource cost plans, detailed service cost estimates, and service unit economics.
- **MajikSubscription:** recurring resource costs, subscriber/usage cost drivers, shared-pool allocations, cost of service, and per-subscriber estimates.

The Costing Engine should add capabilities that span offers and organizations: cost objects, enterprise cost pools, allocation drivers and policies, cross-offer cost attribution, cost-model versions, cost history, and controlled cost analysis.

Do not create two authoritative versions of the same cost component or silently overwrite commercial SDK state. Where a source estimate is reused, preserve its currency, scope, period, completeness status, assumptions, source SDK/schema version, and provenance. A shared-cost allocation produced by Costing should be returned through an explicit contract and applied by the owning workflow where appropriate.

### 5.4 Pricing — governance and orchestration, not duplicate quote engines

Each commercial SDK already owns offer-specific price structures and deterministic quote behavior:

- **MajikProduct:** base prices, quantity tiers, and product order-line price selection.
- **MajikService:** time, quantity, session, booking, project, usage, recurring, rental, module, add-on, deposit, tier, and adjustment composition.
- **MajikSubscription:** recurring and one-time components, seat/unit/usage charging, volume and graduated tiers, add-ons, adjustments, and subscription quote calculation.

The Pricing Engine should provide broader price governance: shared price books and versions, organization-level commercial policies, cross-offer simulations, target-margin analysis, discount governance, approval workflows, and pricing recommendations.

Where an exact offer-level quote is required, the adapter should invoke the source SDK's supported public quote API and map the result. Do not independently reproduce its tier selection, proration, deposit, usage, or recurring interval rules. Avoid mutating the commercial catalogue directly; publish approved changes through the owning application or an explicit source-domain command.

### 5.5 Financial Modeling — versioned commercial assumptions

All three SDKs can supply model inputs:

- **MajikProduct:** monthly sales forecasts, expected selling prices, cost assumptions, supply plans, and product-level estimates.
- **MajikService:** demand/supply assumptions, pricing and cost plans, booking/rental/usage expectations, and service-level financial estimates.
- **MajikSubscription:** subscriber movements, recurring and one-time pricing assumptions, usage and seat assumptions, recurring costs, and subscription metric bases.

Financial Modeling owns the consolidated model definition, assumption sets, dependency graph, scenario versions, forecast runs, outputs, and provenance. It must distinguish plan definitions, forecasts, actual observations, committed values, and scenario-only assumptions. It should not write forecast changes back into the source catalogue or treat a source estimate as an actual result.

### 5.6 Budget Management — planning inputs, never budget authority

Commercial SDK forecasts and cost plans can inform budget proposals and operating assumptions. Examples include product supply requirements, service delivery capacity/cost, and subscription infrastructure costs.

Budget Management remains the authority for budget versions, ownership, cost-center allocations, commitments, encumbrances, approvals, revisions, and actual-versus-budget views. Changes to commercial forecasts must not silently change an approved budget. Budget constraints may be exposed to consuming workflows through explicit contracts, but the commercial SDKs remain independently usable.

### 5.7 Cash & Runway — distinguish revenue estimates from cash

All three can provide forecast inputs, but none is a complete source of cash receipts:

- **MajikProduct:** expected product sales and supply/COGS plans can inform forecast inflows and outflows. A sales forecast is not an order, invoice, or receipt.
- **MajikService:** bookings, rentals, recurring service charges, deposits, and delivery costs can inform expected timing. A quote or booking is not proof of payment or recognized revenue; refundable deposits must remain separately identified.
- **MajikSubscription:** subscriber movement, MRR/ARR, recurring charges, and recurring costs can inform expected revenue and expense schedules. MRR is not cash collected; ARR is not guaranteed future cash; a plan is not an active customer agreement.

Cash & Runway must obtain actual balances and movements from bank, payment, settlement, billing, receivables/payables, and accounting sources as appropriate. It must model payment timing, collection assumptions, refunds, deferred/recognized revenue where applicable, payment terms, and cash-flow classification explicitly. Every value must retain its status: actual, committed, forecast, or scenario-only.

### 5.8 Payroll — no direct commercial dependency

Payroll owns payroll-specific employee references, compensation components, pay calendars, pay runs, earnings, deductions, and payslip records. MajikService labor rates and cost estimates describe service-delivery costs; they do not establish an employee's compensation, entitlement, withholding, contribution, or net pay.

Payroll should expose authorized actual and forecast labor-cost outputs to Costing, Accounting, Financial Modeling, and Cash & Runway through their public contracts. A service-cost adapter may consume costing outputs where explicitly required, but neither MajikService nor another commercial SDK should become the payroll source of truth.

### 5.9 KPI & Performance — metrics with preserved semantics

All three SDKs can provide source observations or derived measures. Examples include product unit margin and inventory availability; service contribution, break-even, booking, and capacity measures; and subscription MRR, ARR, churn, GRR, NRR, ARPU, LTV, CAC payback, and LTV:CAC.

KPI owns the canonical metric definition, formula/version metadata, period, dimensions, targets, observations, snapshots, and lineage. Reuse an SDK-derived metric only when its definition and basis match the KPI contract. Similar metric names do not prove equivalent denominators, period conventions, cohorts, treatment of tax/deposits, or gross/net bases. Do not recompute or relabel a metric without recording the mapping and calculation basis.

Payroll-derived metrics must be authorized aggregates. KPI adapters must not expose unrestricted employee or other sensitive personal data.

## 6. Formula and data ownership

Use the following authority model to prevent duplicate or conflicting calculations:

| Concern | Primary owner | Finance-engine responsibility |
|---|---|---|
| Product/service/subscription offer definition and catalogue lifecycle | Corresponding commercial SDK or its owning application | Consume references and versioned snapshots; do not own or mutate the catalogue. |
| Offer-specific quote and charge composition | Corresponding commercial SDK | Pricing may govern cross-offer policies, orchestration, analysis, and approval; delegate exact offer quote semantics to the source SDK. |
| Offer-level direct cost definition and estimate | Corresponding commercial SDK | Costing consumes the estimate and adds enterprise cost objects, shared pools, allocation, and cross-offer analysis. |
| Tax rules and tax assessment | Tax Engine, using QuantiFi foundations where applicable | Commercial SDKs supply explicit facts and receive explicit results; they do not infer tax law. |
| Mathematical and financial primitives | QuantiFi + MajikMoney | Engines own the business workflow, policy, versioning, and records around those calculations. |
| Approved financial postings and balances | Accounting | Consume validated posting instructions from authoritative transaction workflows. |
| Forecast models and scenario history | Financial Modeling | Consume source assumptions and observations; own consolidated models and reproducible forecast runs. |
| Approved budgets and commitments | Budget Management | Consume forecasts and actuals; own approval and authorization state. |
| Actual cash position and cash movements | Authoritative bank/payment/accounting sources, reconciled by Cash & Runway workflows | Distinguish actuals from forecast and scenario values. |
| Canonical KPI definitions and target history | KPI & Performance | Reuse source metrics only when their formula and measurement basis are compatible and traceable. |

Never use an estimate as an actual, a plan as an agreement, a quote as a posting, an MRR value as a cash receipt, or a cost rate as payroll compensation.

## 7. Adapter and contract design

### 7.1 Source adapters

Start with coherent source adapters rather than one adapter package for every engine/source pairing:

| Adapter group | Source SDKs | Initial consumers |
|---|---|---|
| **Commercial offer adapter** | Product, Service, Subscription | Pricing and Tax |
| **Cost source adapter** | Product, Service, Subscription | Costing |
| **Planning source adapter** | Product, Service, Subscription | Financial Modeling and Budget Management |
| **Cash-flow forecast adapter** | Product, Service, Subscription | Cash & Runway |
| **Metric/observation adapter** | Product, Service, Subscription | KPI & Performance |
| **Transaction posting adapter** | Actual commerce, booking, agreement, billing, payment, fulfilment, and other transaction systems | Accounting |

These are logical groupings, not a requirement to create six packages immediately. The first implementation can live in the suite or integration workspace. Extract it only when independent distribution or release ownership is useful.

### 7.2 Engine-owned ports

Each consuming engine defines the narrow contract it requires. Examples include:

- Pricing: offer reference, source version, quote request, quote result, price-book context, and approval provenance.
- Tax: transaction facts, taxable classifications, amount basis, date, jurisdiction context, and explicit tax assessment result.
- Costing: cost source, cost object reference, component classification, driver quantities, cost estimate, allocation scope, and completeness.
- Financial Modeling: dated assumption/forecast series, source snapshot reference, unit/currency, scenario basis, and provenance.
- Budget: proposed period and cost-center inputs, forecast references, and budget-constraint outputs.
- Cash & Runway: dated actual/committed/forecast cash-flow facts, cash status, settlement/collection basis, and source references.
- KPI: metric observation, formula/version, measurement period, dimensions, source lineage, and authorization context.
- Accounting: validated posting instruction with balanced lines, accounting date, source transaction reference, and idempotency key.

These examples are not a mandate to create a large universal contract package. Define them in the owning engine until repeated cross-engine primitives justify extraction.

### 7.3 Mapping and provenance requirements

Every adapter must:

- Use only documented public package entry points and validate all inbound values at the boundary.
- Preserve source ID, source type, source schema/package version, and source snapshot or reference.
- Preserve currency and use MajikMoney for runtime money values; never perform implicit currency conversion.
- Preserve effective date, transaction date, accounting date, measurement period, timezone/calendar basis, and processing timestamp when relevant.
- Record whether each value is actual, committed, forecast, estimate, or scenario-only.
- Preserve completeness, null/undefined reasons, and material assumptions instead of silently filling missing values.
- Reject or explicitly flag unsupported classifications and mappings; never invent tax, accounting, or operational policy.
- Avoid direct database access, internal imports, implicit network calls, or hidden writes to the source SDK.
- Be idempotent when processing repeatable events or source snapshots and expose mapping/version information for reproducibility.

### 7.4 Versioning and compatibility

Adapters must declare compatible source package/schema versions and target engine contract versions. Version mismatches should fail clearly or use an explicit tested migration. A package upgrade must not silently change historical quote, cost, tax, model, cash, or KPI results.

Where a source SDK serializes a versioned envelope, retain its schema-version metadata with the integration snapshot. The adapter should map supported public data into the receiving engine's own contract; it must not make the source wire format the engine's permanent domain model.

## 8. Integration flow

```mermaid
flowchart TB
  subgraph COMMERCIAL[Commercial domain SDKs]
    P[MajikProduct]
    S[MajikService]
    U[MajikSubscription]
  end

  subgraph ADAPTERS[Optional source adapters]
    PA[Product adapter]
    SA[Service adapter]
    UA[Subscription adapter]
  end

  subgraph FINANCE[Finance engines]
    T[Tax]
    C[Costing]
    PR[Pricing]
    FM[Financial Modeling]
    B[Budget Management]
    CR[Cash and Runway]
    K[KPI and Performance]
  end

  P --> PA
  S --> SA
  U --> UA
  PA --> T
  SA --> T
  UA --> T
  PA --> C
  SA --> C
  UA --> C
  PA --> PR
  SA --> PR
  UA --> PR
  PA --> FM
  SA --> FM
  UA --> FM
  PA --> B
  SA --> B
  UA --> B
  PA --> CR
  SA --> CR
  UA --> CR
  PA --> K
  SA --> K
  UA --> K
  A[Actual transaction systems] --> AP[Posting adapter] --> AC[Accounting]
  PAY[Payroll] --> C
  PAY --> AC
  PAY --> FM
  PAY --> CR
```

The arrows represent optional data integration through documented contracts. They do not authorize direct engine-to-engine imports or make all adapters mandatory. Pricing and Tax may participate in quote workflows; Accounting consumes posting instructions only when an authoritative transaction workflow produces an accounting event.

## 9. Recommended implementation sequence

Commercial adapters should be delivered as vertical slices alongside their first real consumers. Do not wait until all nine engines exist before integrating the SDKs.

| Stage | Engine work | Commercial-SDK integration focus | Exit condition |
|---|---|---|---|
| **0. Ecosystem foundation** | Package conventions, source/target port patterns, versioning, tenant/audit/idempotency metadata, provenance, contract tests, and source-status vocabulary. | Inventory the public Product, Service, and Subscription contracts; identify only repeated shared primitives. | Engines can define stable ports without importing source SDKs. |
| **1. Accounting + Tax** | Build the GL foundation and the independent Tax kernel/rule-pack architecture. These can proceed in parallel after the foundation. | Define transaction tax facts and posting boundaries; do not post from catalogue definitions or forecasts. | Balanced, auditable posting contracts and reproducible tax assessments exist. |
| **2. Costing + Financial Modeling** | Develop enterprise cost objects/pools/allocations and versioned model/assumption/scenario foundations. Core work can proceed in parallel. | Add initial Product, Service, and Subscription cost-source and planning-source adapters as their target contracts stabilize. | Offer-level estimates can be consumed without being duplicated; source assumptions are traceable. |
| **3. Pricing + Payroll** | Pricing builds governance and orchestration over offer-specific quote APIs. Payroll builds its own pay-run domain against Accounting and Tax ports. These streams can overlap. | Add Product/Service/Subscription offer and quote adapters to Pricing. No direct commercial SDK dependency is added to Payroll. | Quote semantics remain source-owned; payroll tax and posting workflows use stable contracts. |
| **4. Budget Management** | Build budget versions, allocations, commitments, approvals, revisions, and variance views. | Consume commercial forecasts and cost assumptions as proposal inputs only. | Forecast changes cannot silently revise approved budgets. |
| **5. Cash & Runway** | Build actual cash snapshots, cash-flow schedules, burn, runway, reserves, and funding scenarios. | Consume commercial forecasts; add billing, payments, settlement, receivables/payables, Payroll, Accounting, and bank integrations for actual/committed flows. | Every flow is classified as actual, committed, forecast, or scenario-only. |
| **6. KPI & Performance** | Build versioned metrics, targets, observations, snapshots, and lineage. | Add Product, Service, and Subscription metric adapters with explicit formula/period/denominator mapping. | KPI definitions and source metric bases are reproducible and access-controlled. |
| **7. Integrated suite and adapter packaging** | Compose workflows, access control, APIs, UI, observability, deployment adapters, and optional service boundaries. | Extract independently useful adapter packages only where justified by real consumers and release needs. | Standalone engines remain usable; integrated workflows have contract and end-to-end coverage. |

Accounting and Tax are independent; neither must be implemented as a submodule of the other. Costing and Financial Modeling can begin in parallel after foundation contracts. Pricing needs usable Costing and Tax ports for its richer integrated workflows, while Payroll can proceed in parallel once its Accounting and Tax contracts are stable. Budget follows Accounting and Modeling; Cash benefits from Accounting and Payroll; KPI is best built after source semantics are stable.

## 10. Integration acceptance criteria

An adapter or integrated workflow is ready for release only when it demonstrates:

- The engine operates without the commercial SDK when the adapter is not installed.
- The adapter uses published source and target contracts only.
- A representative end-to-end mapping for each supported source type, including validation failures and unsupported cases.
- Source identity, source version, calculation basis, currency, dates/periods, and provenance survive the mapping.
- Actual, committed, forecast, estimated, and scenario-only values remain distinguishable.
- No duplicate or conflicting implementation of source-owned quote/cost/metric semantics is introduced.
- Idempotency, duplicate delivery, stale snapshots, and version incompatibility have explicit tests where applicable.
- Tax, accounting posting, cash recognition, and privacy decisions are never inferred from catalogue metadata alone.
- Package-tarball consumer tests prove the adapter works through supported exports without deep imports.

## 11. Decisions preserved

- MajikProduct, MajikService, and MajikSubscription remain independently installable commercial-domain SDKs.
- None of the nine finance-engine cores has a mandatory runtime dependency on those three SDKs.
- Optional source adapters depend on the relevant commercial SDK and the target engine's public contracts.
- Product, service, and subscription models are not collapsed into a universal commercial-offer entity.
- Existing offer-level quote and cost calculations remain authoritative within their source domains unless a future approved design explicitly transfers ownership.
- Accounting consumes actual transaction posting instructions, not catalogue definitions or forecasts.
- MRR/ARR and commercial forecasts are not cash receipts or guaranteed future cash.
- Payroll remains independent of the commercial catalogue SDKs; labor-cost outputs may be consumed by Costing and other authorized finance workflows.
- Shared contracts are extracted only after repeated use demonstrates a stable shared primitive.
- Standalone engine use remains a first-class requirement; the integrated suite composes rather than owns engine domain logic.