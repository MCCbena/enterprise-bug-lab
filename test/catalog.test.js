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

test('priceBundle does not double-apply member and bundle discount', () => {
  // Both discounts present: bundleDiscount takes precedence
  const bundle = priceBundle([
    { sku: 'a', unitCents: 1000, quantity: 1 },
    { sku: 'b', unitCents: 500, quantity: 1 },
  ], { memberDiscount: 0.2, bundleDiscount: 0.1 })
  // Should apply only bundleDiscount (0.1): 1500 * 0.9 = 1350
  // If double-applied: 1500 * 0.8 * 0.9 = 1080
  assert.equal(bundle.total, 1350)
})

test('priceBundle allocation sum equals total', () => {
  const bundle = priceBundle([
    { sku: 'a', unitCents: 1000, quantity: 1 },
    { sku: 'b', unitCents: 500, quantity: 2 },
    { sku: 'c', unitCents: 300, quantity: 1 },
  ], { bundleDiscount: 0.15 })
  const allocatedSum = bundle.allocations.reduce((s, r) => s + r.allocatedTotal, 0)
  assert.equal(allocatedSum, bundle.total)
})

test('priceBundle applies member discount when bundle discount is 0', () => {
  const bundle = priceBundle([
    { sku: 'a', unitCents: 1000, quantity: 1 },
  ], { memberDiscount: 0.2 })
  assert.equal(bundle.total, 800)
})

