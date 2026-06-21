'use client';

import { createContext, useContext, useReducer, useCallback, useEffect, useState } from 'react';
import { cartReducer as reduceCart, calculateItemCount, calculateSubtotal } from '@/lib/cart';
import { collection, query, where, getDocs, doc, setDoc, getDoc } from 'firebase/firestore';
import { getFirebaseDb } from '@/lib/firebaseClient';
import { formatCurrency } from '@/lib/currency';
import { DEFAULT_SIZE } from '@/lib/theme';

const CartContext = createContext(null);

const storageKey = 'dentaah-cart';
const couponStorageKey = 'dentaah-coupon';

function loadCart() {
  try {
    const data = localStorage.getItem(storageKey);
    return data ? JSON.parse(data) : [];
  } catch (e) {
    console.error('Error loading cart:', e);
    return [];
  }
}

function loadSavedCoupon() {
  try {
    const data = localStorage.getItem(couponStorageKey);
    return data ? JSON.parse(data) : null;
  } catch (e) {
    console.error('Error loading saved coupon:', e);
    return null;
  }
}

function saveCart(items) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(items));
  } catch (e) { console.error('Error saving cart:', e); }
}

function saveCoupon(coupon) {
  try {
    if (coupon) {
      localStorage.setItem(couponStorageKey, JSON.stringify(coupon));
    } else {
      localStorage.removeItem(couponStorageKey);
    }
  } catch (e) { console.error('Error saving coupon:', e); }
}

function cartReducer(state, action) {
  if (action.type === 'HYDRATE') return action.items;
  const next = reduceCart(state, action);
  saveCart(next);
  return next;
}

export function CartProvider({ children, user }) {
  const [items, dispatch] = useReducer(cartReducer, []);
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponError, setCouponError] = useState('');
  const [couponLoading, setCouponLoading] = useState(false);

  const itemCount = calculateItemCount(items);
  const subtotal = calculateSubtotal(items);

  // Hydrate cart from localStorage after mount
  useEffect(() => {
    const saved = loadCart();
    if (saved.length > 0) {
      dispatch({ type: 'HYDRATE', items: saved });
    }
    // Restore saved coupon
    const savedCoupon = loadSavedCoupon();
    if (savedCoupon) {
      setAppliedCoupon(savedCoupon);
    }
  }, []);

  // Re-validate minimum purchase whenever the subtotal changes
  useEffect(() => {
    if (!appliedCoupon) return;
    if (appliedCoupon.minPurchase && subtotal < appliedCoupon.minPurchase) {
      setAppliedCoupon(null);
      saveCoupon(null);
      setCouponError(
        `Coupon removed — cart total fell below the minimum purchase of ${formatCurrency(appliedCoupon.minPurchase)}.`
      );
    }
  }, [subtotal]);

  // Load cart from Firestore when user signs in (if local cart is empty)
  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    async function loadRemoteCart() {
      try {
        const db = getFirebaseDb();
        const snap = await getDoc(doc(db, 'carts', user.uid));
        if (cancelled || !snap.exists()) return;
        const remote = snap.data().items || [];
        if (remote.length > 0 && items.length === 0) {
          dispatch({ type: 'HYDRATE', items: remote });
        }
      } catch (e) {
        console.error('Cart load failed', e);
      }
    }
    loadRemoteCart();
    return () => { cancelled = true; };
  }, [user]); // eslint-disable-line react-hooks/exhaustive-deps

  // Sync cart to Firestore for logged-in users
  useEffect(() => {
    if (!user) return;
    const timer = setTimeout(async () => {
      try {
        const db = getFirebaseDb();
        await setDoc(doc(db, 'carts', user.uid), { items, updatedAt: new Date().toISOString() }, { merge: true });
      } catch (e) { console.error('Cart sync failed', e); }
    }, 1000);
    return () => clearTimeout(timer);
  }, [items, user]);

  const addItem = useCallback((product, size = DEFAULT_SIZE, qty = 1) => {
    dispatch({ type: 'ADD_ITEM', product, size, qty });
  }, []);

  const removeItem = useCallback((id, size) => {
    dispatch({ type: 'REMOVE_ITEM', id, size });
  }, []);

  const updateQty = useCallback((id, size, qty) => {
    dispatch({ type: 'UPDATE_QTY', id, size, qty });
  }, []);

  const clearCart = useCallback(() => {
    dispatch({ type: 'CLEAR' });
    setAppliedCoupon(null);
    saveCoupon(null);
  }, []);

  // Calculate coupon discount
  let couponDiscount = 0;
  if (appliedCoupon) {
    if (appliedCoupon.type === 'percent') {
      couponDiscount = Math.round((subtotal * appliedCoupon.value) / 100 * 100) / 100;
    } else if (appliedCoupon.type === 'fixed') {
      couponDiscount = Math.min(appliedCoupon.value, subtotal);
    }
  }

  const total = Math.max(0, subtotal - couponDiscount);

  const applyCoupon = useCallback(async (code) => {
    if (!code || !code.trim()) {
      setCouponError('Please enter a coupon code.');
      return false;
    }
    setCouponLoading(true);
    setCouponError('');
    try {
      const db = getFirebaseDb();
      const q = query(
        collection(db, 'coupons'),
        where('code', '==', code.trim().toUpperCase()),
        where('active', '==', true)
      );
      const snap = await getDocs(q);
      const activeCoupons = snap.docs.filter(d => !d.data()._deleted);
      if (activeCoupons.length === 0) {
        setCouponError('Invalid or expired coupon code.');
        setCouponLoading(false);
        return false;
      }
      const couponDoc = activeCoupons[0];
      const couponData = { id: couponDoc.id, ...couponDoc.data() };

      // Check expiry
      if (couponData.expiresAt) {
        const expiry = new Date(couponData.expiresAt);
        if (expiry < new Date()) {
          setCouponError('This coupon has expired.');
          setCouponLoading(false);
          return false;
        }
      }

      // Check minimum purchase
      if (couponData.minPurchase && subtotal < couponData.minPurchase) {
        setCouponError(`Minimum purchase of ${formatCurrency(couponData.minPurchase)} required.`);
        setCouponLoading(false);
        return false;
      }

      setAppliedCoupon(couponData);
      saveCoupon(couponData);
      setCouponLoading(false);
      return true;
    } catch (e) {
      console.error('Error applying coupon:', e);
      setCouponError('Failed to apply coupon. Please try again.');
      setCouponLoading(false);
      return false;
    }
  }, [subtotal]);

  const removeCoupon = useCallback(() => {
    setAppliedCoupon(null);
    saveCoupon(null);
    setCouponError('');
  }, []);

  return (
    <CartContext.Provider
      value={{
        items,
        addItem,
        removeItem,
        updateQty,
        clearCart,
        itemCount,
        subtotal,
        total,
        appliedCoupon,
        couponDiscount,
        couponError,
        couponLoading,
        applyCoupon,
        removeCoupon,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
