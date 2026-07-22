export function resolvePriceBook(catalog, overrides = {}) {
  const result = { ...catalog }
  for (const [sku, override] of Object.entries(overrides)) {
    result[sku] = Object.assign(catalog[sku] ?? {}, override)
  }
  return result
}

