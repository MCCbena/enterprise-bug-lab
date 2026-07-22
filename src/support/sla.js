export function elapsedSlaMs(ticket, now) {
  const createdMs = new Date(ticket.createdAt).getTime()
  const nowMs = now.getTime()
  let totalPauseMs = 0
  const pauses = ticket.pauses ?? []
  for (const pause of pauses) {
    const pauseStart = Math.max(new Date(pause.start).getTime(), createdMs)
    const pauseEnd = pause.end ? Math.min(new Date(pause.end).getTime(), nowMs) : nowMs
    if (pauseEnd > pauseStart) {
      totalPauseMs += pauseEnd - pauseStart
    }
  }
  return nowMs - createdMs - totalPauseMs
}

