# QuantiFi Financial Formula Research Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to execute any remaining research tasks. Steps use checkbox syntax for tracking.

**Goal:** Establish an authoritative, traceable formula and source baseline for every QuantiFi financial domain before implementation begins.

**Architecture:** Use a standards-first evidence hierarchy, then cross-check mathematical formulas against recognized educational, professional, and original academic references. Publish one research guide and one source register; link the existing formula catalogue to both.

**Tech Stack:** Markdown documentation, GitHub source control, official regulator/standards/academic source material.

**Spec:** docs/superpowers/specs/2026-12-28-financial-formula-research-design.md

## Global Constraints

- Research all 18 domains in the approved formula catalogue.
- Prioritize laws, regulations, accounting standards, market standards, professional standards, and original academic research.
- Label practitioner methodology as non-binding where no universal metric definition exists.
- Do not implement or change runtime code in this research PR.
- Preserve MajikMoney as the sole public money abstraction.
- Distinguish mathematical formulas, accounting policy, jurisdiction-specific disclosure methods, and management KPIs.
- Every formula family documents units, time basis, convention, assumptions, and limitations.
- Record official source links and relevant effective dates.

## Review Focus

1. A jurisdiction-specific method could be mistaken for a global rule; mark US Regulation Z and Philippine BSP EIR separately.
2. A common KPI approximation could be mistaken for a rigorous model; identify SaaS LTV and startup runway assumptions.
3. A named ratio could have multiple definitions; make numerator, denominator, cohort, period, and annualization explicit.
4. A standard may have an upcoming effective date; explicitly record IFRS 18's 1 January 2027 effective date.
5. A market convention may require schedule data; document day-count, settlement, calendar, stub, and compounding inputs for fixed income.

---

## Task 1: Establish research authority and source register

**Files:**
- Create: docs/research/SOURCE_REGISTER.md
- Create: docs/superpowers/specs/2026-12-28-financial-formula-research-design.md

**Interfaces:**
- Consumes: approved QuantiFi architecture, 18-domain formula catalogue.
- Produces: source tiers, source IDs S01–S36, jurisdiction labels, coverage mapping, and research acceptance policy.

- [x] Define evidence hierarchy.
- [x] Collect regulator, accounting-standard, market-standard, academic, institutional, and practitioner references.
- [x] Label jurisdiction and limitations for each source.
- [x] Identify official Philippine credit disclosure sources alongside US Regulation Z.

## Task 2: Research formula families domain by domain

**Files:**
- Create: docs/research/FORMULA_RESEARCH.md

**Interfaces:**
- Consumes: source register S01–S36.
- Produces: formula equations, variables, assumptions, source IDs, and implementation cautions for all 18 domains.

- [x] Research basic finance and time value of money.
- [x] Research loans/credit, US APR, Philippine EIR, and accounting standards.
- [x] Research business finance, pricing, and cost accounting.
- [x] Research startup finance and SaaS KPI definitions; distinguish operator metrics from accounting.
- [x] Research corporate finance, valuation, investment, and equity methods.
- [x] Research bonds, derivatives, portfolio theory, quantitative methods, and risk measures.
- [x] Record variants, constraints, and cases where no universal formula exists.

## Task 3: Integrate research into existing project documentation

**Files:**
- Modify: README.md
- Modify: docs/FORMULA_CATALOG.md
- Modify: docs/ROADMAP.md

**Interfaces:**
- Consumes: research guide and source register.
- Produces: discoverable research documentation and source traceability from every catalogue domain.

- [x] Add research guide and source register to README.
- [x] Add research links and source IDs to the formula catalogue.
- [x] Add research sign-off as a pre-implementation roadmap gate.

## Task 4: Research integrity and coverage review

**Files:**
- Review: docs/research/FORMULA_RESEARCH.md
- Review: docs/research/SOURCE_REGISTER.md
- Review: docs/superpowers/specs/2026-12-28-financial-formula-research-design.md

- [x] Verify every domain appears in the formula guide and source map.
- [x] Verify every cited source ID exists in the source register.
- [x] Verify all formula variants have appropriate caveats and units.
- [x] Verify no source is labeled universal beyond its jurisdiction or authority.
- [x] Verify this PR adds no runtime source code or dependency changes.
- [x] Commit the documentation and open PR #2 for review.

---

## Research self-review

- **Domain coverage:** all 18 domains in the approved architecture are covered.
- **Source coverage:** official IFRS, CFPB, BSP, Basel, ISDA, CFA Institute, IMA, NIST, original academic papers, OpenStax, ChartMogul, YC, and Carta sources are registered.
- **Jurisdiction:** US APR and Philippines EIR are explicitly different; IFRS effective dates are captured.
- **Metric integrity:** churn definition uses lost opening-cohort customers divided by opening customers; GRR and NRR are distinguished; margin and markup are distinct.
- **Numerical integrity:** bond convexity is tied to stated periodic compounding; ES uses a quantile-integral definition to handle discrete distributions; regression avoids an unstable normal-equation-only implementation.
- **Scope:** this is research and documentation only. Formula implementation remains blocked until the formula/convention/test decisions are reviewed.
