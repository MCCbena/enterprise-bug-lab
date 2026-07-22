export function exportAudit(store, exportedAt = new Date()) {
  // Take a snapshot of entries at the beginning to ensure consistency
  const rawEntries = store.entries || []

  // Create immutable deep copies to avoid exposing mutable internal entries
  const rows = rawEntries.map((entry) => JSON.parse(JSON.stringify(entry)))

  return {
    exportedAt: exportedAt.toISOString(),
    count: rows.length,
    rows,
  }
}

