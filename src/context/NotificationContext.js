'use client';

import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { collection, query, orderBy, limit, onSnapshot, addDoc, serverTimestamp, doc, updateDoc, getDocs, where } from 'firebase/firestore';
import { getFirebaseDb } from '@/lib/firebaseClient';
import { useAuth } from './AuthContext';

const NotificationContext = createContext(null);

export function NotificationProvider({ children }) {
  const { user, isAdmin } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user || !isAdmin) {
      setNotifications([]);
      setUnreadCount(0);
      setLoading(false);
      return;
    }

    let cancelled = false;
    try {
      const db = getFirebaseDb();
      const q = query(collection(db, 'notifications'), orderBy('createdAt', 'desc'), limit(50));
      const unsub = onSnapshot(q, (snap) => {
        if (cancelled) return;
        const items = snap.docs.map(d => ({ id: d.id, ...d.data() }));
        setNotifications(items);
        setUnreadCount(items.filter(n => !n.read).length);
        setLoading(false);
      }, (err) => {
        console.error('Notifications listener error:', err);
        setLoading(false);
      });
      return () => { cancelled = true; unsub(); };
    } catch (e) {
      console.error('Notifications setup error:', e);
      setLoading(false);
    }
  }, [user, isAdmin]);

  const markAsRead = useCallback(async (id) => {
    try {
      const db = getFirebaseDb();
      await updateDoc(doc(db, 'notifications', id), { read: true });
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (e) {
      console.error('Error marking notification as read:', e);
    }
  }, []);

  const markAllAsRead = useCallback(async () => {
    try {
      const db = getFirebaseDb();
      const unread = notifications.filter(n => !n.read);
      await Promise.all(unread.map(n => updateDoc(doc(db, 'notifications', n.id), { read: true })));
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
      setUnreadCount(0);
    } catch (e) {
      console.error('Error marking all as read:', e);
    }
  }, [notifications]);

  const addNotification = useCallback(async ({ title, message, type, link }) => {
    try {
      const db = getFirebaseDb();
      await addDoc(collection(db, 'notifications'), {
        title,
        message,
        type: type || 'info',
        link: link || null,
        read: false,
        createdAt: new Date().toISOString(),
      });
    } catch (e) {
      console.error('Error adding notification:', e);
    }
  }, []);

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        loading,
        markAsRead,
        markAllAsRead,
        addNotification,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const ctx = useContext(NotificationContext);
  if (!ctx) throw new Error('useNotifications must be used within NotificationProvider');
  return ctx;
}
