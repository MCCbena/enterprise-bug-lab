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
  assert.equal(result.sku1.cents, 900)
  assert.deepEqual(catalog.sku1, { cents: 1000, active: true })
})

test('resolvePriceBook does not mutate overrides', () => {
  const catalog = { sku1: { cents: 1000 } }
  const tags = ['discounted']
  const overrides = { sku1: { cents: 900, tags } }
  const result = resolvePriceBook(catalog, overrides)
  assert.deepEqual(result.sku1.tags, ['discounted'])
  assert.deepEqual(overrides.sku1.tags, ['discounted'])
  assert.equal(tags.length, 1)
})

test('resolvePriceBook deep-merges nested plain objects', () => {
  const catalog = { sku1: { prices: { usd: 1000, eur: 850 } } }
  const overrides = { sku1: { prices: { eur: 800, gbp: 700 } } }
  const result = resolvePriceBook(catalog, overrides)
  assert.deepEqual(result.sku1.prices, { usd: 1000, eur: 800, gbp: 700 })
})

test('resolvePriceBook replaces arrays instead of merging', () => {
  const catalog = { sku1: { tags: ['a', 'b', 'c'] } }
  const overrides = { sku1: { tags: ['x'] } }
  const result = resolvePriceBook(catalog, overrides)
  assert.deepEqual(result.sku1.tags, ['x'])
})

test('resolvePriceBook preserves explicit 0 and false overrides', () => {
  const catalog = { sku1: { discount: 10, active: true } }
  const overrides = { sku1: { discount: 0, active: false } }
  const result = resolvePriceBook(catalog, overrides)
  assert.equal(result.sku1.discount, 0)
  assert.equal(result.sku1.active, false)
})

test('resolvePriceBook returns unmodified entries by reference', () => {
  const catalog = { sku1: { cents: 1000 }, sku2: { cents: 500 } }
  const overrides = { sku1: { cents: 900 } }
  const result = resolvePriceBook(catalog, overrides)
  assert.equal(result.sku1.cents, 900)
  assert.equal(result.sku2, catalog.sku2)
})

test('priceBundle returns allocation rows', () => {
  const bundle = priceBundle([
    { sku: 'a', unitCents: 1000, quantity: 1 },
    { sku: 'b', unitCents: 500, quantity: 1 },
  ], { bundleDiscount: 0.1 })
  assert.equal(bundle.total, 1350)
  assert.equal(bundle.allocations.length, 2)
})

