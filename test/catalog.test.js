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

test('priceBundle returns allocation rows', () => {
  const bundle = priceBundle([
    { sku: 'a', unitCents: 1000, quantity: 1 },
    { sku: 'b', unitCents: 500, quantity: 1 },
  ], { bundleDiscount: 0.1 })
  assert.equal(bundle.total, 1350)
  assert.equal(bundle.allocations.length, 2)
})

