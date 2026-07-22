import test from 'node:test'
import assert from 'node:assert/strict'
import { elapsedSlaMs } from '../src/support/sla.js'
import { assignTicket } from '../src/support/assignment.js'
import { exportAudit } from '../src/support/auditExport.js'

test('elapsedSlaMs counts elapsed time', () => {
  assert.equal(elapsedSlaMs({
    createdAt: '2026-01-01T00:00:00Z',
    pauses: [],
  }, new Date('2026-01-01T00:05:00Z')), 300000)
})

test('elapsedSlaMs excludes paused time', () => {
  const result = elapsedSlaMs({
    createdAt: '2026-01-01T00:00:00Z',
    pauses: [{ start: '2026-01-01T00:02:00Z', end: '2026-01-01T00:04:00Z' }],
  }, new Date('2026-01-01T00:05:00Z'))
  // 5 min elapsed - 2 min paused = 3 min = 180000ms
  assert.equal(result, 180000)
})

test('elapsedSlaMs clamps pauses to SLA window', () => {
  const result = elapsedSlaMs({
    createdAt: '2026-01-01T00:00:00Z',
    pauses: [{ start: '2025-12-31T00:00:00Z', end: '2026-01-02T00:00:00Z' }],
  }, new Date('2026-01-01T00:05:00Z'))
  // Pause clamped to ticket lifetime (0 to 5 min). 5 min elapsed - 5 min paused = 0
  assert.equal(result, 0)
})

test('elapsedSlaMs handles overlapping pauses', () => {
  const result = elapsedSlaMs({
    createdAt: '2026-01-01T00:00:00Z',
    pauses: [
      { start: '2026-01-01T00:01:00Z', end: '2026-01-01T00:03:00Z' },
      { start: '2026-01-01T00:02:00Z', end: '2026-01-01T00:04:00Z' },
    ],
  }, new Date('2026-01-01T00:05:00Z'))
  // Overlapping pauses counted separately: 2min + 2min = 4min paused
  // 5min - 4min = 1min = 60000ms
  assert.equal(result, 60000)
})

test('assignTicket chooses lower queue load', () => {
  const result = assignTicket({
    queue: 'billing',
    agents: [
      { id: 'a', active: true, queues: ['billing'] },
      { id: 'b', active: true, queues: ['billing'] },
    ],
    activeAssignments: [{ agentId: 'a', queue: 'billing' }],
  })
  assert.deepEqual(result, { ok: true, agentId: 'b' })
})

test('assignTicket counts workload across all queues', () => {
  const result = assignTicket({
    queue: 'billing',
    agents: [
      { id: 'a', active: true, queues: ['billing', 'support'] },
      { id: 'b', active: true, queues: ['billing'] },
    ],
    activeAssignments: [
      { agentId: 'a', queue: 'support' },
      { agentId: 'b', queue: 'billing' },
    ],
  })
  // Agent a has 1 assignment in support, agent b has 1 in billing
  // With cross-queue count: both have load 1 → tiebreak by id → 'a'
  assert.deepEqual(result, { ok: true, agentId: 'a' })
})

test('assignTicket returns reason when no agent eligible', () => {
  const result = assignTicket({
    queue: 'billing',
    agents: [{ id: 'a', active: false, queues: ['billing'] }],
    activeAssignments: [],
  })
  assert.deepEqual(result, { ok: false, reason: 'no_eligible_agent' })
})

test('exportAudit returns rows', () => {
  const entry = { id: 'e1', action: 'created' }
  const exported = exportAudit({ entries: [entry] }, new Date('2026-01-01T00:00:00Z'))
  assert.equal(exported.count, 1)
  assert.equal(exported.rows[0].id, 'e1')
})

test('exportAudit returns snapshot copy, not live reference', () => {
  const entries = [{ id: 'e1', action: 'created' }]
  const store = { entries }
  const exported = exportAudit(store, new Date('2026-01-01T00:00:00Z'))
  // Mutate the original
  entries.push({ id: 'e2', action: 'updated' })
  assert.equal(exported.count, 1, 'should have exported only 1 entry')
  assert.equal(exported.rows.length, 1)
})

test('exportAudit includes metadata', () => {
  const exported = exportAudit({ entries: [] }, new Date('2026-01-01T12:00:00Z'))
  assert.equal(exported.exportedAt, '2026-01-01T12:00:00.000Z')
  assert.equal(exported.count, 0)
  assert.deepEqual(exported.rows, [])
})

