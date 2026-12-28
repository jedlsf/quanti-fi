# QuantiFi Financial Formula Research Design

**Date:** 2026-12-28  
**Status:** Research baseline  
**Package:** @thezelijah/quanti-fi

## Intent

Before implementing financial calculations, QuantiFi needs a traceable research baseline for all 18 domains. The research must distinguish mathematical definitions from market conventions, accounting requirements, regulation, and industry-specific operating metrics. The purpose is to prevent formula drift, convention ambiguity, and unsubstantiated compliance claims.

## Selected approach: standards-first, mathematically cross-checked

Use this source hierarchy:

1. **Applicable law, regulation, and accounting standards** where a calculation is legally or financially prescribed.
2. **Market standards and professional methodologies** where instrument, valuation, and performance conventions matter.
3. **Original academic research** for foundational mathematical models.
4. **Recognized institutional and educational references** for derivations and implementation guidance.
5. **Practitioner/vendor methodologies** only when a metric has no binding universal definition.

This is preferred over a vendor-first formula catalogue: vendor metrics may use different definitions, while an engineering-only catalogue can omit accounting and legal requirements.

## Scope

Research covers all 18 approved domains: basic financial mathematics, time value of money, loans and credit, accounting mathematics, business finance, pricing, cost accounting, startup finance, SaaS economics, corporate finance, valuation, investment mathematics, equity markets, bonds and fixed income, derivatives, portfolio management, quantitative analysis, and risk management.

Deliverables:
- Formula research guide with notation, variants, assumptions, and implementation cautions.
- Source register with source owner, authority tier, coverage, jurisdiction, and limitations.
- Formula catalogue updates linking each domain to its research and source IDs.

## Non-goals

- This research does not implement formulas.
- It does not certify QuantiFi as IFRS-, PFRS-, US GAAP-, tax-, securities-, banking-, or investment-regulation-compliant.
- It does not make market-data, investment, credit, or legal decisions.
- It does not claim that ARR, LTV, CAC, runway, and valuation multiples have one universal definition.

## Design constraints

- Currency-bearing public values continue to use MajikMoney.
- Decimal precision, rounding, cash-flow signs, units, timing, and conventions remain governed by the approved architecture.
- Formula variants must be distinct or explicitly configured when assumptions differ.
- Every implemented formula must cite research source IDs and have independently verified tests.
- A jurisdiction-specific rule must never be presented as globally applicable.
- Standards-driven implementations must record source version and effective date.

## Key findings

- A formula name can conceal different timing, compounding, day-count, settlement, accounting, or inclusion conventions.
- An exact mathematical equation does not itself define the accounting policy or data inputs.
- IFRS 18 replaces IAS 1 for annual reporting periods beginning on or after 1 January 2027. This is an upcoming effective date as of the research date.
- US closed-end APR under Regulation Z and Philippine EIR disclosure under the Truth in Lending Act/BSP rules are different jurisdictional calculations.
- SaaS and startup operating metrics are practitioner-defined; provide named configurable methodologies.
- CAPM, DCF, Black–Scholes, mean-variance optimization, VaR, and expected shortfall are models with assumptions and limitations, not guarantees of outcomes.
- Day-count conventions are not interchangeable; Actual/Actual variants may require schedule context.

## Acceptance criteria

- Each of the 18 domains has formula coverage, source IDs, and explicit caveats.
- The source register identifies owner, source type/tier, covered formulas, applicability, and limitations.
- Academic papers and standards link to original publishers or issuing bodies where practical.
- Practitioner sources are clearly labeled as methodology examples, not binding standards.
- Formula catalogue entries link to the research guide and source register.
- Formula implementation cannot begin solely from a formula name; its convention and test requirements must also be resolved.
