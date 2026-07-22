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

test('proratedRefund uses elapsed ms not calendar days for partial-day cancel', () => {
  // 30-day month = 2,592,000,000 ms. Canceled 6 hours (21,600,000 ms) before end.
  // Remaining ratio = 21600000 / 2592000000 = 0.00833...
  // 3000 cents * 0.00833 = 25 cents
  const refund = proratedRefund({
    chargedAmount: '30.00',
    periodStart: new Date('2026-01-01T00:00:00Z'),
    periodEnd: new Date('2026-01-31T00:00:00Z'),
    canceledAt: new Date('2026-01-30T18:00:00Z'),
  })
  assert.equal(refund, 25)
})

test('proratedRefund returns 0 when cancel is after period end', () => {
  const refund = proratedRefund({
    chargedAmount: '10.00',
    periodStart: new Date('2026-01-01T00:00:00Z'),
    periodEnd: new Date('2026-01-31T00:00:00Z'),
    canceledAt: new Date('2026-02-01T00:00:00Z'),
  })
  assert.equal(refund, 0)
})

test('proratedRefund never refunds more than charged', () => {
  // Cancel at the very start: ~99.99% remaining, capped at charge
  const refund = proratedRefund({
    chargedAmount: '10.00',
    periodStart: new Date('2026-01-01T00:00:00Z'),
    periodEnd: new Date('2026-01-31T00:00:00Z'),
    canceledAt: new Date('2026-01-01T00:00:01Z'),
  })
  assert.equal(refund, 1000)
})

test('proratedRefund handles zero-length period', () => {
  const refund = proratedRefund({
    chargedAmount: '10.00',
    periodStart: new Date('2026-01-01T00:00:00Z'),
    periodEnd: new Date('2026-01-01T00:00:00Z'),
    canceledAt: new Date('2026-01-01T00:00:00Z'),
  })
  assert.equal(refund, 1000)
})

test('PaymentGateway deduplicates completed requests', () => {
  const gateway = new PaymentGateway({ clock: () => new Date('2026-01-01T00:00:00Z') })
  const first = gateway.charge({ idempotencyKey: 'k1', accountId: 'a1', amountCents: 500 })
  const second = gateway.charge({ idempotencyKey: 'k1', accountId: 'a1', amountCents: 500 })
  assert.deepEqual(second, first)
  assert.equal(gateway.audit.length, 1)
})

