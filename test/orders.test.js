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
})

