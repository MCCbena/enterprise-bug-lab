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

