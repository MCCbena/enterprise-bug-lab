import test from 'node:test'
import assert from 'node:assert/strict'
import { resolvePriceBook } from '../src/catalog/priceResolver.js'
import { priceBundle } from '../src/catalog/bundles.js'

test('resolvePriceBook applies overrides', () => {
  const result = resolvePriceBook({ sku1: { cents: 1000, active: true } }, {
    sku1: { cents: 900 },
  })
  assert.equal(result.sku1.cents, 900)
  assert.equal(result.sku1.active, true)
})

test('resolvePriceBook does not mutate catalog', () => {
  const catalog = { sku1: { cents: 1000, active: true } }
  const overrides = { sku1: { cents: 900 } }
  const result = resolvePriceBook(catalog, overrides)
  assert.equal(catalog.sku1.cents, 1000, 'original catalog should be unchanged')
  assert.equal(result.sku1.cents, 900, 'result should have override')
})

test('resolvePriceBook preserves 0 and false overrides', () => {
  const catalog = { sku1: { cents: 1000, active: true } }
  const result = resolvePriceBook(catalog, { sku1: { cents: 0, active: false } })
  assert.equal(result.sku1.cents, 0)
  assert.equal(result.sku1.active, false)
})

test('resolvePriceBook replaces arrays, does not mutate', () => {
  const catalog = { sku1: { cents: 1000, tags: ['old'] } }
  const result = resolvePriceBook(catalog, { sku1: { tags: ['new'] } })
  assert.deepEqual(result.sku1.tags, ['new'])
  assert.deepEqual(catalog.sku1.tags, ['old'])
})

test('priceBundle returns allocation rows', () => {
  const bundle = priceBundle([
    { sku: 'a', unitCents: 1000, quantity: 1 },
    { sku: 'b', unitCents: 500, quantity: 1 },
  ], { bundleDiscount: 0.1 })
  assert.equal(bundle.total, 1350)
  assert.equal(bundle.allocations.length, 2)
})

