function resolveStockLimit(item) {
  if (!item || item.quantity == null || item.quantity === '') return null;
  const n = Number(item.quantity);
  return Number.isFinite(n) && n >= 0 ? Math.floor(n) : null;
}

export function cartReducer(state, action) {
  switch (action.type) {
    case 'ADD_ITEM': {
      const requestedQty = Math.max(1, Math.floor(Number(action.qty) || 1));
      const limit = resolveStockLimit(action.product);
      if (limit === 0) return state;

      const existing = state.find((i) => i.id === action.product.id && i.size === action.size);
      if (existing) {
        const nextQty = existing.qty + requestedQty;
        const cappedQty = limit != null ? Math.min(nextQty, limit) : nextQty;
        return state.map((i) =>
          i.id === existing.id && i.size === existing.size
            ? { ...i, qty: cappedQty, quantity: limit != null ? limit : i.quantity }
            : i
        );
      }
      const initialQty = limit != null ? Math.min(requestedQty, limit) : requestedQty;
      return [...state, { ...action.product, size: action.size, qty: initialQty }];
    }
    case 'REMOVE_ITEM': {
      return state.filter((i) => !(i.id === action.id && i.size === action.size));
    }
    case 'UPDATE_QTY': {
      if (action.qty < 1) return state.filter((i) => !(i.id === action.id && i.size === action.size));
      return state.map((i) => {
        if (i.id !== action.id || i.size !== action.size) return i;
        const limit = resolveStockLimit(i);
        const nextQty = limit != null ? Math.min(action.qty, limit) : action.qty;
        return { ...i, qty: Math.max(1, nextQty) };
      });
    }
    case 'CLEAR': {
      return [];
    }
    default:
      return state;
  }
}

export function calculateItemCount(items) {
  return items.reduce((sum, i) => sum + i.qty, 0);
}

export function calculateSubtotal(items) {
  return items.reduce((sum, i) => sum + i.price * i.qty, 0);
}
