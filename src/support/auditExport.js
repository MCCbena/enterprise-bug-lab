export function exportAudit(store, exportedAt = new Date()) {
  const rows = []
  for (const entry of store.entries) {
    rows.push(entry)
  }
  return { exportedAt: exportedAt.toISOString(), count: rows.length, rows }
}

