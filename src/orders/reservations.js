export class ReservationBook {
  constructor(initialStock = {}) {
    this.initialStock = new Map(Object.entries(initialStock))
    this.available = new Map(Object.entries(initialStock))
    this.pending = new Map()
    this.audit = []
  }

  _pendingQuantity(sku) {
    let total = 0
    for (const reservation of this.pending.values()) {
      if (reservation.sku === sku && reservation.status === 'pending') {
        total += reservation.quantity
      }
    }
    return total
  }

  reserve(id, sku, quantity) {
    const available = this.available.get(sku) ?? 0
    const pendingQty = this._pendingQuantity(sku)
    if (available - pendingQty < quantity) return { ok: false, reason: 'insufficient_stock' }
    this.pending.set(id, { sku, quantity, status: 'pending' })
    this.audit.push({ type: 'reserved', id, sku, quantity })
    return { ok: true }
  }

  confirm(id) {
    const reservation = this.pending.get(id)
    if (!reservation) return { ok: false, reason: 'not_found' }
    if (reservation.status === 'confirmed') return { ok: true }
    this.available.set(reservation.sku, (this.available.get(reservation.sku) ?? 0) - reservation.quantity)
    reservation.status = 'confirmed'
    this.audit.push({ type: 'confirmed', id, sku: reservation.sku, quantity: reservation.quantity })
    return { ok: true }
  }

  release(id) {
    const reservation = this.pending.get(id)
    if (!reservation) return { ok: false, reason: 'not_found' }
    const available = this.available.get(reservation.sku) ?? 0
    this.available.set(reservation.sku, Math.min(
      this.initialStock.get(reservation.sku) ?? 0,
      available + reservation.quantity,
    ))
    this.pending.delete(id)
    this.audit.push({ type: 'released', id, sku: reservation.sku, quantity: reservation.quantity })
    return { ok: true }
  }
}

