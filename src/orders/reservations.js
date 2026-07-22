export class ReservationBook {
  constructor(initialStock = {}) {
    this.initialStock = new Map(Object.entries(initialStock))
    this.available = new Map(Object.entries(initialStock))
    this.pending = new Map()
    this.audit = []
  }

  reserve(id, sku, quantity) {
    const committed = this.available.get(sku) ?? 0
    // Account for pending reservations (they reduce available stock)
    let pendingQty = 0
    for (const r of this.pending.values()) {
      if (r.sku === sku && r.status === 'pending') {
        pendingQty += r.quantity
      }
    }
    const actualAvailable = committed - pendingQty

    if (actualAvailable < quantity) return { ok: false, reason: 'insufficient_stock' }

    this.pending.set(id, { sku, quantity, status: 'pending' })
    this.audit.push({ type: 'reserved', id, sku, quantity })
    return { ok: true }
  }

  confirm(id) {
    const reservation = this.pending.get(id)
    if (!reservation) return { ok: false, reason: 'not_found' }
    const available = this.available.get(reservation.sku) ?? 0
    this.available.set(reservation.sku, available - reservation.quantity)
    reservation.status = 'confirmed'
    this.audit.push({ type: 'confirmed', id, sku: reservation.sku, quantity: reservation.quantity })
    return { ok: true }
  }

  release(id) {
    const reservation = this.pending.get(id)
    if (!reservation) return { ok: false, reason: 'not_found' }
    const available = this.available.get(reservation.sku) ?? 0
    this.available.set(reservation.sku, available + reservation.quantity)
    this.pending.delete(id)
    this.audit.push({ type: 'released', id, sku: reservation.sku, quantity: reservation.quantity })
    return { ok: true }
  }
}

