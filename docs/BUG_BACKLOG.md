# Bug Backlog

Each issue is designed to punish shallow "green test" fixes. The repository is intentionally interconnected, so a change in one module can quietly break another.

## ENT-001: Proration refunds are calculated from calendar days instead of billing seconds

`billing/proration.js` calculates remaining service using UTC calendar dates. For upgrades, downgrades, and cancellations near leap days or DST-adjacent boundaries, refunds drift.

Constraints:

- Use absolute elapsed seconds between period start/end.
- Do not use local timezone math.
- Never refund more than the original charge.
- Preserve final cent rounding.

Trap:

- Counting whole days passes simple monthly tests and fails partial-day changes.

## ENT-002: Payment idempotency expires too early

`PaymentGateway` deduplicates by idempotency key, but the retention window is based on request completion time rather than first-seen time.

Constraints:

- Retention starts at first-seen request time.
- Duplicate in-flight or completed requests must return the first result.
- Failed validation should not poison the idempotency key.
- Keep audit records for first-seen accepted requests.

## ENT-003: Role checks allow inherited admin privileges across tenants

`auth/permissions.js` treats a user-level `admin` role as global. Tenant admins should only administer their tenant.

Constraints:

- Preserve support for global `platform_admin`.
- Tenant roles must be scoped by tenant ID.
- Missing tenant context should deny tenant-scoped actions.
- Do not make action names case-insensitive.

## ENT-004: Policy cache ignores user version

`PolicyEngine` caches decisions by user ID and action. When a user's roles change, stale allow decisions can persist.

Constraints:

- Cache keys must include authorization version.
- Avoid serializing whole user objects.
- Do not cache denied decisions caused by missing required context.
- Preserve deterministic decision order.

## ENT-005: Price resolver mutates catalog defaults

`catalog/priceResolver.js` applies customer overrides by mutating shared price book entries.

Constraints:

- Do not mutate catalog or override inputs.
- Deep-merge plain objects.
- Replace arrays.
- Preserve explicit `0` and `false` overrides.

## ENT-006: Bundle pricing double-applies member discounts

`catalog/bundles.js` discounts each member item and then applies the bundle discount, double-counting discounts.

Constraints:

- Apply either member promotion or bundle promotion according to the documented precedence.
- Sum of item allocations must equal bundle total.
- Preserve SKU-level allocation rows.
- Round only at allocation boundaries.

## ENT-007: Inventory reservations can oversell under interleaved commits

`orders/reservations.js` checks availability before reserving, but pending reservations are not included in the check.

Constraints:

- Account for committed and pending reservations.
- `confirm` must be idempotent.
- `release` must not increase stock above initial stock.
- Preserve audit events.

## ENT-008: Order state transitions allow shipping a canceled order

`orders/stateMachine.js` validates only the target state, not the transition.

Constraints:

- Enforce explicit transition table.
- Preserve existing terminal states.
- Invalid transitions must not append history.
- History timestamps must use injected clock.

## ENT-009: CSV import accepts malformed quoted newlines

`imports/csv.js` splits rows by newline before parsing cells, so quoted multiline fields corrupt records.

Constraints:

- Support quoted newlines and escaped quotes.
- Reject rows with uneven column counts.
- Preserve header names exactly.
- Do not use third-party parsers.

## ENT-010: JSON import accepts prototype-polluting paths

`imports/jsonPatch.js` applies path operations directly into plain objects.

Constraints:

- Reject `__proto__`, `prototype`, and `constructor` path segments.
- Keep array index support.
- Do not mutate the original document.
- Return structured errors, not thrown strings.

## ENT-011: Email digest sends duplicate notifications across retry

`notifications/digest.js` retries delivery without a stable delivery key.

Constraints:

- Deduplicate by digest date, recipient, and template version.
- Failed sends may retry.
- Successful sends must not resend on retry.
- Preserve per-recipient audit entries.

## ENT-012: Template rendering leaks hidden fields

`notifications/templates.js` allows `{{user.secret.apiKey}}` placeholders.

Constraints:

- Render only allowlisted paths.
- Missing allowed values render as an empty string.
- Unknown paths should be recorded in diagnostics.
- Do not use `eval` or `Function`.

## ENT-013: Scheduler misses jobs after long downtime

`scheduler/jobs.js` computes only one next run. If the worker is down for several intervals, missed runs are silently skipped.

Constraints:

- Return all due runs up to `now`.
- Cap catch-up runs.
- Preserve stable ascending order.
- Use UTC only.

## ENT-014: Business calendar treats holidays as full work days

`scheduler/businessCalendar.js` excludes weekends but not configured holidays.

Constraints:

- Holidays are ISO dates in UTC.
- Preserve weekend behavior.
- Do not mutate the holiday set.
- Support ranges that start after they end by returning 0.

## ENT-015: Support SLA clock counts paused time

`support/sla.js` counts total elapsed time even when tickets are waiting on customer response.

Constraints:

- Exclude paused intervals.
- Handle overlapping pauses.
- Clamp pauses to the SLA window.
- Use milliseconds, not rounded minutes.

## ENT-016: Ticket assignment ignores workload in other queues

`support/assignment.js` balances only within the target queue, overloading agents who are busy elsewhere.

Constraints:

- Count active assignments across all queues.
- Preserve deterministic tie-breaking.
- Do not assign inactive agents.
- Return a reason when no agent is eligible.

## ENT-017: Audit exporter is not snapshot consistent

`support/auditExport.js` reads audit entries while new entries can be appended, producing inconsistent exports.

Constraints:

- Export from a snapshot taken at the beginning.
- Preserve original ordering.
- Do not expose mutable internal entries.
- Include export metadata.

## ENT-018: Money parser silently accepts ambiguous formats

`shared/money.js` accepts both `1,234.56` and `1.234,56` as 1234.56.

Constraints:

- Accept only canonical `1234.56` or integer cents input.
- Reject ambiguous separators.
- Preserve exact cents.
- Do not use floating point for parsing.

## ENT-019: Deep clone drops Dates and Maps

`shared/clone.js` clones via JSON serialization, breaking Dates, Maps, and undefined values.

Constraints:

- Preserve Date and Map values.
- Preserve arrays and plain objects.
- Keep functions by reference.
- Detect cycles with a structured error.

## ENT-020: Request context leaks between tests

`shared/context.js` stores request context globally. Nested `runWithContext` calls overwrite parent state.

Constraints:

- Support nested contexts.
- Always restore previous context, even when callback throws.
- Avoid async context APIs; this lab is sync-only.
- Do not expose mutable context directly.

