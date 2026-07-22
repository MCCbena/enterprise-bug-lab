export function deepClone(value, seen = new WeakMap()) {
  if (value == null || typeof value !== 'object') return value
  if (seen.has(value)) throw new Error('circular reference')
  if (value instanceof Date) return new Date(value.getTime())
  if (value instanceof Map) {
    seen.set(value, true)
    const cloned = new Map()
    for (const [k, v] of value) {
      cloned.set(deepClone(k, seen), deepClone(v, seen))
    }
    return cloned
  }
  if (Array.isArray(value)) {
    seen.set(value, true)
    return value.map((item) => deepClone(item, seen))
  }
  seen.set(value, true)
  const result = {}
  for (const key of Object.keys(value)) {
    result[key] = deepClone(value[key], seen)
  }
  return result
}

