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

test('transitionOrder updates known states', () => {
  const order = { state: 'created', history: [] }
  const result = transitionOrder(order, 'paid', () => new Date('2026-01-01T00:00:00Z'))
  assert.equal(result.ok, true)
  assert.equal(order.state, 'paid')
  assert.equal(order.history.length, 1)
})

