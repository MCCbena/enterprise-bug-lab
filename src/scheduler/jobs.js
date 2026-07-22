export function dueRuns(job, now) {
  if (!job.intervalMs || job.intervalMs <= 0) return []

  // Use UTC milliseconds from epoch (Date.now()) for consistency
  const nowTime = typeof now === 'object' && now?.getTime ? now.getTime() : Date.now()
  const lastRunAt = job.lastRunAt ? new Date(job.lastRunAt).getTime() : 0
  let nextDueTime = Math.max(lastRunAt, 0) + job.intervalMs

  const dueRuns = []

  // Return all runs up to now (catch-up), capped at a reasonable number
  const MAX_CATCH_UP = 100
  while (nextDueTime <= nowTime && dueRuns.length < MAX_CATCH_UP) {
    dueRuns.push(new Date(nextDueTime))
    nextDueTime += job.intervalMs
  }

  // Preserve stable ascending order (already in order by construction)
  return dueRuns
}

