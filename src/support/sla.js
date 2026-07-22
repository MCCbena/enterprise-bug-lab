export function elapsedSlaMs(ticket, now) {
  const start = new Date(ticket.createdAt).getTime()
  const end = new Date(now).getTime()

  // No time if start is after or equal to end
  if (end <= start) return 0

  let totalPausedMs = 0
  const pauses = ticket.pauses || []

  // Sort pauses by start time
  const sortedPauses = [...pauses].sort((a, b) => {
    const startA = new Date(a.startAt).getTime()
    const startB = new Date(b.startAt).getTime()
    return startA - startB
  })

  // Merge overlapping pauses to handle overlapping intervals
  let merged = []
  for (const pause of sortedPauses) {
    const [pauseStart, pauseEnd] = [new Date(pause.startAt).getTime(), new Date(pause.endAt).getTime()]

    if (merged.length === 0) {
      merged.push([pauseStart, pauseEnd])
    } else {
      const last = merged[merged.length - 1]
      // If this pause overlaps or is adjacent to the previous one, merge them
      if (pauseStart <= last[1]) {
        last[1] = Math.max(last[1], pauseEnd)
      } else {
        merged.push([pauseStart, pauseEnd])
      }
    }
  }

  // Calculate total paused time within the SLA window
  for (const [ps, pe] of merged) {
    const overlapStart = Math.max(ps, start)
    const overlapEnd = Math.min(pe, end)
    if (overlapStart < overlapEnd) {
      totalPausedMs += overlapEnd - overlapStart
    }
  }

  // Return elapsed time minus paused time, using milliseconds
  return (end - start) - totalPausedMs
}

