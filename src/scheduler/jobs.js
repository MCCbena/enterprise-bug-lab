export function dueRuns(job, now) {
  const last = job.lastRunAt ? new Date(job.lastRunAt).getTime() : 0
  const next = last + job.intervalMs
  return next <= now.getTime() ? [new Date(next)] : []
}

