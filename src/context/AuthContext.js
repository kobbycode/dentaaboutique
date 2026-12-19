'use client';

import { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { createUserWithEmailAndPassword, onAuthStateChanged, signInWithEmailAndPassword, signOut, updateProfile } from 'firebase/auth';
import { doc, setDoc, getDoc, collection, query, where, orderBy, getDocs, addDoc } from 'firebase/firestore';
import { getFirebaseAuth, getFirebaseDb } from '@/lib/firebaseClient';

const AUTH_ERRORS = {
  'auth/invalid-credential':      'Incorrect email or password. Please try again.',
  'auth/invalid-email':           'Please enter a valid email address.',
  'auth/user-not-found':          'No account found with this email address.',
  'auth/wrong-password':          'Incorrect password. Please try again.',
  'auth/email-already-in-use':    'An account with this email already exists.',
  'auth/weak-password':           'Password must be at least 6 characters long.',
  'auth/too-many-requests':       'Too many failed attempts. Please wait a moment and try again.',
  'auth/user-disabled':           'This account has been disabled. Please contact support.',
  'auth/network-request-failed':  'Network error. Please check your internet connection.',
  'auth/popup-closed-by-user':    'Sign-in was cancelled.',
  'auth/requires-recent-login':   'Please log out and log back in to continue.',
};

function getAuthErrorMessage(code, mode = 'login') {
  if (code && AUTH_ERRORS[code]) return AUTH_ERRORS[code];
  return mode === 'register'
    ? 'Unable to create your account. Please try again.'
    : 'Unable to sign in. Please check your details and try again.';
}


const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [orders, setOrders] = useState([]);
  const [hydrated, setHydrated] = useState(false);
  const [authError, setAuthError] = useState('');

  useEffect(() => {
    let cancelled = false;
    let unsubscribe = () => {};
    let hydratedTimeout = null;

    async function init() {
      try {
        const auth = getFirebaseAuth();
        setAuthError('');

        // Fallback: force hydrated after 10s if auth listener never fires
        hydratedTimeout = setTimeout(() => {
          if (!cancelled) {
            console.warn('[AuthProvider] Auth listener timeout - forcing hydrated');
            setHydrated(true);
          }
        }, 10000);

        unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
          if (cancelled) return;

          if (!fbUser) {
            setUser(null);
            setOrders([]);
            setHydrated(true);
            return;
          }

          try {
            const db = getFirebaseDb();
            const userDoc = await getDoc(doc(db, 'users', fbUser.uid));
            if (userDoc.exists()) {
              setUser(userDoc.data());
            } else {
              setUser({ uid: fbUser.uid, email: fbUser.email, name: fbUser.displayName, role: 'customer' });
            }
          } catch (e) {
            console.error('Error fetching user doc:', e);
            setUser({ uid: fbUser.uid, email: fbUser.email, name: fbUser.displayName, role: 'customer' });
          } finally {
            if (hydratedTimeout) clearTimeout(hydratedTimeout);
            setHydrated(true);
          }
        });
      } catch (e) {
        console.error('[AuthProvider] Init error:', e);
        setAuthError(e?.message || 'Auth unavailable');
        setUser(null);
        setOrders([]);
        setHydrated(true);
      }
    }

    init();

    return () => {
      cancelled = true;
      unsubscribe();
      if (hydratedTimeout) clearTimeout(hydratedTimeout);
    };
  }, []);

  const refreshOrders = useCallback(async () => {
    try {
      const db = getFirebaseDb();
      const q = query(collection(db, 'orders'), where('userId', '==', user.uid), orderBy('createdAt', 'desc'));
      const snapshot = await getDocs(q);
      const next = snapshot.docs
        .map(d => ({ id: d.id, ...d.data() }))
        .filter(d => !d._deleted);
      setOrders(next);
      return next;
    } catch (e) {
      console.error('Error refreshing orders:', e);
      return [];
    }
  }, [user]);

  useEffect(() => {
    if (!hydrated || !user) return;
    refreshOrders();
  }, [hydrated, user, refreshOrders]);

  const login = useCallback(async (email, password) => {
    try {
      const auth = getFirebaseAuth();
      const sanitizedEmail = (email || '').trim();
      const sanitizedPassword = (password || '').trim();
      await signInWithEmailAndPassword(auth, sanitizedEmail, sanitizedPassword);
      return { success: true };
    } catch (e) {
      return { error: getAuthErrorMessage(e?.code) };
    }
  }, []);

  const register = useCallback(async (name, email, password) => {
    try {
      const auth = getFirebaseAuth();
      const db = getFirebaseDb();
      const sanitizedEmail = (email || '').trim();
      const sanitizedPassword = (password || '').trim();
      const cred = await createUserWithEmailAndPassword(auth, sanitizedEmail, sanitizedPassword);
      await updateProfile(cred.user, { displayName: name });

      await setDoc(doc(db, 'users', cred.user.uid), {
        uid: cred.user.uid,
        name,
        email: sanitizedEmail,
        role: 'customer',
        createdAt: new Date().toISOString(),
      }, { merge: true });

      return { success: true };
    } catch (e) {
      return { error: getAuthErrorMessage(e?.code, 'register') };
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      const auth = getFirebaseAuth();
      await signOut(auth);
    } catch (e) {
      console.error('Error during logout:', e);
      setUser(null);
      setOrders([]);
    }
  }, []);

  const addOrder = useCallback(async (order) => {
    try {
      let idToken = null;
      try {
        const auth = getFirebaseAuth();
        if (auth.currentUser) {
          idToken = await auth.currentUser.getIdToken();
        }
      } catch {
        idToken = null;
      }

      const headers = { 'Content-Type': 'application/json' };
      if (idToken) headers.Authorization = `Bearer ${idToken}`;

      try {
        const apiRes = await fetch('/api/orders', {
          method: 'POST',
          headers,
          body: JSON.stringify(order),
        });
        const apiData = await apiRes.json().catch(() => ({}));
        if (apiRes.ok && apiData?.orderId) {
          if (user) await refreshOrders();
          return {
            success: true,
            orderId: apiData.orderId,
            notificationCreated: Boolean(apiData.notificationCreated),
          };
        }
        if (!apiData?.fallback) {
          return { error: apiData?.error || 'Unable to create order' };
        }
      } catch {
        // Network/API unavailable — fall back to client Firestore write
      }

      const db = getFirebaseDb();
      const orderPayload = {
        ...order,
        userId: user?.uid || null,
        email: order.email || user?.email || '',
        status: 'processing',
        createdAt: new Date().toISOString(),
      };
      const orderRef = await addDoc(collection(db, 'orders'), orderPayload);

      // Best-effort email alert
      fetch('/api/notify-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId: orderRef.id, order: orderPayload }),
      }).catch(() => {});

      if (user) await refreshOrders();
      return { success: true, orderId: orderRef.id, notificationCreated: false };
    } catch (e) {
      console.error('Error creating order:', e);
      return { error: 'Unable to create order' };
    }
  }, [user, refreshOrders]);

  const isAdmin = user?.role === 'admin' || user?.role === 'super_admin';
  const isSuperAdmin = user?.role === 'super_admin';

  return (
    <AuthContext.Provider value={{ user, orders, login, register, logout, addOrder, refreshOrders, isAdmin, isSuperAdmin, hydrated, authError }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
