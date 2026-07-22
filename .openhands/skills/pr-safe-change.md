---
name: pr-safe-change
description: Use when OpenHands or another coding agent is asked to implement, review, repair, or prepare a pull request. Enforces small scoped changes, test-backed fixes, reviewable diffs, and merge-safety checks. Trigger on requests involving PRs, branches, issue fixes, review comments, or CI-driven code changes.
---

# PR Safe Change

## Prime Directive

Create the smallest reviewable PR that solves exactly one stated issue without weakening existing behavior.

## Workflow

1. Identify the exact ENT backlog item, PR, bug, or review comment.
2. Inspect existing code, tests, docs, comments, and related modules before editing.
3. State the intended scope in one or two sentences.
4. Change only files required for that scope.
5. Add or update tests that fail before the fix.
6. Run `npm test` and `npm run lint` unless the change is docs-only.
7. Inspect the final diff before finishing.
8. When creating a PR, add the `openhands-review` label.

## Hard Blocks

Block and ask for human confirmation before proceeding if the change would:

- delete or weaken tests
- remove audit records, auth checks, cleanup code, event emits, locks, or invariants
- change public APIs or serialized data formats
- mix unrelated fixes, formatting, refactors, or features
- revert prior fixes
- silence lint, TypeScript, CodeQL, or CI warnings without fixing the cause
- introduce a dependency for a parser or small utility
- use local timezone math for UTC contracts
- use floating point for money parsing
- touch security-sensitive behavior without tests

## PR Body Format

Use this format:

### Summary
- one or two bullets

### Root Cause
- short explanation

### Fix
- what changed and why

### Tests
- exact commands run

### Risk
- remaining risk or `Low`

