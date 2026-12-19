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

test('cartReducer enforces product quantity stock limit on ADD_ITEM and UPDATE_QTY', () => {
  const limited = { id: 'cms_1', name: 'Limited Stole', price: 500, quantity: 3 }
  let state = []
  state = cartReducer(state, { type: 'ADD_ITEM', product: limited, size: 'M', qty: 2 })
  state = cartReducer(state, { type: 'ADD_ITEM', product: limited, size: 'M', qty: 5 })
  assert.equal(state[0].qty, 3)

  state = cartReducer(state, { type: 'UPDATE_QTY', id: 'cms_1', size: 'M', qty: 10 })
  assert.equal(state[0].qty, 3)

  const outOfStock = { id: 'cms_2', name: 'Sold Out', price: 200, quantity: 0 }
  state = cartReducer(state, { type: 'ADD_ITEM', product: outOfStock, size: 'M', qty: 1 })
  assert.equal(state.length, 1)
})
