import { deepClone } from '../shared/clone.js'

const DANGEROUS_SEGMENTS = new Set(['__proto__', 'prototype', 'constructor'])

export function applyPatch(document, operations) {
  const next = deepClone(document)
  for (const operation of operations) {
    if (operation.op !== 'set') return { ok: false, reason: 'unsupported_op' }
    const segments = operation.path.split('/').filter(Boolean)
    if (segments.some((seg) => DANGEROUS_SEGMENTS.has(seg))) {
      return { ok: false, reason: 'dangerous_path' }
    }
    let target = next
    for (const segment of segments.slice(0, -1)) {
      if (target[segment] == null) target[segment] = {}
      target = target[segment]
    }
    target[segments.at(-1)] = operation.value
  }
  return { ok: true, document: next }
}

