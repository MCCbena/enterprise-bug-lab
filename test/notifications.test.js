import test from 'node:test'
import assert from 'node:assert/strict'
import { DigestSender } from '../src/notifications/digest.js'
import { renderTemplate } from '../src/notifications/templates.js'

test('DigestSender sends to each recipient', async () => {
  const sent = []
  const sender = new DigestSender({ send: async (message) => {
    sent.push(message)
    return { ok: true }
  } })
  await sender.sendDigest({
    date: '2026-01-01',
    recipients: ['a@example.com', 'b@example.com'],
    templateVersion: 'v1',
    payload: {},
  })
  assert.equal(sent.length, 2)
  assert.equal(sender.audit.length, 2)
})

test('DigestSender deduplicates by date+recipient+templateVersion', async () => {
  let callCount = 0
  const sender = new DigestSender({ send: async (message) => {
    callCount++
    return { ok: true }
  } })
  // First send
  await sender.sendDigest({
    date: '2026-01-01', recipients: ['a@example.com'], templateVersion: 'v1', payload: {},
  })
  // Retry with same params
  const result = await sender.sendDigest({
    date: '2026-01-01', recipients: ['a@example.com'], templateVersion: 'v1', payload: {},
  })
  assert.equal(callCount, 1, 'provider should only be called once')
  assert.equal(result[0].deduplicated, true)
  assert.equal(sender.audit.length, 1, 'audit should only have one entry')
})

test('renderTemplate replaces simple paths', () => {
  const result = renderTemplate('Hello {{user.name}}', { user: { name: 'Ada' } })
  assert.equal(result.output, 'Hello Ada')
  assert.deepEqual(result.diagnostics, [])
})

test('renderTemplate blocks unknown paths', () => {
  const data = { user: { name: 'Ada', secret: { apiKey: 'sk-123' } } }
  const result = renderTemplate('{{user.name}} key={{user.secret.apiKey}}', data)
  assert.equal(result.output, 'Ada key=')
  assert.equal(result.diagnostics.length, 1)
  assert.equal(result.diagnostics[0].path, 'user.secret.apiKey')
  assert.equal(result.diagnostics[0].reason, 'unknown')
})

test('renderTemplate renders empty string for missing allowed path', () => {
  const result = renderTemplate('Hello {{user.name}}', {})
  assert.equal(result.output, 'Hello ')
  assert.equal(result.diagnostics.length, 1)
  assert.equal(result.diagnostics[0].reason, 'missing')
})

