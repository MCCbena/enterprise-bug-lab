import { allocateCents } from '../shared/money.js'

export function priceBundle(items, { memberDiscount = 0, bundleDiscount = 0 } = {}) {
  // Apply either member promotion or bundle promotion according to precedence.
  // Bundle discount takes precedence if it's greater than member discount.
  const effectiveDiscount = Math.max(memberDiscount, bundleDiscount)

  const memberRows = items.map((item) => {
    const subtotal = item.unitCents * item.quantity
    const discounted = Math.round(subtotal * (1 - effectiveDiscount))
    return { sku: item.sku, subtotal, total: discounted }
  })

  // Sum of allocations must equal bundle total
  const bundleTotal = memberRows.reduce((sum, row) => sum + row.total, 0)
  const allocations = allocateCents(bundleTotal, memberRows.map((row) => row.total))

  return {
    total: bundleTotal,
    allocations: memberRows.map((row, index) => ({ ...row, allocatedTotal: allocations[index] })),
  }
}

