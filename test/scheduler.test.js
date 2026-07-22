import test from 'node:test'
import assert from 'node:assert/strict'
import { dueRuns } from '../src/scheduler/jobs.js'
import { businessDaysBetween } from '../src/scheduler/businessCalendar.js'

test('dueRuns returns one due run', () => {
  assert.deepEqual(dueRuns({
    lastRunAt: '2026-01-01T00:00:00Z',
    intervalMs: 60000,
  }, new Date('2026-01-01T00:01:01Z')).map((date) => date.toISOString()), [
    '2026-01-01T00:01:00.000Z',
  ])
})

test('businessDaysBetween excludes weekends', () => {
  assert.equal(businessDaysBetween(
    new Date('2026-01-02T00:00:00Z'),
    new Date('2026-01-05T00:00:00Z'),
  ), 2)
})

