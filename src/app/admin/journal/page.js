'use client';

import { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';
import { doc, setDoc, collection, getDocs, deleteDoc, addDoc, query, limit, updateDoc } from 'firebase/firestore';
import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { getFirebaseDb, getFirebaseStorage } from '@/lib/firebaseClient';
import { useAuth } from '@/context/AuthContext';
import { useNotifications } from '@/context/NotificationContext';
import Link from 'next/link';
import journalPosts from '@/data/journalPosts';
import ConfirmDialog from '@/components/admin/ConfirmDialog';

export default function AdminJournalPage() {
  const { isAdmin, isSuperAdmin, hydrated } = useAuth();
  const { addNotification } = useNotifications();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [showEditForm, setShowEditForm] = useState(false);
  const [editingPost, setEditingPost] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [deleteError, setDeleteError] = useState('');

  const [form, setForm] = useState({
    title: '',
    excerpt: '',
    content: '',
    category: 'Heritage',
    readTime: '5 min read',
    image: '',
    author: "Dentaa's Heritage",
  });

  const [editForm, setEditForm] = useState({
    title: '',
    excerpt: '',
    content: '',
    category: 'Heritage',
    readTime: '5 min read',
    image: '',
    author: "Dentaa's Heritage",
  });

  useEffect(() => {
    async function loadPosts() {
      try {
        const db = getFirebaseDb();
        const snap = await getDocs(query(collection(db, 'journal_posts'), limit(200)));
        let items = snap.docs.map(d => ({ id: d.id, ...d.data() }));
        if (snap.docs.length === 0) {
          for (const post of journalPosts) {
            const docId = post.slug || post.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
            const db2 = getFirebaseDb();
            await setDoc(doc(db2, 'journal_posts', docId), {
              ...post,
              createdAt: new Date().toISOString(),
            });
            items.push({ id: docId, ...post, createdAt: new Date().toISOString() });
          }
        }
        items = items.filter(p => !p._deleted);
        items.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
        setPosts(items);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    if (hydrated) {
      loadPosts();
    }
  }, [hydrated]);

  const handleFileUpload = async (e, isEdit = false) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploadError(null);
    setUploading(true);
    setUploadProgress(0);

    try {
      const storage = getFirebaseStorage();
      const storageRef = ref(storage, `journal/${Date.now()}_${file.name}`);
      const uploadTask = uploadBytesResumable(storageRef, file);

      await new Promise((resolve, reject) => {
        uploadTask.on(
          'state_changed',
          (snapshot) => {
            const progress = Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 100);
            setUploadProgress(progress);
          },
          (error) => {
            console.error('Upload error:', error);
            reject(error);
          },
          async () => {
            const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
            if (isEdit) {
              setEditForm(prev => ({ ...prev, image: downloadURL }));
            } else {
              setForm(prev => ({ ...prev, image: downloadURL }));
            }
            resolve();
          }
        );
      });
    } catch (err) {
      console.error(err);
      setUploadError(err?.code === 'storage/unauthorized'
        ? 'Upload failed — permission denied. Make sure Firebase Storage rules are deployed.'
        : err?.message || 'Upload failed. Please try again.');
    } finally {
      setUploading(false);
      setUploadProgress(0);
      e.target.value = '';
    }
  };

  const handleAddPost = async (e) => {
    e.preventDefault();
    setSaving('add');
    try {
      const db = getFirebaseDb();
      const refDoc = doc(collection(db, 'journal_posts'));
      const newPost = {
        title: form.title,
        excerpt: form.excerpt,
        content: form.content,
        category: form.category,
        readTime: form.readTime,
        image: form.image || null,
        author: form.author || "Dentaa's Heritage",
        createdAt: new Date().toISOString(),
        date: new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
      };

      await setDoc(refDoc, newPost);
      setForm({
        title: '',
        excerpt: '',
        content: '',
        category: 'Heritage',
        readTime: '5 min read',
        image: '',
        author: "Dentaa's Heritage",
      });
      setShowAddForm(false);
      addNotification({ title: 'Article Created', message: `"${newPost.title}" has been published.`, type: 'info', link: '/admin/journal' });
      
      // reload
      const snap = await getDocs(query(collection(db, 'journal_posts'), limit(200)));
      const items = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      items.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
      setPosts(items);
    } catch (err) {
      console.error(err);
      addNotification({ title: 'Error', message: 'Failed to create article.', type: 'info' });
    } finally {
      setSaving(null);
    }
  };

  const handleEditPost = async (e) => {
    e.preventDefault();
    setSaving('edit');
    try {
      const db = getFirebaseDb();
      const refDoc = doc(db, 'journal_posts', editingPost.id);
      const updatedFields = {
        title: editForm.title,
        excerpt: editForm.excerpt,
        content: editForm.content,
        category: editForm.category,
        readTime: editForm.readTime,
        image: editForm.image || null,
        author: editForm.author || "Dentaa's Heritage",
      };

      await setDoc(refDoc, updatedFields, { merge: true });
      setPosts(prev => prev.map(p => p.id === editingPost.id ? { ...p, ...updatedFields } : p));
      setShowEditForm(false);
      setEditingPost(null);
      addNotification({ title: 'Article Updated', message: `"${updatedFields.title}" has been saved.`, type: 'info', link: '/admin/journal' });
    } catch (err) {
      console.error(err);
      addNotification({ title: 'Error', message: 'Failed to update article.', type: 'info' });
    } finally {
      setSaving(null);
    }
  };

  const confirmDeletePost = async () => {
    if (!confirmDelete) return;
    setDeleteError('');
    setDeletingId(confirmDelete);
    try {
      const db = getFirebaseDb();
      const docRef = doc(db, 'journal_posts', confirmDelete);
      await updateDoc(docRef, { _deleted: true, _deletedAt: new Date().toISOString() });
      setPosts(prev => prev.filter(p => p.id !== confirmDelete));
      setConfirmDelete(null);
      addNotification({ title: 'Article Deleted', message: 'The article has been removed.', type: 'info' });
    } catch (err) {
      console.error('Delete failed:', err);
      setDeleteError(String(err.message || err));
      addNotification({ title: 'Error', message: 'Delete failed: ' + err.message, type: 'info' });
    }
    setDeletingId(null);
  };

  const openEditModal = (post) => {
    setEditingPost(post);
    setEditForm({
      title: post.title || '',
      excerpt: post.excerpt || '',
      content: post.content || '',
      category: post.category || 'Heritage',
      readTime: post.readTime || '5 min read',
      image: post.image || '',
      author: post.author || "Dentaa's Heritage",
    });
    setShowEditForm(true);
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
          <p className="text-xs text-white/40 mb-6">You must be logged in as an administrator to view this page.</p>
          <Link href="/" className="btn-gold px-6 py-2.5 rounded-xl text-xs tracking-wider inline-block">
            Back to Site
          </Link>
        </div>
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="p-4 sm:p-6 lg:p-10">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <span className="text-[10px] tracking-[0.3em] uppercase text-gold/60 mb-1 block">Stories</span>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-white">Journal Management</h1>
          </div>
          <button
            onClick={() => setShowAddForm(true)}
            className="btn-gold px-5 py-2.5 rounded-xl text-xs tracking-[0.2em] whitespace-nowrap"
          >
            New Article
          </button>
        </div>

        {deleteError && (
          <div className="mb-4 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs flex items-center gap-2">
            <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
            </svg>
            <span>{deleteError}</span>
            <button onClick={() => setDeleteError('')} className="ml-auto text-red-400/60 hover:text-red-400">
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        )}

        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="flex flex-col items-center gap-3">
              <div className="w-8 h-8 border-2 border-gold border-t-transparent rounded-full animate-spin" />
              <p className="text-xs text-white/30">Loading articles...</p>
            </div>
          </div>
        ) : posts.length === 0 ? (
          <div className="glass rounded-2xl p-10 text-center border border-white/[0.06]">
            <p className="text-white/35 text-sm font-light mb-1">No articles in database.</p>
            <p className="text-white/20 text-xs">Add a new article using the button above to publish on the public blog.</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {posts.map((post) => (
              <div key={post.id} className="glass rounded-2xl overflow-hidden border border-white/[0.06] flex flex-col justify-between group">
                <div>
                  <div className="aspect-[16/10] relative bg-onyx bg-gradient-to-br from-gold/5 to-transparent">
                    {post.image ? (
                      <Image src={post.image} alt={post.title} fill className="object-cover" sizes="(max-width: 768px) 100vw, 30vw" />
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <svg className="w-12 h-12 text-white/10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={0.8} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" />
                        </svg>
                      </div>
                    )}
                    <div className="absolute top-2.5 left-2.5">
                      <span className="px-2 py-0.5 rounded text-[8px] font-semibold bg-gold/15 text-gold border border-gold/25 uppercase tracking-wider">
                        {post.category}
                      </span>
                    </div>
                  </div>
                  <div className="p-4">
                    <div className="flex items-center gap-2 text-[9px] text-white/30 mb-2">
                      <span>{post.date || 'No Date'}</span>
                      <span>·</span>
                      <span>{post.readTime}</span>
                    </div>
                    <h3 className="text-sm font-semibold text-white/90 line-clamp-1">{post.title}</h3>
                    <p className="text-xs text-white/40 mt-1.5 line-clamp-2 font-light leading-relaxed">{post.excerpt}</p>
                  </div>
                </div>
                
                <div className="px-4 pb-4 pt-2 border-t border-white/[0.04] flex gap-2">
                  <button
                    onClick={() => openEditModal(post)}
                    className="flex-1 py-2 rounded-xl text-[10px] font-medium tracking-wider uppercase bg-white/[0.04] hover:bg-white/[0.08] text-white/70 hover:text-white border border-white/[0.08] transition-all flex items-center justify-center gap-1.5"
                  >
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                    Edit
                  </button>
                  <button
                    onClick={() => setConfirmDelete(post.id)}
                    disabled={deletingId === post.id}
                    className="py-2 px-3 rounded-xl text-red-400/60 hover:text-red-400 border border-transparent hover:border-red-500/10 hover:bg-red-500/5 transition-all disabled:opacity-40"
                  >
                    {deletingId === post.id ? (
                      <svg className="w-3.5 h-3.5 animate-spin" viewBox="0 0 24 24" fill="none">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                      </svg>
                    ) : (
                      <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* --- ADD ARTICLE MODAL --- */}
        <AnimatePresence>
          {showAddForm && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
              onClick={() => setShowAddForm(false)}
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                onClick={(e) => e.stopPropagation()}
                className="glass-strong rounded-2xl border border-white/[0.1] w-full max-w-lg max-h-[90vh] overflow-y-auto"
              >
                <div className="p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="font-serif text-xl font-bold text-white">New Article</h2>
                    <button onClick={() => setShowAddForm(false)} className="text-white/30 hover:text-white/60 transition-colors">
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>

                  <form onSubmit={handleAddPost} className="space-y-4">
                    <div>
                      <label className="text-[10px] tracking-[0.2em] uppercase text-white/40 block mb-1.5">Article Title</label>
                      <input
                        type="text"
                        required
                        value={form.title}
                        onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                        className="w-full bg-white/[0.04] border border-white/[0.08] text-white/80 text-sm rounded-xl px-4 py-2.5 focus:outline-none focus:border-gold/40 placeholder:text-white/20"
                        placeholder="e.g. The Language of Kente"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-[10px] tracking-[0.2em] uppercase text-white/40 block mb-1.5">Category</label>
                        <select
                          value={form.category}
                          onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
                          className="w-full bg-white/[0.04] border border-white/[0.08] text-white/60 text-sm rounded-xl px-4 py-2.5 focus:outline-none focus:border-gold/40 appearance-none cursor-pointer"
                        >
                          {['Heritage', 'Craftsmanship', 'Style', 'Care', 'Stories'].map(c => (
                            <option key={c} value={c} className="bg-onyx">{c}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="text-[10px] tracking-[0.2em] uppercase text-white/40 block mb-1.5">Read Time</label>
                        <input
                          type="text"
                          required
                          value={form.readTime}
                          onChange={e => setForm(f => ({ ...f, readTime: e.target.value }))}
                          className="w-full bg-white/[0.04] border border-white/[0.08] text-white/80 text-sm rounded-xl px-4 py-2.5 focus:outline-none focus:border-gold/40 placeholder:text-white/20"
                          placeholder="e.g. 5 min read"
                        />
                      </div>
                    </div>

                    {/* Excerpt */}
                    <div>
                      <label className="text-[10px] tracking-[0.2em] uppercase text-white/40 block mb-1.5">Short Summary / Excerpt</label>
                      <textarea
                        required
                        rows={2}
                        value={form.excerpt}
                        onChange={e => setForm(f => ({ ...f, excerpt: e.target.value }))}
                        className="w-full bg-white/[0.04] border border-white/[0.08] text-white/80 text-sm rounded-xl px-4 py-2.5 focus:outline-none focus:border-gold/40 placeholder:text-white/20 resize-none"
                        placeholder="A one-sentence teaser..."
                      />
                    </div>

                    {/* Content */}
                    <div>
                      <label className="text-[10px] tracking-[0.2em] uppercase text-white/40 block mb-1.5">Article Content</label>
                      <textarea
                        required
                        rows={6}
                        value={form.content}
                        onChange={e => setForm(f => ({ ...f, content: e.target.value }))}
                        className="w-full bg-white/[0.04] border border-white/[0.08] text-white/80 text-sm rounded-xl px-4 py-2.5 focus:outline-none focus:border-gold/40 placeholder:text-white/20 resize-y"
                        placeholder="Write the full article details..."
                      />
                    </div>

                    {/* Cover Image Upload */}
                    <div>
                      <label className="text-[10px] tracking-[0.2em] uppercase text-white/40 block mb-1.5">Cover Image</label>
                      <div className="border border-dashed border-white/10 hover:border-gold/40 transition-colors rounded-xl p-4 text-center cursor-pointer relative bg-white/[0.01]">
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleFileUpload(e, false)}
                          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                          disabled={uploading}
                        />
                        <div className="flex flex-col items-center justify-center space-y-1">
                          <p className="text-xs text-white/60">Upload cover picture</p>
                          <p className="text-[9px] text-white/20">Supports PNG, JPG, WEBP</p>
                        </div>
                      </div>

                      {uploading && (
                        <div className="mt-2 space-y-1">
                          <div className="flex justify-between text-[10px] text-white/40">
                            <span>Uploading cover...</span>
                            <span>{uploadProgress}%</span>
                          </div>
                          <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
                            <div className="h-full bg-gold" style={{ width: `${uploadProgress}%` }} />
                          </div>
                        </div>
                      )}

                      {uploadError && (
                        <div className="mt-2 px-3 py-2 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-xs">
                          {uploadError}
                        </div>
                      )}

                      {form.image && (
                        <div className="mt-3 relative w-32 aspect-[16/10] rounded-lg overflow-hidden border border-white/10 bg-onyx">
                          <Image src={form.image} alt="Cover Preview" fill className="object-cover" />
                        </div>
                      )}
                    </div>

                    <div className="flex gap-3 pt-2">
                      <button
                        type="button"
                        onClick={() => setShowAddForm(false)}
                        className="flex-1 px-4 py-2.5 rounded-xl text-xs tracking-[0.2em] border border-white/[0.1] text-white/40 hover:text-white/70 transition-all"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={saving === 'add' || uploading}
                        className="flex-1 btn-gold px-4 py-2.5 rounded-xl text-xs tracking-[0.2em] disabled:opacity-50"
                      >
                        {saving === 'add' ? 'Saving...' : 'Publish Post'}
                      </button>
                    </div>
                  </form>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* --- EDIT ARTICLE MODAL --- */}
        <AnimatePresence>
          {showEditForm && editingPost && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
              onClick={() => setShowEditForm(false)}
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                onClick={(e) => e.stopPropagation()}
                className="glass-strong rounded-2xl border border-white/[0.1] w-full max-w-lg max-h-[90vh] overflow-y-auto"
              >
                <div className="p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="font-serif text-xl font-bold text-white">Edit Article</h2>
                    <button onClick={() => setShowEditForm(false)} className="text-white/30 hover:text-white/60 transition-colors">
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>

                  <form onSubmit={handleEditPost} className="space-y-4">
                    <div>
                      <label className="text-[10px] tracking-[0.2em] uppercase text-white/40 block mb-1.5">Article Title</label>
                      <input
                        type="text"
                        required
                        value={editForm.title}
                        onChange={e => setEditForm(f => ({ ...f, title: e.target.value }))}
                        className="w-full bg-white/[0.04] border border-white/[0.08] text-white/80 text-sm rounded-xl px-4 py-2.5 focus:outline-none focus:border-gold/40"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-[10px] tracking-[0.2em] uppercase text-white/40 block mb-1.5">Category</label>
                        <select
                          value={editForm.category}
                          onChange={e => setEditForm(f => ({ ...f, category: e.target.value }))}
                          className="w-full bg-white/[0.04] border border-white/[0.08] text-white/60 text-sm rounded-xl px-4 py-2.5 focus:outline-none focus:border-gold/40 appearance-none cursor-pointer"
                        >
                          {['Heritage', 'Craftsmanship', 'Style', 'Care', 'Stories'].map(c => (
                            <option key={c} value={c} className="bg-onyx">{c}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="text-[10px] tracking-[0.2em] uppercase text-white/40 block mb-1.5">Read Time</label>
                        <input
                          type="text"
                          required
                          value={editForm.readTime}
                          onChange={e => setEditForm(f => ({ ...f, readTime: e.target.value }))}
                          className="w-full bg-white/[0.04] border border-white/[0.08] text-white/80 text-sm rounded-xl px-4 py-2.5 focus:outline-none focus:border-gold/40"
                        />
                      </div>
                    </div>

                    {/* Excerpt */}
                    <div>
                      <label className="text-[10px] tracking-[0.2em] uppercase text-white/40 block mb-1.5">Short Summary / Excerpt</label>
                      <textarea
                        required
                        rows={2}
                        value={editForm.excerpt}
                        onChange={e => setEditForm(f => ({ ...f, excerpt: e.target.value }))}
                        className="w-full bg-white/[0.04] border border-white/[0.08] text-white/80 text-sm rounded-xl px-4 py-2.5 focus:outline-none focus:border-gold/40 placeholder:text-white/20 resize-none"
                      />
                    </div>

                    {/* Content */}
                    <div>
                      <label className="text-[10px] tracking-[0.2em] uppercase text-white/40 block mb-1.5">Article Content</label>
                      <textarea
                        required
                        rows={6}
                        value={editForm.content}
                        onChange={e => setEditForm(f => ({ ...f, content: e.target.value }))}
                        className="w-full bg-white/[0.04] border border-white/[0.08] text-white/80 text-sm rounded-xl px-4 py-2.5 focus:outline-none focus:border-gold/40 resize-y"
                      />
                    </div>

                    {/* Cover Image Upload */}
                    <div>
                      <label className="text-[10px] tracking-[0.2em] uppercase text-white/40 block mb-1.5">Cover Image</label>
                      <div className="border border-dashed border-white/10 hover:border-gold/40 transition-colors rounded-xl p-4 text-center cursor-pointer relative bg-white/[0.01]">
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleFileUpload(e, true)}
                          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                          disabled={uploading}
                        />
                        <div className="flex flex-col items-center justify-center space-y-1">
                          <p className="text-xs text-white/60">Upload new cover picture</p>
                          <p className="text-[9px] text-white/20">Supports PNG, JPG, WEBP</p>
                        </div>
                      </div>

                      {uploading && (
                        <div className="mt-2 space-y-1">
                          <div className="flex justify-between text-[10px] text-white/40">
                            <span>Uploading cover...</span>
                            <span>{uploadProgress}%</span>
                          </div>
                          <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
                            <div className="h-full bg-gold" style={{ width: `${uploadProgress}%` }} />
                          </div>
                        </div>
                      )}

                      {uploadError && (
                        <div className="mt-2 px-3 py-2 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-xs">
                          {uploadError}
                        </div>
                      )}

                      {editForm.image && (
                        <div className="mt-3 relative w-32 aspect-[16/10] rounded-lg overflow-hidden border border-white/10 bg-onyx">
                          <Image src={editForm.image} alt="Cover Preview" fill className="object-cover" />
                        </div>
                      )}
                    </div>

                    <div className="flex gap-3 pt-2">
                      <button
                        type="button"
                        onClick={() => setShowEditForm(false)}
                        className="flex-1 px-4 py-2.5 rounded-xl text-xs tracking-[0.2em] border border-white/[0.1] text-white/40 hover:text-white/70 transition-all"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={saving === 'edit' || uploading}
                        className="flex-1 btn-gold px-4 py-2.5 rounded-xl text-xs tracking-[0.2em] disabled:opacity-50"
                      >
                        {saving === 'edit' ? 'Saving...' : 'Save Changes'}
                      </button>
                    </div>
                  </form>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        <ConfirmDialog
          open={confirmDelete !== null}
          onClose={() => !deletingId && setConfirmDelete(null)}
          onConfirm={confirmDeletePost}
          title="Delete Article"
          message="This will permanently remove this article and it will disappear from the public blog."
          confirmLabel="Delete"
          cancelLabel="Cancel"
          loading={deletingId !== null}
          variant="danger"
        />
      </div>
    </motion.div>
  );
}
