import { cents } from '../shared/money.js'

export function proratedRefund({ chargedAmount, periodStart, periodEnd, canceledAt }) {
  const charge = cents(chargedAmount)
  const totalMs = periodEnd.getTime() - periodStart.getTime()
  if (totalMs <= 0) return charge
  const remainingMs = Math.max(0, periodEnd.getTime() - canceledAt.getTime())
  return Math.min(charge, Math.round(charge * (remainingMs / totalMs)))
}

