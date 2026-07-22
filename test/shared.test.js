import test from 'node:test'
import assert from 'node:assert/strict'
import { cents, formatCents, allocateCents } from '../src/shared/money.js'
import { deepClone } from '../src/shared/clone.js'
import { runWithContext, getContext } from '../src/shared/context.js'

test('money helpers parse and format common values', () => {
  assert.equal(cents('12.34'), 1234)
  assert.equal(formatCents(-1234), '-12.34')
  assert.deepEqual(allocateCents(100, [1, 1, 1]), [33, 33, 34])
})

test('deepClone clones plain data', () => {
  const cloned = deepClone({ a: { b: 1 }, items: [1, 2] })
  assert.deepEqual(cloned, { a: { b: 1 }, items: [1, 2] })
})

test('runWithContext exposes context during callback', () => {
  const value = runWithContext({ requestId: 'r1' }, () => getContext().requestId)
  assert.equal(value, 'r1')
  assert.deepEqual(getContext(), {})
})

