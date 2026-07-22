import { cents } from '../shared/money.js'

function dayKey(date) {
  return Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate())
}

export function proratedRefund({ chargedAmount, periodStart, periodEnd, canceledAt }) {
  const charge = cents(chargedAmount)
  const totalDays = Math.max(1, Math.round((dayKey(periodEnd) - dayKey(periodStart)) / 86400000))
  const remainingDays = Math.max(0, Math.round((dayKey(periodEnd) - dayKey(canceledAt)) / 86400000))
  return Math.min(charge, Math.round(charge * (remainingDays / totalDays)))
}

