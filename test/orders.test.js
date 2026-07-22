import test from 'node:test'
import assert from 'node:assert/strict'
import { ReservationBook } from '../src/orders/reservations.js'
import { transitionOrder } from '../src/orders/stateMachine.js'

test('ReservationBook reserves and confirms stock', () => {
  const book = new ReservationBook({ sku1: 3 })
  assert.deepEqual(book.reserve('r1', 'sku1', 2), { ok: true })
  assert.deepEqual(book.confirm('r1'), { ok: true })
  assert.equal(book.available.get('sku1'), 1)
})

test('ReservationBook prevents oversell with interleaved pending reservations', () => {
  const book = new ReservationBook({ sku1: 3 })
  assert.deepEqual(book.reserve('r1', 'sku1', 2), { ok: true })
  // Second reservation should fail because only 1 remains (3 - 2 pending)
  assert.deepEqual(book.reserve('r2', 'sku1', 2), { ok: false, reason: 'insufficient_stock' })
})

test('ReservationBook confirm is idempotent', () => {
  const book = new ReservationBook({ sku1: 3 })
  book.reserve('r1', 'sku1', 2)
  assert.deepEqual(book.confirm('r1'), { ok: true })
  assert.deepEqual(book.confirm('r1'), { ok: true })
  assert.equal(book.available.get('sku1'), 1, 'stock should only be deducted once')
})

test('ReservationBook release does not increase above initial stock', () => {
  const book = new ReservationBook({ sku1: 3 })
  assert.deepEqual(book.reserve('r1', 'sku1', 2), { ok: true })
  assert.deepEqual(book.confirm('r1'), { ok: true })
  // Release reservation, stock should go back to 3 (initial), not more
  assert.deepEqual(book.release('r1'), { ok: true })
  assert.equal(book.available.get('sku1'), 3)
  // Releasing again should return not_found (pending entry was deleted)
  assert.deepEqual(book.release('r1'), { ok: false, reason: 'not_found' })
})

test('transitionOrder updates known states', () => {
  const order = { state: 'created', history: [] }
  const result = transitionOrder(order, 'paid', () => new Date('2026-01-01T00:00:00Z'))
  assert.equal(result.ok, true)
  assert.equal(order.state, 'paid')
  assert.equal(order.history.length, 1)
  assert.equal(order.history[0].at, '2026-01-01T00:00:00.000Z')
})

test('transitionOrder rejects invalid transition', () => {
  const order = { state: 'created', history: [] }
  // Cannot go directly from created to shipped
  const result = transitionOrder(order, 'shipped')
  assert.equal(result.ok, false)
  assert.equal(result.reason, 'invalid_transition')
  // State and history should be unchanged
  assert.equal(order.state, 'created')
  assert.equal(order.history.length, 0)
})

test('transitionOrder allows cancel from created', () => {
  const order = { state: 'created', history: [] }
  const result = transitionOrder(order, 'canceled', () => new Date('2026-01-01T00:00:00Z'))
  assert.equal(result.ok, true)
  assert.equal(order.state, 'canceled')
})

test('transitionOrder rejects transition from terminal state', () => {
  const order = { state: 'delivered', history: [] }
  const result = transitionOrder(order, 'refunded')
  assert.equal(result.ok, false)
  assert.equal(result.reason, 'terminal_state')
})

test('transitionOrder uses injected clock', () => {
  const order = { state: 'created', history: [] }
  const fixedDate = new Date('2026-06-15T10:30:00Z')
  transitionOrder(order, 'paid', () => fixedDate)
  assert.equal(order.history[0].at, '2026-06-15T10:30:00.000Z')
})

