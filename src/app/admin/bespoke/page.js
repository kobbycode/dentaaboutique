'use client';

import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { collection, getDocs, query, orderBy, doc, updateDoc } from 'firebase/firestore';
import { getFirebaseDb } from '@/lib/firebaseClient';
import { formatCurrency } from '@/lib/currency';
import { BESPOKE_STATUS_OPTIONS as statusOptions, BESPOKE_STATUS_COLORS as statusColors } from '@/lib/status';
import ConfirmDialog from '@/components/admin/ConfirmDialog';

export default function AdminBespokePage() {
  const [requests, setRequests] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [expanded, setExpanded] = useState(null);
  const [loading, setLoading] = useState(true);
  const [confirmDeleteBespoke, setConfirmDeleteBespoke] = useState(null);
  const [deletingBespoke, setDeletingBespoke] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const db = getFirebaseDb();
        const q = query(collection(db, 'bespoke'), orderBy('createdAt', 'desc'));
        const snapshot = await getDocs(q);
        if (!cancelled) {
          setRequests(snapshot.docs.map(d => ({ id: d.id, ...d.data() })).filter(r => !r._deleted));
        }
      } catch (e) {
        console.error('Error loading bespoke requests:', e);
      }
      if (!cancelled) setLoading(false);
    }
    load();
    return () => { cancelled = true; };
  }, []);

  const updateStatus = async (id, newStatus) => {
    try {
      const db = getFirebaseDb();
      await updateDoc(doc(db, 'bespoke', id), { status: newStatus });
      setRequests(prev => prev.map(r => (r.id === id ? { ...r, status: newStatus } : r)));
    } catch (e) {
      console.error('Error updating bespoke status:', e);
    }
  };

  const confirmDeleteBespokeFn = async () => {
    if (!confirmDeleteBespoke) return;
    setDeletingBespoke(true);
    try {
      const db = getFirebaseDb();
      await updateDoc(doc(db, 'bespoke', confirmDeleteBespoke), { _deleted: true, _deletedAt: new Date().toISOString() });
      setRequests(prev => prev.filter(r => r.id !== confirmDeleteBespoke));
      setConfirmDeleteBespoke(null);
    } catch (e) {
      console.error('Error deleting bespoke request:', e);
    }
    setDeletingBespoke(false);
  };

  const filtered = useMemo(() => {
    let result = [...requests];
    if (statusFilter !== 'all') result = result.filter(r => (r.status || 'new') === statusFilter);
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(r =>
        (r.firstName || '').toLowerCase().includes(q) ||
        (r.lastName || '').toLowerCase().includes(q) ||
        (r.email || '').toLowerCase().includes(q) ||
        (r.id || '').toLowerCase().includes(q)
      );
    }
    return result;
  }, [requests, statusFilter, search]);

  const stats = useMemo(() => ({
    total: requests.length,
    new: requests.filter(r => r.status === 'new' || !r.status).length,
    inProgress: requests.filter(r => r.status === 'in_progress').length,
    completed: requests.filter(r => r.status === 'completed').length,
  }), [requests]);

  if (loading) {
    return (
      <div className="p-6 lg:p-10">
        <div className="flex items-center justify-center h-64">
          <div className="flex flex-col items-center gap-3">
            <div className="w-8 h-8 border-2 border-gold border-t-transparent rounded-full animate-spin" />
            <p className="text-xs text-white/30">Loading bespoke requests...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="p-4 sm:p-6 lg:p-10">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <span className="text-[10px] tracking-[0.3em] uppercase text-gold/60 mb-1 block">Custom Orders</span>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-white">Bespoke Requests</h1>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="relative flex-1">
            <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search by name, email, or id..."
              className="w-full h-10 pl-9 pr-4 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white text-sm placeholder-white/20 focus:outline-none focus:border-gold/40 transition-all"
            />
          </div>
          <select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
            className="h-10 px-4 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white/60 text-sm focus:outline-none focus:border-gold/40 appearance-none cursor-pointer"
          >
            <option value="all" className="bg-onyx">All Statuses</option>
            {statusOptions.map(s => (
              <option key={s} className="bg-onyx" value={s}>{s.replace('_', ' ')}</option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          <div className="glass rounded-xl p-4 sm:p-5 border border-white/[0.06]">
            <p className="text-[10px] tracking-[0.2em] uppercase text-white/30 mb-2">Total</p>
            <p className="font-serif text-xl sm:text-xl font-bold text-white">{stats.total}</p>
          </div>
          <div className="glass rounded-xl p-4 sm:p-5 border border-gold/10">
            <p className="text-[10px] tracking-[0.2em] uppercase text-gold/60 mb-2">New</p>
            <p className="font-serif text-xl sm:text-xl font-bold text-gold">{stats.new}</p>
          </div>
          <div className="glass rounded-xl p-4 sm:p-5 border border-purple-500/10">
            <p className="text-[10px] tracking-[0.2em] uppercase text-purple-400/60 mb-2">In Progress</p>
            <p className="font-serif text-xl sm:text-xl font-bold text-purple-400">{stats.inProgress}</p>
          </div>
          <div className="glass rounded-xl p-4 sm:p-5 border border-green-500/10">
            <p className="text-[10px] tracking-[0.2em] uppercase text-green-400/60 mb-2">Completed</p>
            <p className="font-serif text-xl sm:text-xl font-bold text-green-400">{stats.completed}</p>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="glass rounded-2xl p-10 text-center border border-white/[0.06]">
            <p className="text-white/30 text-sm font-light">
              {search || statusFilter !== 'all' ? 'No requests match your search.' : 'No bespoke requests yet.'}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((req) => (
              <div key={req.id} className="glass rounded-2xl border border-white/[0.06] overflow-hidden">
                <button
                  onClick={() => setExpanded(expanded === req.id ? null : req.id)}
                  className="w-full flex items-center justify-between p-4 sm:p-5 hover:bg-white/[0.02] transition-colors text-left"
                >
                  <div className="flex items-center gap-3 sm:gap-6 min-w-0">
                    <div className="min-w-0">
                      <p className="text-xs text-white/80 font-medium truncate">
                        {req.firstName} {req.lastName}
                      </p>
                      <p className="text-[10px] text-white/30 truncate">{req.email}</p>
                    </div>
                    <span className="hidden sm:block text-[10px] text-white/20 shrink-0">
                      {req.createdAt ? new Date(req.createdAt).toLocaleDateString() : ''}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className={`px-2.5 py-1 rounded text-[10px] font-medium uppercase ${statusColors[req.status] || statusColors.new}`}>
                      {req.status || 'new'}
                    </span>
                    <svg
                      className={`w-4 h-4 text-white/20 transition-transform duration-200 ${expanded === req.id ? 'rotate-180' : ''}`}
                      fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                </button>

                {expanded === req.id && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="border-t border-white/[0.06] px-4 sm:px-5 py-4"
                  >
                    <div className="grid sm:grid-cols-2 gap-4 mb-4">
                      <div>
                        <p className="text-[9px] tracking-[0.2em] uppercase text-white/30 mb-1">Pattern</p>
                        <p className="text-sm text-white/70">{req.pattern?.label || req.pattern || 'N/A'}</p>
                      </div>
                      <div>
                        <p className="text-[9px] tracking-[0.2em] uppercase text-white/30 mb-1">Material</p>
                        <p className="text-sm text-white/70">{req.material?.label || req.material || 'N/A'}</p>
                      </div>
                      <div>
                        <p className="text-[9px] tracking-[0.2em] uppercase text-white/30 mb-1">Yards</p>
                        <p className="text-sm text-white/70">{req.yards || 'N/A'}</p>
                      </div>
                      <div>
                        <p className="text-[9px] tracking-[0.2em] uppercase text-white/30 mb-1">Occasion</p>
                        <p className="text-sm text-white/70">{req.occasion || 'N/A'}</p>
                      </div>
                      {req.phone && (
                        <div>
                          <p className="text-[9px] tracking-[0.2em] uppercase text-white/30 mb-1">Phone</p>
                          <p className="text-sm text-white/70">{req.phone}</p>
                        </div>
                      )}
                      {req.colors && (
                        <div>
                          <p className="text-[9px] tracking-[0.2em] uppercase text-white/30 mb-1">Color Preferences</p>
                          <p className="text-sm text-white/70">{req.colors}</p>
                        </div>
                      )}
                      <div>
                        <p className="text-[9px] tracking-[0.2em] uppercase text-white/30 mb-1">Total Price</p>
                        <p className="font-serif text-base font-bold text-gold-metallic">
                          {formatCurrency(req.totalPrice || req.total || 0)}
                        </p>
                      </div>
                    </div>

                    {req.notes && (
                      <div className="mb-4">
                        <p className="text-[9px] tracking-[0.2em] uppercase text-white/30 mb-1">Notes</p>
                        <p className="text-sm text-white/60 bg-white/[0.03] rounded-xl px-4 py-3">{req.notes}</p>
                      </div>
                    )}

                    <div className="flex items-center gap-2 pt-3 border-t border-white/[0.06]">
                      <span className="text-[9px] tracking-[0.2em] uppercase text-white/30">Status</span>
                      <select
                        value={req.status || 'new'}
                        onChange={(e) => updateStatus(req.id, e.target.value)}
                        className="bg-white/[0.04] border border-white/[0.08] text-white/60 text-[10px] rounded-lg px-3 py-2.5 focus:outline-none focus:border-gold/40 appearance-none cursor-pointer uppercase tracking-wider"
                      >
                        {statusOptions.map(s => (
                          <option key={s} className="bg-onyx" value={s}>{s.replace('_', ' ')}</option>
                        ))}
                      </select>
                      <button
                        onClick={() => setConfirmDeleteBespoke(req.id)}
                        className="ml-auto py-1.5 px-2.5 rounded-lg text-red-400/50 hover:text-red-400 border border-transparent hover:border-red-500/10 hover:bg-red-500/5 transition-all"
                      >
                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  </motion.div>
                )}
              </div>
            ))}
          </div>
        )}

        <ConfirmDialog
          open={confirmDeleteBespoke !== null}
          onClose={() => !deletingBespoke && setConfirmDeleteBespoke(null)}
          onConfirm={confirmDeleteBespokeFn}
          title="Delete Request"
          message="This will permanently remove this bespoke request."
          confirmLabel="Delete"
          cancelLabel="Cancel"
          loading={deletingBespoke}
          variant="danger"
        />
      </div>
    </motion.div>
  );
}
