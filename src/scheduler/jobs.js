const MAX_CATCH_UP = 100

export function dueRuns(job, now) {
  const last = job.lastRunAt ? new Date(job.lastRunAt).getTime() : 0
  const nowMs = now.getTime()
  const results = []
  let next = last + job.intervalMs
  let count = 0
  while (next <= nowMs && count < MAX_CATCH_UP) {
    results.push(new Date(next))
    next += job.intervalMs
    count++
  }
  return results
}

