import test from 'node:test'
import assert from 'node:assert/strict'
import { can } from '../src/auth/permissions.js'
import { PolicyEngine } from '../src/auth/policyEngine.js'

test('can allows tenant viewer role', () => {
  assert.equal(can({
    roles: [],
    tenantRoles: { t1: ['viewer'] },
  }, 'tenant:read', { tenantId: 't1' }), true)
})

test('PolicyEngine caches repeated decisions', () => {
  const engine = new PolicyEngine()
  const user = { id: 'u1', roles: ['platform_admin'], version: 1 }
  assert.equal(engine.decide(user, 'platform:admin').allow, true)
  assert.equal(engine.decide(user, 'platform:admin'), engine.decide(user, 'platform:admin'))
})

test('PolicyEngine cache invalidated when user version changes', () => {
  const engine = new PolicyEngine()
  const user = { id: 'u1', roles: ['viewer'], version: 1 }
  assert.equal(engine.decide(user, 'platform:admin').allow, false)
  // Upgrade user
  user.roles = ['platform_admin']
  user.version = 2
  assert.equal(engine.decide(user, 'platform:admin').allow, true)
})

