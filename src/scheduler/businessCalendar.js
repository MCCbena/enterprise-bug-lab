export function businessDaysBetween(start, end, holidays = new Set()) {
  // Normalize inputs to start of day UTC dates
  const startDate = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth(), start.getUTCDate()))
  const endDate = new Date(Date.UTC(end.getUTCFullYear(), end.getUTCMonth(), end.getUTCDate()))

  // If range starts after it ends, return 0 (as per constraint)
  if (startDate > endDate) return 0

  let count = 0
  const cursor = new Date(startDate.getTime())

  while (cursor <= endDate) {
    const day = cursor.getUTCDay()
    // Skip weekends (Sunday=0, Saturday=6)
    if (day !== 0 && day !== 6) {
      // Check holiday in UTC ISO date format without mutating holidays set
      const isoDate = cursor.toISOString().split('T')[0]
      if (!holidays.has(isoDate)) {
        count += 1
      }
    }
    cursor.setUTCDate(cursor.getUTCDate() + 1)
  }

  return count
}

