'use client';

import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { collection, getDocs, query, orderBy } from 'firebase/firestore';
import { getFirebaseDb } from '@/lib/firebaseClient';

export default function AdminNewsletterPage() {
  const [subscribers, setSubscribers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const db = getFirebaseDb();
        const q = query(collection(db, 'newsletter'), orderBy('subscribedAt', 'desc'));
        const snapshot = await getDocs(q);
        if (!cancelled) {
          setSubscribers(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
        }
      } catch (e) {
        console.error('Error loading newsletter subscribers:', e);
      }
      if (!cancelled) setLoading(false);
    }
    load();
    return () => { cancelled = true; };
  }, []);

  const uniqueCount = useMemo(() => new Set(subscribers.map((s) => s.email?.toLowerCase())).size, [subscribers]);

  if (loading) {
    return (
      <div className="p-6 lg:p-10">
        <div className="flex items-center justify-center h-64">
          <div className="flex flex-col items-center gap-3">
            <div className="w-8 h-8 border-2 border-gold border-t-transparent rounded-full animate-spin" />
            <p className="text-xs text-white/30">Loading subscribers...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="p-4 sm:p-6 lg:p-10">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <span className="text-[10px] tracking-[0.3em] uppercase text-gold/60 mb-1 block">Marketing</span>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-white">Newsletter Subscribers</h1>
          <p className="text-white/30 text-sm mt-2">{uniqueCount} unique email{uniqueCount !== 1 ? 's' : ''}</p>
        </div>

        {subscribers.length === 0 ? (
          <div className="glass rounded-2xl p-10 text-center border border-white/[0.06]">
            <p className="text-white/30 text-sm font-light">No subscribers yet.</p>
          </div>
        ) : (
          <div className="glass rounded-2xl border border-white/[0.06] overflow-hidden">
            <div className="grid grid-cols-2 px-5 py-3 border-b border-white/[0.06] text-[10px] tracking-[0.2em] uppercase text-white/30">
              <span>Email</span>
              <span>Subscribed</span>
            </div>
            <div className="divide-y divide-white/[0.04] max-h-[70vh] overflow-y-auto">
              {subscribers.map((sub) => (
                <div key={sub.id} className="grid grid-cols-2 px-5 py-3.5 gap-4 hover:bg-white/[0.02]">
                  <p className="text-sm text-white/70 truncate">{sub.email}</p>
                  <p className="text-xs text-white/30 truncate">
                    {sub.subscribedAt ? new Date(sub.subscribedAt).toLocaleString() : '—'}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
}
