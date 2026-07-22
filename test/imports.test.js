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

test('parseCsv handles quoted newlines', () => {
  const result = parseCsv('name,note\n"Ada\nL","hello\nworld"')
  assert.ok(Array.isArray(result))
  assert.equal(result[0].name, 'Ada\nL')
  assert.equal(result[0].note, 'hello\nworld')
})

test('parseCsv handles escaped quotes', () => {
  const result = parseCsv('name,note\n"Ada""L","say ""hi"""')
  assert.ok(Array.isArray(result))
  assert.equal(result[0].name, 'Ada"L')
  assert.equal(result[0].note, 'say "hi"')
})

test('parseCsv rejects uneven column counts', () => {
  const result = parseCsv('a,b\n1,2,3')
  assert.deepEqual(result, { ok: false, reason: 'uneven_column_count' })
})

test('applyPatch sets nested values', () => {
  assert.deepEqual(applyPatch({ a: { b: 1 } }, [
    { op: 'set', path: '/a/b', value: 2 },
  ]), { ok: true, document: { a: { b: 2 } } })
})

