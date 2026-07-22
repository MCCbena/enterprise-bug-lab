export function renderTemplate(template, data) {
  const diagnostics = []
  const output = template.replace(/\{\{\s*([^}]+)\s*\}\}/g, (_match, path) => {
    const value = path.split('.').reduce((current, segment) => current?.[segment], data)
    if (value == null) {
      diagnostics.push({ path, reason: 'missing' })
      return ''
    }
    return String(value)
  })
  return { output, diagnostics }
}

