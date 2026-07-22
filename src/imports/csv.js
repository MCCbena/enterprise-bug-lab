export function parseCsv(text) {
  const rows = []
  let row = []
  let currentCell = ''
  let inQuotes = false
  let i = 0

  while (i < text.length) {
    const ch = text[i]

    if (inQuotes) {
      if (ch === '"') {
        // Check for escaped quote
        if (text[i + 1] === '"') {
          currentCell += '"'
          i += 2
          continue
        } else {
          inQuotes = false
          i++
          continue
        }
      } else {
        currentCell += ch
        i++
      }
    } else {
      if (ch === '"') {
        inQuotes = true
        i++
      } else if (ch === ',') {
        row.push(currentCell)
        currentCell = ''
        i++
      } else if (ch === '\n' || ch === '\r') {
        // Handle newlines (CR, LF, CRLF)
        const isCRLF = ch === '\r' && text[i + 1] === '\n'
        if (isCRLF) i++

        row.push(currentCell)
        rows.push(row)
        row = []
        currentCell = ''
        i++
      } else {
        currentCell += ch
        i++
      }
    }
  }

  // Push the last cell and row if any content remains
  if (currentCell !== '' || row.length > 0) {
    row.push(currentCell)
    rows.push(row)
  }

  // If no rows, return empty array
  if (rows.length === 0) return []

  // Extract headers from first row and skip it for data rows
  const headers = rows[0]
  let validRows = rows.slice(1)

  // Validate all rows have same number of columns as headers
  const expectedColumns = headers.length
  const result = []

  for (const r of validRows) {
    if (r.length !== expectedColumns) continue // Skip invalid rows
    const obj = {}
    headers.forEach((header, idx) => {
      obj[header] = r[idx] ?? ''
    })
    result.push(obj)
  }

  return result
}

