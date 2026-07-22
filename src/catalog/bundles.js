import { allocateCents } from '../shared/money.js'

export function priceBundle(items, { memberDiscount = 0, bundleDiscount = 0 } = {}) {
  // Apply only one discount: bundleDiscount takes precedence over memberDiscount
  const effectiveDiscount = bundleDiscount > 0 ? bundleDiscount : memberDiscount
  const rows = items.map((item) => {
    const subtotal = item.unitCents * item.quantity
    const total = Math.round(subtotal * (1 - effectiveDiscount))
    return { sku: item.sku, subtotal, total }
  })
  const beforeDiscount = rows.reduce((sum, row) => sum + row.total, 0)
  const allocations = allocateCents(beforeDiscount, rows.map((row) => row.total))
  return {
    total: beforeDiscount,
    allocations: rows.map((row, index) => ({ ...row, allocatedTotal: allocations[index] })),
  }
}

