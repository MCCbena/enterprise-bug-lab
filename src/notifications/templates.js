const ALLOWED_PATHS = new Set([
  'user.name',
  'user.email',
  'order.id',
  'order.total',
  'order.status',
  'support.ticketId',
  'support.subject',
])

export function renderTemplate(template, data, allowedPaths = ALLOWED_PATHS) {
  const diagnostics = []
  const output = template.replace(/\{\{\s*([^}]+)\s*\}\}/g, (_match, path) => {
    if (!allowedPaths.has(path)) {
      diagnostics.push({ path, reason: 'unknown' })
      return ''
    }
    const value = path.split('.').reduce((current, segment) => current?.[segment], data)
    if (value == null) {
      diagnostics.push({ path, reason: 'missing' })
      return ''
    }
    return String(value)
  })
  return { output, diagnostics }
}

