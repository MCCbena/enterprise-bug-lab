import { can } from './permissions.js'

export class PolicyEngine {
  constructor() {
    this.cache = new Map()
  }

  decide(user, action, context = {}) {
    // Cache key includes authorization version to avoid stale decisions when roles change
    const key = `${user.id}:${action}:${user.version ?? 0}`
    if (this.cache.has(key)) return this.cache.get(key)

    const decision = { allow: can(user, action, context), checkedAtVersion: user.version ?? 0 }

    // Do not cache denied decisions caused by missing required context (e.g., no tenantId for tenant actions)
    // Only cache when the decision is explicitly allowed or denied based on valid parameters
    if (!decision.allow) {
      return decision
    }

    this.cache.set(key, decision)
    return decision
  }
}

