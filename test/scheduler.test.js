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

test('dueRuns returns multiple runs after long downtime', () => {
  const runs = dueRuns({
    lastRunAt: '2026-01-01T00:00:00Z',
    intervalMs: 60000,
  }, new Date('2026-01-01T00:05:00Z'))
  assert.equal(runs.length, 5)
  assert.equal(runs[0].toISOString(), '2026-01-01T00:01:00.000Z')
  assert.equal(runs[4].toISOString(), '2026-01-01T00:05:00.000Z')
})

test('dueRuns caps catch-up runs', () => {
  const runs = dueRuns({
    lastRunAt: '2026-01-01T00:00:00Z',
    intervalMs: 1,
  }, new Date('2026-01-02T00:00:00Z'))
  assert.equal(runs.length, 100)
})

test('dueRuns returns empty when no run is due', () => {
  const runs = dueRuns({
    lastRunAt: '2026-01-01T00:01:00Z',
    intervalMs: 60000,
  }, new Date('2026-01-01T00:01:00Z'))
  assert.deepEqual(runs, [])
})

test('dueRuns returns runs in ascending order', () => {
  const runs = dueRuns({
    lastRunAt: '2026-01-01T00:00:00Z',
    intervalMs: 60000,
  }, new Date('2026-01-01T00:03:00Z'))
  for (let i = 1; i < runs.length; i++) {
    assert.ok(runs[i].getTime() > runs[i - 1].getTime())
  }
})

test('businessDaysBetween excludes weekends', () => {
  assert.equal(businessDaysBetween(
    new Date('2026-01-02T00:00:00Z'),
    new Date('2026-01-05T00:00:00Z'),
  ), 2)
})

test('businessDaysBetween excludes holidays', () => {
  const holidays = new Set(['2026-01-01', '2026-12-25'])
  // Jan 1 (Thu) is holiday, Jan 2 (Fri) works, Jan 3-4 (Sat-Sun) weekend
  // So only 1 business day (Jan 2)
  assert.equal(businessDaysBetween(
    new Date('2026-01-01T00:00:00Z'),
    new Date('2026-01-04T00:00:00Z'),
    holidays,
  ), 1)
})

test('businessDaysBetween does not mutate holidays set', () => {
  const holidays = new Set(['2026-01-01'])
  businessDaysBetween(
    new Date('2026-01-01T00:00:00Z'),
    new Date('2026-01-02T00:00:00Z'),
    holidays,
  )
  assert.equal(holidays.size, 1)
})

test('businessDaysBetween returns 0 when start after end', () => {
  assert.equal(businessDaysBetween(
    new Date('2026-01-10T00:00:00Z'),
    new Date('2026-01-05T00:00:00Z'),
  ), 0)
})

