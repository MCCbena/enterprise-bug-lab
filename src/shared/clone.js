export function deepClone(value, _seen = new WeakMap()) {
  // Primitive values are returned as-is (including NaN, undefined)
  if (value === null || typeof value !== 'object') {
    return value
  }

  // Check for cycle to detect with structured error
  if (_seen.has(value)) {
    throw new Error('Cycle detected in object graph')
  }

  // Preserve Date objects
  if (value instanceof Date) {
    return new Date(value.getTime())
  }

  // Preserve Map objects
  if (value instanceof Map) {
    const map = new Map()
    _seen.set(value, map)
    for (const [k, v] of value.entries()) {
      map.set(k, deepClone(v, _seen))
    }
    return map
  }

  // Preserve Set objects
  if (value instanceof Set) {
    const set = new Set()
    _seen.set(value, set)
    for (const v of value.values()) {
      set.add(deepClone(v, _seen))
    }
    return set
  }

  // Preserve arrays
  if (Array.isArray(value)) {
    const arr = []
    _seen.set(value, arr)
    for (let i = 0; i < value.length; i++) {
      arr[i] = deepClone(value[i], _seen)
    }
    return arr
  }

  // For plain objects, preserve functions by reference (they won't be cloned deeply)
  if (typeof value === 'object') {
    const obj = Object.create(Object.getPrototypeOf(value))
    _seen.set(value, obj)
    for (const key of Reflect.ownKeys(value)) {
      // Skip Symbol keys unless explicitly wanted - they are preserved by reference
      if (!key || typeof key !== 'symbol') {
        obj[key] = deepClone(value[key], _seen)
      } else {
        obj[key] = value[key]
      }
    }
    return obj
  }

  throw new Error('Unsupported type: ' + Object.prototype.toString.call(value))
}

