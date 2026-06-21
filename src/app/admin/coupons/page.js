'use client';

import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  collection, addDoc, getDocs, doc, updateDoc, query, limit,
} from 'firebase/firestore';
import { getFirebaseDb } from '@/lib/firebaseClient';
import { formatCurrency } from '@/lib/currency';
import { useNotifications } from '@/context/NotificationContext';
import ConfirmDialog from '@/components/admin/ConfirmDialog';

function generateCode(length = 8) {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  return Array.from({ length }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
}

const emptyForm = {
  code: '',
  type: 'percent',   // 'percent' | 'fixed'
  value: '',
  expiresAt: '',
  active: true,
  description: '',
};

export default function AdminCouponsPage() {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState('');

  async function fetchCoupons() {
    setLoading(true);
    try {
      const db = getFirebaseDb();
      const snap = await getDocs(query(collection(db, 'coupons'), limit(500)));
      const items = snap.docs.map(d => ({ id: d.id, ...d.data() })).filter(c => !c._deleted);
      items.sort((a, b) => (b.createdAt || '') > (a.createdAt || '') ? 1 : -1);
      setCoupons(items);
    } catch (e) { console.error('Error fetching coupons:', e); }
    setLoading(false);
  }

  useEffect(() => { fetchCoupons(); }, []);

  function openAdd() {
    setEditingCoupon(null);
    setForm({ ...emptyForm, code: generateCode() });
    setError('');
    setShowForm(true);
  }

  function openEdit(coupon) {
    setEditingCoupon(coupon);
    setForm({
      code: coupon.code || '',
      type: coupon.type || 'percent',
      value: coupon.value?.toString() || '',
      expiresAt: coupon.expiresAt || '',
      active: coupon.active ?? true,
      description: coupon.description || '',
    });
    setError('');
    setShowForm(true);
  }

  async function handleSave(e) {
    e.preventDefault();
    setError('');
    if (!form.code.trim()) { setError('Code is required.'); return; }
    if (!form.value || Number(form.value) <= 0) { setError('Value must be greater than 0.'); return; }
    if (form.type === 'percent' && Number(form.value) > 100) { setError('Percentage cannot exceed 100.'); return; }

    setSaving(true);
    try {
      const db = getFirebaseDb();
      const payload = {
        code: form.code.trim().toUpperCase(),
        type: form.type,
        value: Number(form.value),
        expiresAt: form.expiresAt || null,
        active: form.active,
        description: form.description.trim(),
      };

      if (editingCoupon) {
        await updateDoc(doc(db, 'coupons', editingCoupon.id), payload);
      } else {
        await addDoc(collection(db, 'coupons'), {
          ...payload,
          createdAt: new Date().toISOString(),
          usageCount: 0,
        });
      }
      setShowForm(false);
      await fetchCoupons();
    } catch (e) {
      console.error('Error saving coupon:', e);
      setError('Failed to save coupon. Try again.');
    }
    setSaving(false);
  }

  const { addNotification } = useNotifications();

  async function toggleActive(coupon) {
    try {
      const db = getFirebaseDb();
      await updateDoc(doc(db, 'coupons', coupon.id), { active: !coupon.active });
      setCoupons(prev => prev.map(c => c.id === coupon.id ? { ...c, active: !c.active } : c));
    } catch (e) { console.error('Error toggling coupon:', e); }
  }

  const confirmDeleteCoupon = async () => {
    if (!confirmDelete) return;
    setDeletingId(confirmDelete);
    try {
      const db = getFirebaseDb();
      await updateDoc(doc(db, 'coupons', confirmDelete), { _deleted: true, _deletedAt: new Date().toISOString() });
      setCoupons(prev => prev.filter(c => c.id !== confirmDelete));
      setConfirmDelete(null);
      addNotification({ title: 'Coupon Deleted', message: 'The coupon has been removed.', type: 'info' });
    } catch (err) {
      console.error('Error deleting coupon:', err);
      addNotification({ title: 'Error', message: 'Delete failed: ' + (err.message || err), type: 'info' });
    }
    setDeletingId(null);
  };

  const filteredCoupons = useMemo(() => {
    if (!search.trim()) return coupons;
    const q = search.toLowerCase();
    return coupons.filter(c =>
      (c.code || '').toLowerCase().includes(q) ||
      (c.description || '').toLowerCase().includes(q)
    );
  }, [coupons, search]);

  const isExpired = (c) => c.expiresAt && new Date(c.expiresAt) < new Date();

  return (
    <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="p-4 sm:p-6 lg:p-10">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <span className="text-[10px] tracking-[0.3em] uppercase text-gold/60 mb-1 block">Promotions</span>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-white">Coupons</h1>
          </div>
          <button
            onClick={openAdd}
            className="btn-gold px-5 py-2.5 rounded-xl text-xs tracking-[0.2em] whitespace-nowrap"
          >
            + Create Coupon
          </button>
        </div>

        {/* Search */}
        <div className="relative mb-6">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search by code or description..."
            className="w-full h-10 pl-9 pr-4 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white text-sm placeholder-white/20 focus:outline-none focus:border-gold/40 transition-all max-w-xs"
          />
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
          {[
            { label: 'Total Coupons', value: coupons.length },
            { label: 'Active', value: coupons.filter(c => c.active && !isExpired(c)).length },
            { label: 'Expired', value: coupons.filter(isExpired).length },
            { label: 'Inactive', value: coupons.filter(c => !c.active).length },
          ].map(stat => (
            <div key={stat.label} className="glass rounded-2xl p-4 sm:p-5 border border-white/[0.06]">
              <p className="text-[10px] text-white/30 tracking-wider uppercase mb-2">{stat.label}</p>
              <p className="font-serif text-xl sm:text-2xl font-bold text-white">{stat.value}</p>
            </div>
          ))}
        </div>

        {/* Coupons table */}
        {loading ? (
          <div className="glass rounded-2xl border border-white/[0.06] p-10 text-center">
            <div className="w-6 h-6 border-2 border-gold/40 border-t-gold rounded-full animate-spin mx-auto" />
          </div>
        ) : coupons.length === 0 ? (
          <div className="glass rounded-2xl border border-white/[0.06] p-16 text-center">
            <div className="w-14 h-14 rounded-full bg-white/[0.03] flex items-center justify-center mx-auto mb-4">
              <svg className="w-7 h-7 text-white/20" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
              </svg>
            </div>
            <p className="text-white/30 text-sm font-light">No coupons yet. Create your first one.</p>
          </div>
        ) : filteredCoupons.length === 0 ? (
          <div className="glass rounded-2xl border border-white/[0.06] p-16 text-center">
            <p className="text-white/30 text-sm font-light">No coupons match your search.</p>
          </div>
        ) : (
          <div className="glass rounded-2xl border border-white/[0.06] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-white/[0.06]">
                    {['Code', 'Type / Value', 'Expires', 'Uses', 'Status', 'Actions'].map(h => (
                      <th key={h} className="px-4 py-3.5 text-left text-[9px] tracking-[0.25em] uppercase text-white/30 font-medium">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.04]">
                  {filteredCoupons.map(coupon => {
                    const expired = isExpired(coupon);
                    return (
                      <tr key={coupon.id} className="hover:bg-white/[0.02] transition-colors">
                        <td className="px-4 py-3.5">
                          <div>
                            <span className="font-mono text-sm font-bold text-gold tracking-widest">
                              {coupon.code}
                            </span>
                            {coupon.description && (
                              <p className="text-[10px] text-white/30 mt-0.5">{coupon.description}</p>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-3.5">
                          <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold ${
                            coupon.type === 'percent'
                              ? 'bg-purple-500/10 text-purple-300 border border-purple-500/20'
                              : 'bg-blue-500/10 text-blue-300 border border-blue-500/20'
                          }`}>
                            {coupon.type === 'percent' ? `${coupon.value}% off` : `GHS ${coupon.value} off`}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 text-sm">
                          {coupon.expiresAt ? (
                            <span className={expired ? 'text-red-400' : 'text-white/50'}>
                              {new Date(coupon.expiresAt).toLocaleDateString()}
                              {expired && <span className="ml-1.5 text-[9px] tracking-wider uppercase bg-red-500/10 text-red-400 px-1.5 py-0.5 rounded">Expired</span>}
                            </span>
                          ) : (
                            <span className="text-white/20">—</span>
                          )}
                        </td>
                        <td className="px-4 py-3.5">
                          <span className="text-sm text-white/50">{coupon.usageCount || 0}</span>
                        </td>
                        <td className="px-4 py-3.5">
                          <button
                            onClick={() => toggleActive(coupon)}
                            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                              coupon.active && !expired ? 'bg-gold/70' : 'bg-white/10'
                            }`}
                          >
                            <span className={`inline-block h-4 w-4 rounded-full bg-white shadow transition-transform ${
                              coupon.active && !expired ? 'translate-x-5' : 'translate-x-1'
                            }`} />
                          </button>
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => openEdit(coupon)}
                              className="p-2 rounded-lg text-white/30 hover:text-blue-400 hover:bg-blue-400/10 transition-all"
                              title="Edit"
                            >
                              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                              </svg>
                            </button>
                            <button
                              onClick={() => setConfirmDelete(coupon.id)}
                              disabled={deletingId === coupon.id}
                              className="p-2 rounded-lg text-white/30 hover:text-red-400 hover:bg-red-400/10 transition-all disabled:opacity-40"
                              title="Delete"
                            >
                              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                              </svg>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Add/Edit Modal */}
        <ConfirmDialog
          open={confirmDelete !== null}
          onClose={() => !deletingId && setConfirmDelete(null)}
          onConfirm={confirmDeleteCoupon}
          title="Delete Coupon"
          message="Delete this coupon? This cannot be undone."
          confirmLabel="Delete"
          cancelLabel="Cancel"
          loading={deletingId !== null}
          variant="danger"
        />

        <AnimatePresence>
          {showForm && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
              onClick={() => setShowForm(false)}
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                onClick={e => e.stopPropagation()}
                className="glass-strong rounded-2xl border border-white/[0.1] w-full max-w-md"
              >
                <div className="p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="font-serif text-xl font-bold text-white">
                      {editingCoupon ? 'Edit Coupon' : 'Create Coupon'}
                    </h2>
                    <button onClick={() => setShowForm(false)} className="text-white/30 hover:text-white/60 transition-colors">
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>

                  <form onSubmit={handleSave} className="space-y-4">
                    {/* Code */}
                    <div>
                      <label className="text-[10px] tracking-[0.2em] uppercase text-white/40 block mb-1.5">Coupon Code</label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          required
                          value={form.code}
                          onChange={e => setForm(f => ({ ...f, code: e.target.value.toUpperCase() }))}
                          className="flex-1 bg-white/[0.04] border border-white/[0.08] text-white/80 text-sm rounded-xl px-4 py-2.5 focus:outline-none focus:border-gold/40 placeholder:text-white/20 font-mono tracking-widest"
                          placeholder="e.g. SAVE20"
                        />
                        <button
                          type="button"
                          onClick={() => setForm(f => ({ ...f, code: generateCode() }))}
                          className="px-3 py-2.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.1] border border-white/[0.08] text-white/50 hover:text-white text-[10px] tracking-wider transition-all whitespace-nowrap"
                        >
                          Generate
                        </button>
                      </div>
                    </div>

                    {/* Type & Value */}
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-[10px] tracking-[0.2em] uppercase text-white/40 block mb-1.5">Discount Type</label>
                        <select
                          value={form.type}
                          onChange={e => setForm(f => ({ ...f, type: e.target.value }))}
                          className="w-full bg-white/[0.04] border border-white/[0.08] text-white/60 text-sm rounded-xl px-4 py-2.5 focus:outline-none focus:border-gold/40 appearance-none cursor-pointer"
                        >
                          <option value="percent" className="bg-onyx">Percentage (%)</option>
                          <option value="fixed" className="bg-onyx">Fixed Amount (GHS)</option>
                        </select>
                      </div>
                      <div>
                        <label className="text-[10px] tracking-[0.2em] uppercase text-white/40 block mb-1.5">
                          Value {form.type === 'percent' ? '(%)' : '(GHS)'}
                        </label>
                        <input
                          type="number"
                          required
                          min="1"
                          max={form.type === 'percent' ? '100' : undefined}
                          value={form.value}
                          onChange={e => setForm(f => ({ ...f, value: e.target.value }))}
                          className="w-full bg-white/[0.04] border border-white/[0.08] text-white/80 text-sm rounded-xl px-4 py-2.5 focus:outline-none focus:border-gold/40 placeholder:text-white/20"
                          placeholder={form.type === 'percent' ? '20' : '50'}
                        />
                      </div>
                    </div>

                    {/* Expiry */}
                    <div>
                      <label className="text-[10px] tracking-[0.2em] uppercase text-white/40 block mb-1.5">
                        Expiry Date <span className="normal-case text-white/20">(optional)</span>
                      </label>
                      <input
                        type="date"
                        value={form.expiresAt}
                        onChange={e => setForm(f => ({ ...f, expiresAt: e.target.value }))}
                        className="w-full bg-white/[0.04] border border-white/[0.08] text-white/60 text-sm rounded-xl px-4 py-2.5 focus:outline-none focus:border-gold/40"
                      />
                    </div>

                    {/* Description */}
                    <div>
                      <label className="text-[10px] tracking-[0.2em] uppercase text-white/40 block mb-1.5">
                        Internal Note <span className="normal-case text-white/20">(optional)</span>
                      </label>
                      <input
                        type="text"
                        value={form.description}
                        onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                        className="w-full bg-white/[0.04] border border-white/[0.08] text-white/80 text-sm rounded-xl px-4 py-2.5 focus:outline-none focus:border-gold/40 placeholder:text-white/20"
                        placeholder="e.g. Summer sale 2026"
                      />
                    </div>

                    {/* Active toggle */}
                    <label className="flex items-center gap-3 cursor-pointer">
                      <button
                        type="button"
                        onClick={() => setForm(f => ({ ...f, active: !f.active }))}
                        className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${form.active ? 'bg-gold/70' : 'bg-white/10'}`}
                      >
                        <span className={`inline-block h-3.5 w-3.5 rounded-full bg-white shadow transition-transform ${form.active ? 'translate-x-4' : 'translate-x-1'}`} />
                      </button>
                      <span className="text-xs text-white/60">Active (can be used by customers)</span>
                    </label>

                    {error && (
                      <p className="text-[11px] text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
                        {error}
                      </p>
                    )}

                    <div className="flex gap-3 pt-1">
                      <button
                        type="button"
                        onClick={() => setShowForm(false)}
                        className="flex-1 px-4 py-2.5 rounded-xl text-xs tracking-[0.2em] border border-white/[0.1] text-white/40 hover:text-white/70 transition-all"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={saving}
                        className="flex-1 btn-gold px-4 py-2.5 rounded-xl text-xs tracking-[0.2em] disabled:opacity-50"
                      >
                        {saving ? 'Saving...' : editingCoupon ? 'Save Changes' : 'Create Coupon'}
                      </button>
                    </div>
                  </form>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
