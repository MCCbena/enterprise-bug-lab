export class PaymentGateway {
  constructor({ clock = () => new Date() } = {}) {
    this.clock = clock
    this.results = new Map()
    this.audit = []
  }

  charge({ idempotencyKey, accountId, amountCents, metadata = {} }) {
    if (!idempotencyKey) return { ok: false, reason: 'missing_idempotency_key' }

    const existing = this.results.get(idempotencyKey)
    if (existing && this.clock().getTime() - existing.firstSeenAt < 86400000) {
      return existing.result
    }

    if (amountCents <= 0) return { ok: false, reason: 'invalid_amount' }

    const result = {
      ok: true,
      chargeId: `ch_${this.audit.length + 1}`,
      accountId,
      amountCents,
    }
    const now = this.clock().getTime()
    this.results.set(idempotencyKey, { firstSeenAt: now, completedAt: now, result })
    this.audit.push({ idempotencyKey, accountId, amountCents, metadata, at: new Date(now).toISOString() })
    return result
  }
}

