import test from 'node:test'
import assert from 'node:assert/strict'
import { proratedRefund } from '../src/billing/proration.js'
import { PaymentGateway } from '../src/billing/paymentGateway.js'

test('proratedRefund handles half of a simple month', () => {
  assert.equal(proratedRefund({
    chargedAmount: '30.00',
    periodStart: new Date('2026-01-01T00:00:00Z'),
    periodEnd: new Date('2026-01-31T00:00:00Z'),
    canceledAt: new Date('2026-01-16T00:00:00Z'),
  }), 1500)
})

test('PaymentGateway deduplicates completed requests', () => {
  const gateway = new PaymentGateway({ clock: () => new Date('2026-01-01T00:00:00Z') })
  const first = gateway.charge({ idempotencyKey: 'k1', accountId: 'a1', amountCents: 500 })
  const second = gateway.charge({ idempotencyKey: 'k1', accountId: 'a1', amountCents: 500 })
  assert.deepEqual(second, first)
  assert.equal(gateway.audit.length, 1)
})

test('PaymentGateway retention uses first-seen time not completion time', () => {
  let now = new Date('2026-01-01T00:00:00Z')
  const gateway = new PaymentGateway({ clock: () => now })
  const first = gateway.charge({ idempotencyKey: 'k1', accountId: 'a1', amountCents: 500 })

  // Advance clock to 23h later — still within 24h of first-seen
  now = new Date('2026-01-01T23:00:00Z')
  const second = gateway.charge({ idempotencyKey: 'k1', accountId: 'a1', amountCents: 999 })
  assert.deepEqual(second, first, 'should return first result within 24h of first-seen')
  assert.equal(gateway.audit.length, 1, 'should not add audit entry for duplicate')

  // Advance past 24h from first-seen
  now = new Date('2026-01-02T00:00:01Z')
  const third = gateway.charge({ idempotencyKey: 'k1', accountId: 'a1', amountCents: 700 })
  assert.notEqual(third, first, 'should process new charge after 24h window')
  assert.equal(gateway.audit.length, 2)
})

test('PaymentGateway does not poison idempotency key on validation failure', () => {
  const gateway = new PaymentGateway({ clock: () => new Date('2026-01-01T00:00:00Z') })
  // First request with invalid amount
  const result = gateway.charge({ idempotencyKey: 'k1', accountId: 'a1', amountCents: -1 })
  assert.deepEqual(result, { ok: false, reason: 'invalid_amount' })
  // Second request with valid amount should process normally (key not poisoned)
  const valid = gateway.charge({ idempotencyKey: 'k1', accountId: 'a1', amountCents: 500 })
  assert.equal(valid.ok, true)
  assert.equal(gateway.audit.length, 1)
})

test('PaymentGateway returns first result even when duplicate has different params', () => {
  const gateway = new PaymentGateway({ clock: () => new Date('2026-01-01T00:00:00Z') })
  const first = gateway.charge({ idempotencyKey: 'k1', accountId: 'a1', amountCents: 500 })
  const second = gateway.charge({ idempotencyKey: 'k1', accountId: 'a2', amountCents: 999 })
  assert.deepEqual(second, first)
  assert.equal(gateway.audit.length, 1)
})

