const ACTIONS = {
  'tenant:read': ['viewer', 'support', 'admin'],
  'tenant:write': ['admin'],
  'platform:admin': ['platform_admin'],
}

export function can(user, action, { tenantId } = {}) {
  const allowed = ACTIONS[action] ?? []
  if (user.roles?.some((role) => allowed.includes(role))) return true
  const tenantRoles = tenantId ? user.tenantRoles?.[tenantId] ?? [] : []
  return tenantRoles.some((role) => allowed.includes(role))
}

