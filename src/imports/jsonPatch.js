import { deepClone } from '../shared/clone.js'

function isDangerousSegment(segment) {
  return segment === '__proto__' || segment === 'prototype' || segment === 'constructor'
}

export function applyPatch(document, operations) {
  const next = deepClone(document)

  for (const operation of operations) {
    if (operation.op !== 'set') {
      return { ok: false, error: { code: 'UNSUPPORTED_OP', message: `Operation ${operation.op} not supported` } }
    }

    // Validate path segments to prevent prototype pollution
    const segments = operation.path.split('/').filter(Boolean)
    for (const segment of segments) {
      if (isDangerousSegment(segment)) {
        return { ok: false, error: { code: 'DANGEROUS_PATH', message: `Path contains protected segment "${segment}"` } }
      }
    }

    let target = next
    for (const segment of segments.slice(0, -1)) {
      if (target[segment] == null) {
        // Determine whether to create an object or array based on the last segment being a number
        const nextSegment = segments[segments.indexOf(segment) + 1]
        target[segment] = /^\d+$/.test(nextSegment) ? [] : {}
      }
      target = target[segment]
    }

    try {
      target[segments.at(-1)] = operation.value
    } catch (e) {
      return { ok: false, error: { code: 'SET_FAILED', message: e.message } }
    }
  }

  return { ok: true, document: next }
}

