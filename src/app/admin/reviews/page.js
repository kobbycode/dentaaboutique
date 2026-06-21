'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { collection, getDocs, doc, query, orderBy, updateDoc } from 'firebase/firestore';
import { getFirebaseDb } from '@/lib/firebaseClient';
import { useAuth } from '@/context/AuthContext';
import { REVIEW_STATUS_APPROVED } from '@/lib/status';

export default function AdminReviewsPage() {
  const { isAdmin, hydrated } = useAuth();
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingReview, setEditingReview] = useState(null);
  const [editForm, setEditForm] = useState({ text: '', rating: 5, name: '', status: REVIEW_STATUS_APPROVED });
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(null);

  useEffect(() => {
    async function load() {
      try {
        const db = getFirebaseDb();
        const q = query(collection(db, 'reviews'), orderBy('createdAt', 'desc'));
        const snap = await getDocs(q);
        setReviews(snap.docs.map(d => ({ id: d.id, ...d.data() })).filter(r => r._deleted !== true));
      } catch (e) {
        console.error('Error loading reviews:', e);
      }
      setLoading(false);
    }
    if (hydrated) load();
  }, [hydrated]);

  const handleDelete = async (id) => {
    setShowDeleteConfirm(null);
    try {
      const db = getFirebaseDb();
      await updateDoc(doc(db, 'reviews', id), { _deleted: true, _deletedAt: new Date().toISOString() });
      setReviews(prev => prev.filter(r => r.id !== id));
    } catch (e) {
      console.error('Error deleting review:', e);
    }
  };

  const handleEdit = (review) => {
    setEditingReview(review.id);
    setEditForm({
      text: review.text || '',
      rating: review.rating || 5,
      name: review.name || '',
      status: review.status || REVIEW_STATUS_APPROVED,
    });
  };

  const handleUpdate = async () => {
    try {
      const db = getFirebaseDb();
      await updateDoc(doc(db, 'reviews', editingReview), {
        text: editForm.text,
        rating: editForm.rating,
        name: editForm.name,
        status: editForm.status,
      });
      setReviews(prev => prev.map(r =>
        r.id === editingReview
          ? { ...r, text: editForm.text, rating: editForm.rating, name: editForm.name, status: editForm.status }
          : r
      ));
      setEditingReview(null);
    } catch (e) {
      console.error('Error updating review:', e);
    }
  };

  const handleApprove = async (id, status) => {
    try {
      const db = getFirebaseDb();
      await updateDoc(doc(db, 'reviews', id), { status });
      setReviews(prev => prev.map(r => (r.id === id ? { ...r, status } : r)));
    } catch (e) {
      console.error('Error updating review status:', e);
    }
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
          <p className="text-xs text-white/40 mb-6">You must be logged in as an administrator to manage reviews.</p>
          <Link href="/" className="btn-gold px-6 py-2.5 rounded-xl text-xs tracking-wider inline-block">Back to Site</Link>
        </div>
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="p-4 sm:p-6 lg:p-10">
      <div className="max-w-5xl mx-auto">
        <div className="mb-6">
          <span className="text-[10px] tracking-[0.3em] uppercase text-gold/60 mb-1 block">Feedback</span>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-white">Product Reviews</h1>
          <p className="text-white/40 text-sm font-light mt-1">Manage customer reviews across all products.</p>
        </div>

        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="flex flex-col items-center gap-3">
              <div className="w-8 h-8 border-2 border-gold border-t-transparent rounded-full animate-spin" />
              <p className="text-xs text-white/30">Loading reviews...</p>
            </div>
          </div>
        ) : reviews.length === 0 ? (
          <div className="glass rounded-2xl p-10 text-center border border-white/[0.06]">
            <p className="text-white/30 text-sm font-light">No reviews yet.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {reviews.map((r) => (
              <div key={r.id} className="glass rounded-2xl border border-white/[0.06] p-4 sm:p-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <p className="text-sm text-white/80 font-medium">{r.name}</p>
                      <span className="text-[10px] text-white/30">— {r.date}</span>
                      <span className={`text-[10px] font-medium uppercase px-2 py-1 rounded ${
                        r.status === REVIEW_STATUS_APPROVED || !r.status
                          ? 'bg-green-500/10 text-green-400 border border-green-500/20'
                          : 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20'
                      }`}>
                        {r.status || REVIEW_STATUS_APPROVED}
                      </span>
                    </div>
                    <div className="flex gap-0.5 mb-2">
                      {[...Array(5)].map((_, i) => (
                        <svg key={i} className={`w-3 h-3 ${i < (r.rating || 5) ? 'text-gold' : 'text-white/10'}`}
                          fill="currentColor" viewBox="0 0 20 20">
                          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                        </svg>
                      ))}
                    </div>
                    <p className="text-sm text-white/50 leading-relaxed">&ldquo;{r.text}&rdquo;</p>
                    {r.productId && (
                      <p className="text-[10px] text-white/20 mt-2">Product ID: {r.productId}</p>
                    )}
                  </div>
                  <div className="flex gap-1 shrink-0">
                    <button onClick={() => handleEdit(r)}
                      className="p-2 rounded-lg text-white/20 hover:text-gold transition-colors">
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                    </button>
                    {r.status !== REVIEW_STATUS_APPROVED && (
                      <button onClick={() => handleApprove(r.id, REVIEW_STATUS_APPROVED)}
                        className="p-2 rounded-lg text-white/20 hover:text-green-400 transition-colors">
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                        </svg>
                      </button>
                    )}
                    {r.status !== 'pending' && (
                      <button onClick={() => handleApprove(r.id, 'pending')}
                        className="p-2 rounded-lg text-white/20 hover:text-yellow-400 transition-colors">
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    )}
                    <button onClick={() => setShowDeleteConfirm(r.id)}
                      className="p-2 rounded-lg text-white/20 hover:text-red-400 transition-colors">
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                </div>
                {showDeleteConfirm === r.id && (
                  <motion.div
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-3 flex items-center gap-2 justify-end border-t border-white/[0.06] pt-3"
                  >
                    <span className="text-xs text-white/40">Delete this review?</span>
                    <button onClick={() => setShowDeleteConfirm(null)}
                      className="px-4 py-2 rounded-lg text-[10px] text-white/40 hover:text-white/70 border border-white/[0.08] transition-colors">
                      Cancel
                    </button>
                    <button onClick={() => handleDelete(r.id)}
                      className="px-4 py-2 rounded-lg text-[10px] text-red-400 bg-red-500/10 border border-red-500/20 hover:bg-red-500/20 transition-colors">
                      Delete
                    </button>
                  </motion.div>
                )}
                {editingReview === r.id && (
                  <motion.div
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-3 border-t border-white/[0.06] pt-3 space-y-3"
                  >
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-[9px] tracking-[0.2em] uppercase text-white/30 block mb-1">Name</label>
                        <input
                          type="text"
                          value={editForm.name}
                          onChange={e => setEditForm(f => ({ ...f, name: e.target.value }))}
                          className="w-full bg-white/[0.04] border border-white/[0.08] text-white/80 text-xs rounded-lg px-3 py-1.5 focus:outline-none focus:border-gold/40"
                        />
                      </div>
                      <div>
                        <label className="text-[9px] tracking-[0.2em] uppercase text-white/30 block mb-1">Rating</label>
                        <select
                          value={editForm.rating}
                          onChange={e => setEditForm(f => ({ ...f, rating: Number(e.target.value) }))}
                          className="w-full bg-white/[0.04] border border-white/[0.08] text-white/60 text-xs rounded-lg px-3 py-1.5 focus:outline-none focus:border-gold/40 appearance-none cursor-pointer"
                        >
                          {[1, 2, 3, 4, 5].map(n => (
                            <option key={n} value={n} className="bg-onyx">{n}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                    <div>
                      <label className="text-[9px] tracking-[0.2em] uppercase text-white/30 block mb-1">Text</label>
                      <textarea
                        value={editForm.text}
                        onChange={e => setEditForm(f => ({ ...f, text: e.target.value }))}
                        rows={2}
                        className="w-full bg-white/[0.04] border border-white/[0.08] text-white/80 text-xs rounded-lg px-3 py-1.5 focus:outline-none focus:border-gold/40 resize-none"
                      />
                    </div>
                    <div className="flex gap-2 justify-end">
                      <button onClick={() => setEditingReview(null)}
                        className="px-4 py-2.5 rounded-lg text-[10px] text-white/40 hover:text-white/70 border border-white/[0.08] transition-colors">
                        Cancel
                      </button>
                      <button onClick={handleUpdate}
                        className="px-4 py-2.5 rounded-lg text-[10px] btn-gold">
                        Save
                      </button>
                    </div>
                  </motion.div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
}
