export function cartReducer(state, action) {
  switch (action.type) {
    case 'ADD_ITEM': {
      const existing = state.find((i) => i.id === action.product.id && i.size === action.size)
      if (existing) {
        return state.map((i) =>
          i.id === existing.id && i.size === existing.size
            ? { ...i, qty: i.qty + (action.qty || 1) }
            : i
        )
      }
      return [...state, { ...action.product, size: action.size, qty: action.qty || 1 }]
    }
    case 'REMOVE_ITEM': {
      return state.filter((i) => !(i.id === action.id && i.size === action.size))
    }
    case 'UPDATE_QTY': {
      if (action.qty < 1) return state.filter((i) => !(i.id === action.id && i.size === action.size))
      return state.map((i) =>
        i.id === action.id && i.size === action.size
          ? { ...i, qty: action.qty }
          : i
      )
    }
    case 'CLEAR': {
      return []
    }
    default:
      return state
  }
}

export function calculateItemCount(items) {
  return items.reduce((sum, i) => sum + i.qty, 0)
}

export function calculateSubtotal(items) {
  return items.reduce((sum, i) => sum + i.price * i.qty, 0)
}

