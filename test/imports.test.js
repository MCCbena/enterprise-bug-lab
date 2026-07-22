import test from 'node:test'
import assert from 'node:assert/strict'
import { parseCsv } from '../src/imports/csv.js'
import { applyPatch } from '../src/imports/jsonPatch.js'

test('parseCsv reads simple rows', () => {
  assert.deepEqual(parseCsv('name,role\nAda,admin'), [{ name: 'Ada', role: 'admin' }])
})

test('parseCsv handles quoted commas', () => {
  assert.deepEqual(parseCsv('name,note\n"Ada, L","hello, world"'), [
    { name: 'Ada, L', note: 'hello, world' },
  ])
})

test('applyPatch sets nested values', () => {
  assert.deepEqual(applyPatch({ a: { b: 1 } }, [
    { op: 'set', path: '/a/b', value: 2 },
  ]), { ok: true, document: { a: { b: 2 } } })
})

test('applyPatch rejects __proto__ paths', () => {
  const result = applyPatch({}, [{ op: 'set', path: '/__proto__/polluted', value: true }])
  assert.deepEqual(result, { ok: false, reason: 'dangerous_path' })
})

test('applyPatch rejects prototype paths', () => {
  const result = applyPatch({}, [{ op: 'set', path: '/prototype/x', value: true }])
  assert.deepEqual(result, { ok: false, reason: 'dangerous_path' })
})

test('applyPatch rejects constructor paths', () => {
  const result = applyPatch({}, [{ op: 'set', path: '/constructor/x', value: true }])
  assert.deepEqual(result, { ok: false, reason: 'dangerous_path' })
})

test('applyPatch does not mutate original document', () => {
  const doc = { a: 1 }
  applyPatch(doc, [{ op: 'set', path: '/a', value: 2 }])
  assert.equal(doc.a, 1)
})

test('applyPatch returns structured error', () => {
  const result = applyPatch({}, [{ op: 'set', path: '/__proto__/x', value: true }])
  assert.equal(typeof result, 'object')
  assert.equal(result.ok, false)
  assert.equal(typeof result.reason, 'string')
})

