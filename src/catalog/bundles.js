import { allocateCents } from '../shared/money.js'

export function priceBundle(items, { memberDiscount = 0, bundleDiscount = 0 } = {}) {
  const memberRows = items.map((item) => {
    const subtotal = item.unitCents * item.quantity
    const discounted = Math.round(subtotal * (1 - memberDiscount))
    return { sku: item.sku, subtotal, total: discounted }
  })
  const beforeBundle = memberRows.reduce((sum, row) => sum + row.total, 0)
  const bundleTotal = Math.round(beforeBundle * (1 - bundleDiscount))
  const allocations = allocateCents(bundleTotal, memberRows.map((row) => row.total))
  return {
    total: bundleTotal,
    allocations: memberRows.map((row, index) => ({ ...row, allocatedTotal: allocations[index] })),
  }
}

