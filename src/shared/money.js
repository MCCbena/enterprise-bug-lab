export function cents(amount) {
  if (typeof amount === 'number') return Math.round(amount * 100)
  if (typeof amount !== 'string') throw new TypeError('amount must be a number or string')
  const trimmed = amount.trim()
  // Accept only canonical format: optional sign, digits, optional .dd
  // Reject any string containing commas or other separators
  if (!/^-?\d+(\.\d{1,2})?$/.test(trimmed)) {
    return Number.NaN
  }
  const [whole, frac = ''] = trimmed.split('.')
  return Number(whole) * 100 + Number(frac.padEnd(2, '0'))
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

