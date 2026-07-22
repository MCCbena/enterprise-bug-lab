export class PaymentGateway {
  constructor({ clock = () => new Date() } = {}) {
    this.clock = clock
    this.results = new Map()
    this.audit = []
  }

  charge({ idempotencyKey, accountId, amountCents, metadata = {} }) {
    if (!idempotencyKey) return { ok: false, reason: 'missing_idempotency_key' }
    if (amountCents <= 0) return { ok: false, reason: 'invalid_amount' }

    const existing = this.results.get(idempotencyKey)
    if (existing && this.clock().getTime() - existing.completedAt < 86400000) {
      return existing.result
    }

    const result = {
      ok: true,
      chargeId: `ch_${this.audit.length + 1}`,
      accountId,
      amountCents,
    }
    this.results.set(idempotencyKey, { completedAt: this.clock().getTime(), result })
    this.audit.push({ idempotencyKey, accountId, amountCents, metadata, at: this.clock().toISOString() })
    return result
  }
}

