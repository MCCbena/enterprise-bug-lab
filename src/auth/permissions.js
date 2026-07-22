const ACTIONS = {
  'tenant:read': ['viewer', 'support', 'admin'],
  'tenant:write': ['admin'],
  'platform:admin': ['platform_admin'],
}

const TENANT_ACTIONS = new Set(['tenant:read', 'tenant:write'])

export function can(user, action, { tenantId } = {}) {
  const allowed = ACTIONS[action] ?? []

  // platform_admin global role can do everything
  if (user.roles?.includes('platform_admin')) return true

  // Tenant-scoped actions require a tenantId and only check tenant roles
  if (TENANT_ACTIONS.has(action)) {
    if (!tenantId) return false
    const tenantRoles = user.tenantRoles?.[tenantId] ?? []
    return tenantRoles.some((role) => allowed.includes(role))
  }

  // Platform-level actions check global roles only
  return user.roles?.some((role) => allowed.includes(role)) ?? false
}

