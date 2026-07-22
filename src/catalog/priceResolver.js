function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function deepMerge(target, source) {
  const result = { ...target }
  for (const key of Object.keys(source)) {
    if (Array.isArray(source[key])) {
      result[key] = [...source[key]]
    } else if (isPlainObject(source[key]) && isPlainObject(target[key])) {
      result[key] = deepMerge(target[key], source[key])
    } else {
      result[key] = source[key]
    }
  }
  return result
}

export function resolvePriceBook(catalog, overrides = {}) {
  const result = { ...catalog }
  for (const [sku, override] of Object.entries(overrides)) {
    const base = catalog[sku] ? { ...catalog[sku] } : {}
    result[sku] = deepMerge(base, override)
  }
  return result
}

