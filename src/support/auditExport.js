export function exportAudit(store, exportedAt = new Date()) {
  // Snapshot: copy entries at the start to avoid mutation during iteration
  const snapshot = [...store.entries]
  const rows = snapshot.map((entry) => ({ ...entry }))
  return { exportedAt: exportedAt.toISOString(), count: rows.length, rows }
}

