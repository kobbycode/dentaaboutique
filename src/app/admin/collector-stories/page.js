'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { collection, getDocs, addDoc, updateDoc, doc, query, limit } from 'firebase/firestore';
import { getFirebaseDb } from '@/lib/firebaseClient';
import { useAuth } from '@/context/AuthContext';
import { useNotifications } from '@/context/NotificationContext';
import collectorStories from '@/data/collectorStories';
import ConfirmDialog from '@/components/admin/ConfirmDialog';

export default function AdminCollectorStoriesPage() {
  const { isAdmin, hydrated } = useAuth();
  const { addNotification } = useNotifications();
  const [testimonials, setTestimonials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ name: '', role: '', text: '', rating: 5 });
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const db = getFirebaseDb();
        const snap = await getDocs(query(collection(db, 'testimonials'), limit(200)));
        let list = snap.docs.map(d => ({ id: d.id, ...d.data() }));
        if (snap.docs.length === 0) {
          for (const story of collectorStories) {
            const ref = await addDoc(collection(db, 'testimonials'), {
              ...story,
              createdAt: new Date().toISOString(),
            });
            list.push({ id: ref.id, ...story, createdAt: new Date().toISOString() });
          }
        }
        list = list.filter(t => !t._deleted);
        setTestimonials(list);
      } catch (e) {
        console.error('Error loading testimonials:', e);
      }
      setLoading(false);
    }
    if (hydrated) load();
  }, [hydrated]);

  const resetForm = () => {
    setForm({ name: '', role: '', text: '', rating: 5 });
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.text) return;
    try {
      const db = getFirebaseDb();
      if (editingId) {
        await updateDoc(doc(db, 'testimonials', editingId), form);
        setTestimonials(prev => prev.map(t => (t.id === editingId ? { ...t, ...form } : t)));
      } else {
        const ref = await addDoc(collection(db, 'testimonials'), {
          ...form,
          createdAt: new Date().toISOString(),
        });
        setTestimonials(prev => [...prev, { id: ref.id, ...form }]);
      }
      resetForm();
    } catch (e) {
      console.error('Error saving testimonial:', e);
    }
  };

  const handleDelete = (id) => setConfirmDelete(id);

  const handleConfirmDelete = async () => {
    if (!confirmDelete) return;
    setDeleting(true);
    try {
      const db = getFirebaseDb();
      await updateDoc(doc(db, 'testimonials', confirmDelete), {
        _deleted: true,
        _deletedAt: new Date().toISOString(),
      });
      setTestimonials(prev => prev.filter(t => t.id !== confirmDelete));
      setConfirmDelete(null);
      addNotification({ title: 'Story Deleted', message: 'Collector story has been removed.', type: 'info' });
    } catch (e) {
      console.error('Error deleting testimonial:', e);
      addNotification({ title: 'Error', message: 'Failed to delete story.', type: 'info' });
    }
    setDeleting(false);
  };

  const handleEdit = (t) => {
    setEditingId(t.id);
    setForm({ name: t.name, role: t.role || '', text: t.text, rating: t.rating || 5 });
  };

  if (!hydrated) return null;

  if (!isAdmin) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center p-4">
        <div className="text-center max-w-sm glass rounded-2xl p-8 border border-red-500/10">
          <div className="w-16 h-16 rounded-full bg-red-500/10 text-red-500 flex items-center justify-center mx-auto mb-4 border border-red-500/20">
            <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
          </div>
          <h2 className="font-serif text-lg font-bold text-white mb-2">Access Denied</h2>
          <p className="text-xs text-white/40 mb-6">You must be logged in as an administrator to manage collector stories.</p>
          <Link href="/" className="btn-gold px-6 py-2.5 rounded-xl text-xs tracking-wider inline-block">Back to Site</Link>
        </div>
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="p-4 sm:p-6 lg:p-10">
      <div className="max-w-5xl mx-auto">
        <div className="mb-6">
          <span className="text-[10px] tracking-[0.3em] uppercase text-gold/60 mb-1 block">Collector Stories</span>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-white">Voices of the Kingdom</h1>
          <p className="text-white/40 text-sm font-light mt-1">Manage testimonials that appear on the homepage.</p>
        </div>

        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="flex flex-col items-center gap-3">
              <div className="w-8 h-8 border-2 border-gold border-t-transparent rounded-full animate-spin" />
              <p className="text-xs text-white/30">Loading stories...</p>
            </div>
          </div>
        ) : (
          <>
            <div className="glass rounded-2xl border border-white/[0.06] p-5 sm:p-6 mb-6">
              <h2 className="font-serif text-lg font-bold text-white mb-5">
                {editingId ? 'Edit Story' : 'Add New Story'}
              </h2>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] tracking-[0.2em] uppercase text-white/40 block mb-1.5">Name</label>
                    <input type="text" required value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                      className="w-full bg-white/[0.04] border border-white/[0.08] text-white/80 text-sm rounded-xl px-4 py-2.5 focus:outline-none focus:border-gold/40"
                      placeholder="Customer name" />
                  </div>
                  <div>
                    <label className="text-[10px] tracking-[0.2em] uppercase text-white/40 block mb-1.5">Role / Title</label>
                    <input type="text" value={form.role} onChange={e => setForm(f => ({ ...f, role: e.target.value }))}
                      className="w-full bg-white/[0.04] border border-white/[0.08] text-white/80 text-sm rounded-xl px-4 py-2.5 focus:outline-none focus:border-gold/40"
                      placeholder="e.g. Customer, Bride, CEO" />
                  </div>
                </div>
                <div>
                  <label className="text-[10px] tracking-[0.2em] uppercase text-white/40 block mb-1.5">Testimonial</label>
                  <textarea required value={form.text} onChange={e => setForm(f => ({ ...f, text: e.target.value }))}
                    rows={3}
                    className="w-full bg-white/[0.04] border border-white/[0.08] text-white/80 text-sm rounded-xl px-4 py-2.5 focus:outline-none focus:border-gold/40 resize-none"
                    placeholder="What they said..." />
                </div>
                <div>
                  <label className="text-[10px] tracking-[0.2em] uppercase text-white/40 block mb-1.5">Rating</label>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map(n => (
                      <button key={n} type="button" onClick={() => setForm(f => ({ ...f, rating: n }))}
                        className={`p-1.5 rounded-lg transition-all ${n <= form.rating ? 'text-gold' : 'text-white/10'}`}>
                        <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
                          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                        </svg>
                      </button>
                    ))}
                  </div>
                </div>
                <div className="flex gap-3">
                  {editingId && (
                    <button type="button" onClick={resetForm}
                      className="px-4 py-2.5 rounded-xl text-xs tracking-[0.2em] border border-white/[0.1] text-white/40 hover:text-white/70 transition-all">Cancel</button>
                  )}
                  <button type="submit"
                    disabled={!form.name || !form.text}
                    className="btn-gold px-6 py-2.5 rounded-xl text-xs tracking-[0.2em] disabled:opacity-50">
                    {editingId ? 'Update Story' : 'Add Story'}
                  </button>
                </div>
              </form>
            </div>

            <div className="space-y-3">
              {testimonials.length === 0 ? (
                <div className="glass rounded-2xl p-10 text-center border border-white/[0.06]">
                  <p className="text-white/30 text-sm font-light">No collector stories yet.</p>
                </div>
              ) : (
                testimonials.map((t) => (
                  <div key={t.id} className="glass rounded-2xl border border-white/[0.06] p-4 sm:p-5">
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <p className="text-sm text-white/80 font-medium">{t.name}</p>
                          {t.role && <span className="text-[10px] text-white/30">— {t.role}</span>}
                        </div>
                        <div className="flex gap-0.5 mb-2">
                          {[...Array(5)].map((_, i) => (
                            <svg key={i} className={`w-3 h-3 ${i < (t.rating || 5) ? 'text-gold' : 'text-white/10'}`}
                              fill="currentColor" viewBox="0 0 20 20">
                              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                            </svg>
                          ))}
                        </div>
                        <p className="text-sm text-white/50 leading-relaxed">&ldquo;{t.text}&rdquo;</p>
                      </div>
                      <div className="flex gap-1 shrink-0">
                        <button onClick={() => handleEdit(t)}
                          className="p-1.5 rounded-lg text-white/20 hover:text-gold transition-colors"
                          aria-label="Edit testimonial">
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                          </svg>
                        </button>
                        <button onClick={() => handleDelete(t.id)}
                          className="p-1.5 rounded-lg text-white/20 hover:text-red-400 transition-colors"
                          aria-label="Delete testimonial">
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </>
        )}
      </div>
      <ConfirmDialog
        open={!!confirmDelete}
        onClose={() => !deleting && setConfirmDelete(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Collector Story"
        message="This will permanently remove this story from the homepage."
        confirmLabel="Delete"
        cancelLabel="Cancel"
        loading={deleting}
        variant="danger"
      />
    </motion.div>
  );
}
