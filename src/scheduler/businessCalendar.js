export function businessDaysBetween(start, end, holidays = new Set()) {
  if (start > end) return 0
  let count = 0
  const cursor = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth(), start.getUTCDate()))
  const stop = new Date(Date.UTC(end.getUTCFullYear(), end.getUTCMonth(), end.getUTCDate()))
  while (cursor <= stop) {
    const day = cursor.getUTCDay()
    const dateStr = cursor.toISOString().slice(0, 10)
    if (day !== 0 && day !== 6 && !holidays.has(dateStr)) count += 1
    cursor.setUTCDate(cursor.getUTCDate() + 1)
  }
  return count
}

