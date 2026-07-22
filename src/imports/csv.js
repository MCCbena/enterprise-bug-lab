export function parseCsv(text) {
  const rows = []
  let current = []
  let cell = ''
  let quoted = false

  for (let i = 0; i < text.length; i++) {
    const ch = text[i]

    if (ch === '"' && text[i + 1] === '"') {
      cell += '"'
      i += 1
    } else if (ch === '"') {
      quoted = !quoted
    } else if (ch === ',' && !quoted) {
      current.push(cell)
      cell = ''
    } else if ((ch === '\n' || ch === '\r') && !quoted) {
      if (ch === '\r' && text[i + 1] === '\n') i += 1
      current.push(cell)
      cell = ''
      if (current.length > 0) {
        rows.push(current)
      }
      current = []
    } else {
      cell += ch
    }
  }

  // Push last row
  if (cell !== '' || current.length > 0) {
    current.push(cell)
    rows.push(current)
  }

  if (rows.length === 0) return []
  const headers = rows[0]
  const result = []
  for (let r = 1; r < rows.length; r++) {
    const values = rows[r]
    if (values.length !== headers.length) return { ok: false, reason: 'uneven_column_count' }
    const row = {}
    headers.forEach((header, index) => {
      row[header] = values[index] ?? ''
    })
    result.push(row)
  }
  return result
}

