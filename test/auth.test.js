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

test('can denies tenant write to viewer', () => {
  assert.equal(can({
    roles: [],
    tenantRoles: { t1: ['viewer'] },
  }, 'tenant:write', { tenantId: 't1' }), false)
})

test('can does not leak global admin across tenants', () => {
  // A user with global 'admin' role must not inherit tenant:write on another tenant
  assert.equal(can({
    roles: ['admin'],
    tenantRoles: {},
  }, 'tenant:write', { tenantId: 't2' }), false)
})

test('can denies tenant action without tenantId', () => {
  assert.equal(can({
    roles: [],
    tenantRoles: { t1: ['admin'] },
  }, 'tenant:write'), false)
})

test('can allows platform_admin globally', () => {
  assert.equal(can({
    roles: ['platform_admin'],
    tenantRoles: {},
  }, 'tenant:write', { tenantId: 't1' }), true)
  assert.equal(can({
    roles: ['platform_admin'],
    tenantRoles: {},
  }, 'platform:admin'), true)
})

test('can denies unknown action', () => {
  assert.equal(can({
    roles: [],
    tenantRoles: {},
  }, 'unknown:action'), false)
})

test('PolicyEngine caches repeated decisions', () => {
  const engine = new PolicyEngine()
  const user = { id: 'u1', roles: ['platform_admin'], version: 1 }
  assert.equal(engine.decide(user, 'platform:admin').allow, true)
  assert.equal(engine.decide(user, 'platform:admin'), engine.decide(user, 'platform:admin'))
})

