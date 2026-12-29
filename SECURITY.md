# Security Policy

## Project status and supported versions

The package metadata currently identifies QuantiFi as version `0.1.0`. During the pre-1.0 period, security fixes are prepared against the latest maintained source on `main` and the latest public package release. Upgrade to the latest release when a security fix is published.

There is currently no formal response-time or service-level commitment for vulnerability reports.

## Report a vulnerability privately

Please do not publish an exploitable vulnerability in a public issue or pull request.

Use GitHub's private vulnerability reporting flow for this repository:

[Report a vulnerability](https://github.com/jedlsf/quanti-fi/security/advisories/new)

Include the affected version or commit, the affected API, a description of the impact, reproduction steps, and a suggested mitigation when available. Avoid including real customer data, secrets, or credentials. If GitHub private reporting is unavailable, use the maintainer contact options on the [repository profile](https://github.com/jedlsf).

## Security boundaries

QuantiFi is a calculation library, not an application security framework. It does not authenticate callers, authorize access to financial records, provide cryptographic signatures, establish data provenance, or prove that input bytes were not modified before they reached the library.

The library includes defensive controls for resource exhaustion and unsafe input structures. Among the limits enforced by the current implementation are:

- Decimal text representations are limited to 1,024 characters; decimal exponents are bounded to an absolute value of 10,000. These are representation limits, not financial-value ceilings.
- Exact BigInt number-theory inputs are limited to 16,384 bits.
- General collections are bounded; matrix dimensions are limited to 128 per side and 16,384 elements.
- Solver iterations, portfolio calculations, cash-flow evaluations, amortization schedules, bond schedules, tax rules, and other high-cost operations have additional operation-specific limits.
- Versioned payload parsing limits input size, nesting depth, node count, array length, key count, and string length. It rejects unsupported object structures, accessors, sparse arrays, cycles, and unsafe numeric representations.
- Caller-owned payload and cash-flow inputs are defensively copied where the API contract requires a stable snapshot.

These limits can evolve as the implementation and supported workloads mature. The source constants and JSDoc are the authoritative detail for a particular release.

## Safe use

- Treat values supplied by users, external APIs, files, and databases as untrusted.
- Apply authentication, authorization, access control, persistence validation, and audit logging in the application that uses QuantiFi.
- Supply verified exchange rates, market prices, dates, tax rules, accounting policies, and model assumptions explicitly.
- Review results independently before using them for regulated reporting, lending, trading, tax filing, or other high-impact decisions.
- Keep dependencies updated and review your dependency tree before deployment.

QuantiFi does not provide legal, tax, accounting, or investment advice and does not claim regulatory certification or compliance.
