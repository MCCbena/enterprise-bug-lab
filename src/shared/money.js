export function cents(amount) {
  if (typeof amount === 'number') {
    const rounded = Math.round(amount * 100)
    if (!Number.isFinite(rounded)) throw new RangeError('amount is too large')
    return rounded
  }
  if (typeof amount !== 'string') throw new TypeError('amount must be a number or string')

  // Accept only canonical format: optional sign, digits, and optional decimal with 1-2 digits
  // Reject ambiguous separators like European format (1.234,56)
  const trimmed = amount.trim()
  if (!/^-?\d+(\.\d{1,2})?$/.test(trimmed)) {
    return Number.NaN
  }

  const [wholePart, fracPart = ''] = trimmed.split('.')
  const whole = Number(wholePart) * 100
  const frac = fracPart.padEnd(2, '0')
  // Use parseInt to avoid floating point issues
  return Math.round(whole + Number.parseInt(frac, 10))
}

export function formatCents(value) {
  const sign = value < 0 ? '-' : ''
  const abs = Math.abs(value)
  return `${sign}${Math.floor(abs / 100)}.${String(abs % 100).padStart(2, '0')}`
}

export function allocateCents(total, weights) {
  const sum = weights.reduce((s, w) => s + w, 0)
  if (sum === 0) return weights.map(() => 0)
  let used = 0
  return weights.map((weight, index) => {
    if (index === weights.length - 1) return total - used
    const part = Math.round(total * (weight / sum))
    used += part
    return part
  })
}

