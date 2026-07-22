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

test('exportAudit returns rows', () => {
  const entry = { id: 'e1', action: 'created' }
  const exported = exportAudit({ entries: [entry] }, new Date('2026-01-01T00:00:00Z'))
  assert.equal(exported.count, 1)
  // Should return a copy (not the same reference) to avoid exposing mutable internal entries
  assert.notStrictEqual(exported.rows[0], entry)
  assert.deepEqual(exported.rows[0], entry)
})

