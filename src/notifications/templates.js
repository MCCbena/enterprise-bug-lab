export function renderTemplate(template, data, allowedPaths = []) {
  const diagnostics = []

  // Build a set of allowed paths for quick lookup
  const allowedSet = new Set(allowedPaths)
  const isAllowedPath = (path) => {
    if (allowedSet.has(path)) return true
    // Allow wildcards like "user.*" - check prefix match
    for (const allowed of allowedSet) {
      if (allowed.endsWith('.*') && path.startsWith(allowed.slice(0, -1))) return true
    }
    return false
  }

  const output = template.replace(/\{\{\s*([^}]+)\s*\}\}/g, (_match, path) => {
    // Check if path is in allowlist
    if (!isAllowedPath(path)) {
      diagnostics.push({ path, reason: 'not_allowed' })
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

