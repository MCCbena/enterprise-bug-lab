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

test('renderTemplate replaces simple paths', () => {
  const result = renderTemplate('Hello {{user.name}}', { user: { name: 'Ada' } })
  assert.equal(result.output, 'Hello Ada')
  assert.deepEqual(result.diagnostics, [])
})

