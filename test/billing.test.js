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

