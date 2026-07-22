export function resolvePriceBook(catalog, overrides = {}) {
  const result = {}

  // Copy catalog entries as plain objects (not mutating original)
  for (const [sku, entry] of Object.entries(catalog)) {
    if (Array.isArray(entry)) {
      result[sku] = [...entry] // Replace arrays with shallow copy
    } else if (typeof entry === 'object' && entry !== null) {
      result[sku] = { ...entry } // Deep copy plain objects
    } else {
      result[sku] = entry
    }
  }

  // Apply overrides by deep-merging into the copied entries
  for (const [sku, override] of Object.entries(overrides)) {
    if (!result[sku]) {
      result[sku] = {}
    }
    const target = result[sku]
    const source = typeof override === 'object' && override !== null ? override : {}

    // Preserve explicit 0 and false overrides
    for (const [key, value] of Object.entries(source)) {
      if (value === null || value === undefined) {
        delete target[key]
      } else if (typeof value === 'object' && !Array.isArray(value)) {
        target[key] = { ...(target[key] ?? {}), ...value }
      } else if (Array.isArray(value)) {
        target[key] = [...value] // Replace arrays with copy
      } else {
        target[key] = value
      }
    }
  }

  return result
}

