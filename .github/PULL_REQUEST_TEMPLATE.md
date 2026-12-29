# Summary

Describe the problem, the change, and the reason for it.

## Change type

- [ ] Public API or formula
- [ ] Shared mathematical foundation
- [ ] Security or input validation
- [ ] Documentation
- [ ] Tests or quality tooling
- [ ] Refactor or maintenance

## Public contract

- [ ] Public exports and package paths are intentional.
- [ ] New or changed public declarations have complete JSDoc.
- [ ] Parameters, units, return values, rounding, and assumptions are clear.
- [ ] Breaking changes and migration notes are documented.
- [ ] README, API Reference, Installation Guide, or Formula Catalogue updated where needed.

## Architecture and security

- [ ] MajikMoney is used for currency-bearing values.
- [ ] Decimal calculations use the isolated QuantiFi context.
- [ ] Dependency direction is preserved.
- [ ] Inputs and computational work are appropriately bounded.
- [ ] No hidden mutable/global calculation state or unsafe implicit policy is introduced.

## Verification

- [ ] `npm run typecheck`
- [ ] `npm test`
- [ ] `npm run build`
- [ ] `npm run verify:package`
- [ ] `npm run verify:architecture`
- [ ] `npm run examples`
- [ ] `npm run check`

Record the commands actually run and their results:

## Reviewer notes

Call out assumptions, compatibility risks, security considerations, and any validation that remains outstanding.
