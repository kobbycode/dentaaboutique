import test from 'node:test'
import assert from 'node:assert/strict'
import { formatCurrency } from '../src/lib/currency.js'

test('formatCurrency returns GHS currency string', () => {
  const value = formatCurrency(1500)
  assert.match(value, /(GH₵|GHS)/)
})
