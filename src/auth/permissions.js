const ACTIONS = {
  'tenant:read': ['viewer', 'support', 'admin'],
  'tenant:write': ['admin'],
  'platform:admin': ['platform_admin'],
}

export function can(user, action, { tenantId } = {}) {
  const allowed = ACTIONS[action] ?? []

  // Global platform_admin has access to everything
  if (user.roles?.includes('platform_admin')) return true

  // For tenant-scoped actions, require explicit tenant context
  if (action.startsWith('tenant:')) {
    if (!tenantId) return false
    const tenantRoles = user.tenantRoles?.[tenantId] ?? []
    return tenantRoles.some((role) => allowed.includes(role))
  }

  // For other actions, check global roles only
  return user.roles?.some((role) => allowed.includes(role)) ?? false
}

