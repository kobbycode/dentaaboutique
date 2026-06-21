import test from 'node:test'
import assert from 'node:assert/strict'
import { cartReducer, calculateItemCount, calculateSubtotal } from '../src/lib/cart.js'

test('cartReducer adds items and aggregates qty by id+size', () => {
  const product = { id: 1, name: 'Kente', price: 100 }
  let state = []
  state = cartReducer(state, { type: 'ADD_ITEM', product, size: 'M', qty: 1 })
  state = cartReducer(state, { type: 'ADD_ITEM', product, size: 'M', qty: 2 })
  state = cartReducer(state, { type: 'ADD_ITEM', product, size: 'L', qty: 1 })

  assert.equal(state.length, 2)
  assert.equal(state.find((i) => i.size === 'M')?.qty, 3)
  assert.equal(calculateItemCount(state), 4)
  assert.equal(calculateSubtotal(state), 400)
})
