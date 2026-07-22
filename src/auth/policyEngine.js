import { can } from './permissions.js'

export class PolicyEngine {
  constructor() {
    this.cache = new Map()
  }

  decide(user, action, context = {}) {
    const version = user.version ?? 0
    const key = `${user.id}:${action}:${version}`
    if (this.cache.has(key)) return this.cache.get(key)
    const decision = { allow: can(user, action, context), checkedAtVersion: version }
    this.cache.set(key, decision)
    return decision
  }
}

