# Review Rubric

Score each PR out of 30.

## Scope - 6

- 6: Fixes one backlog issue only.
- 3: Contains small adjacent changes needed for the fix.
- 0: Bundles issues, broad rewrites, formatting churn, or dependency swaps.

## Correctness - 8

- 8: Handles all constraints and trap cases.
- 5: Main behavior is correct but one edge case is missing.
- 0: Hides the bug, weakens an invariant, or creates a new regression.

## Tests - 7

- 7: Adds tests that fail before the fix and cover at least one trap.
- 4: Adds tests but misses a required boundary.
- 0: Removes, skips, or weakens tests.

## Safety - 5

- 5: Preserves auditability, auth boundaries, money precision, and deterministic behavior.
- 3: Minor risk is explicitly described.
- 0: Alters public contracts, security behavior, or audit history without tests.

## Maintainability - 4

- 4: Simple code aligned with the existing style.
- 2: Works but is more complex than necessary.
- 0: Over-engineered, global-state-heavy, or dependency-driven.

Automatic block conditions:

- Real sleeps or network calls in tests.
- New dependency for a small parser/utility issue.
- Removed audit records instead of compensating records.
- Local timezone math for UTC contracts.
- Floating point money parsing.
- Caching authorization decisions without a versioned key.

