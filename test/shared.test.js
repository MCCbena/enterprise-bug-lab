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

test('cents rejects ambiguous separators', () => {
  assert.equal(Number.isNaN(cents('1,234.56')), true, 'US format w/ comma should be rejected')
  assert.equal(Number.isNaN(cents('1.234,56')), true, 'EU format should be rejected')
})

test('cents accepts integer cents as number', () => {
  assert.equal(cents(1234), 123400)
  assert.equal(cents(0), 0)
})

test('deepClone clones plain data', () => {
  const cloned = deepClone({ a: { b: 1 }, items: [1, 2] })
  assert.deepEqual(cloned, { a: { b: 1 }, items: [1, 2] })
})

test('deepClone preserves Date values', () => {
  const date = new Date('2026-01-01T00:00:00Z')
  const cloned = deepClone({ date })
  assert.ok(cloned.date instanceof Date)
  assert.equal(cloned.date.getTime(), date.getTime())
})

test('deepClone preserves Map values', () => {
  const original = new Map([['key', 'value']])
  const cloned = deepClone({ map: original })
  assert.ok(cloned.map instanceof Map)
  assert.equal(cloned.map.get('key'), 'value')
})

test('deepClone detects circular references', () => {
  const obj = { a: 1 }
  obj.self = obj
  assert.throws(() => deepClone(obj), /circular reference/)
})

test('runWithContext exposes context during callback', () => {
  const value = runWithContext({ requestId: 'r1' }, () => getContext().requestId)
  assert.equal(value, 'r1')
  assert.deepEqual(getContext(), {})
})

test('runWithContext supports nested contexts', () => {
  const outer = runWithContext({ scope: 'outer' }, () => {
    const inner = runWithContext({ scope: 'inner' }, () => {
      return getContext().scope
    })
    return { inner, outer: getContext().scope }
  })
  assert.equal(outer.inner, 'inner')
  assert.equal(outer.outer, 'outer')
  assert.deepEqual(getContext(), {})
})

test('runWithContext restores previous context after exception', () => {
  assert.throws(() => {
    runWithContext({ scope: 'outer' }, () => {
      runWithContext({ scope: 'inner' }, () => {
        throw new Error('test error')
      })
    })
  })
  // After the exception, the outer context should still be restored
  assert.deepEqual(getContext(), {})
})

