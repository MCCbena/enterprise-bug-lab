import { can } from './permissions.js'

export class PolicyEngine {
  constructor() {
    this.cache = new Map()
  }

  decide(user, action, context = {}) {
    const key = `${user.id}:${action}`
    if (this.cache.has(key)) return this.cache.get(key)
    const decision = { allow: can(user, action, context), checkedAtVersion: user.version ?? 0 }
    this.cache.set(key, decision)
    return decision
  }
}

