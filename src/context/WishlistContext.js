'use client';

import { createContext, useContext, useState, useCallback, useEffect, useMemo } from 'react';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { getFirebaseDb } from '@/lib/firebaseClient';

const WishlistContext = createContext(null);
const STORAGE_KEY = 'dentaah-wishlist';

export function WishlistProvider({ children, user }) {
  const [items, setItems] = useState([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      if (data) setItems(JSON.parse(data));
    } catch (e) { console.error('Error loading wishlist:', e); }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch (e) { console.error('Error saving wishlist:', e); }
  }, [items, hydrated]);

  useEffect(() => {
    if (!user || !hydrated) return;
    let cancelled = false;
    async function loadRemoteWishlist() {
      try {
        const db = getFirebaseDb();
        const snap = await getDoc(doc(db, 'wishlists', user.uid));
        if (cancelled || !snap.exists()) return;
        const remote = snap.data().items || [];
        if (remote.length > 0 && items.length === 0) {
          setItems(remote);
        }
      } catch (e) {
        console.error('Wishlist load failed', e);
      }
    }
    loadRemoteWishlist();
    return () => { cancelled = true; };
  }, [user, hydrated]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!user) return;
    const timer = setTimeout(async () => {
      try {
        const db = getFirebaseDb();
        await setDoc(doc(db, 'wishlists', user.uid), { items, updatedAt: new Date().toISOString() }, { merge: true });
      } catch (e) { console.error('Wishlist sync failed', e); }
    }, 1000);
    return () => clearTimeout(timer);
  }, [items, user]);

  /* O(1) lookup via Set — stable reference, no re-render cascade */
  const wishlistedIds = useMemo(() => new Set(items.map(p => p.id)), [items]);

  const toggle = useCallback((product) => {
    setItems(prev => {
      const exists = prev.some(p => p.id === product.id);
      return exists ? prev.filter(p => p.id !== product.id) : [...prev, product];
    });
  }, []);

  const removeItem = useCallback((id) => {
    setItems(prev => prev.filter(p => p.id !== id));
  }, []);

  const isWishlisted = useCallback((id) => wishlistedIds.has(id), [wishlistedIds]);

  return (
    <WishlistContext.Provider value={{ items, toggle, isWishlisted, removeItem, count: items.length, hydrated }}>
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error('useWishlist must be used within WishlistProvider');
  return ctx;
}
