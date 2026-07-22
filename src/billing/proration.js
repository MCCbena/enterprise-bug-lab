import { cents } from '../shared/money.js'

export function proratedRefund({ chargedAmount, periodStart, periodEnd, canceledAt }) {
  const charge = cents(chargedAmount)
  // Use absolute elapsed seconds between period start/end (UTC milliseconds)
  const totalSeconds = Math.max(1, Math.round((periodEnd - periodStart) / 1000))
  const remainingSeconds = Math.max(0, Math.round((periodEnd - canceledAt) / 1000))
  return Math.min(charge, Math.round(charge * (remainingSeconds / totalSeconds)))
}

