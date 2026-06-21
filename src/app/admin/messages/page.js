'use client';

import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { collection, getDocs, query, orderBy, doc, updateDoc, deleteDoc } from 'firebase/firestore';
import { getFirebaseDb } from '@/lib/firebaseClient';
import ConfirmDialog from '@/components/admin/ConfirmDialog';

export default function AdminMessagesPage() {
  const [messages, setMessages] = useState([]);
  const [expanded, setExpanded] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
const [confirmDelete, setConfirmDelete] = useState(null);
const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const db = getFirebaseDb();
        const q = query(collection(db, 'contact'), orderBy('createdAt', 'desc'));
        const snapshot = await getDocs(q);
        if (!cancelled) {
          setMessages(snapshot.docs.map(d => ({ id: d.id, ...d.data() })).filter(m => !m._deleted));
        }
      } catch (e) {
        console.error('Error loading messages:', e);
      }
      if (!cancelled) setLoading(false);
    }
    load();
    return () => { cancelled = true; };
  }, []);

  const filtered = useMemo(() => {
    if (filter === 'read') return messages.filter(m => m.read);
    if (filter === 'unread') return messages.filter(m => !m.read);
    return messages;
  }, [messages, filter]);

  const toggleRead = async (msgId, current) => {
    try {
      const db = getFirebaseDb();
      await updateDoc(doc(db, 'contact', msgId), { read: !current });
      setMessages(prev => prev.map(m => (m.id === msgId ? { ...m, read: !current } : m)));
    } catch (e) {
      console.error('Error toggling read status:', e);
    }
  };

  const handleConfirmDelete = async () => {
    if (!confirmDelete) return;
    setDeleting(true);
    try {
      const db = getFirebaseDb();
      await updateDoc(doc(db, 'contact', confirmDelete), {
        _deleted: true,
        _deletedAt: new Date().toISOString(),
      });
      setMessages(prev =>
        prev.map(m =>
          m.id === confirmDelete ? { ...m, _deleted: true, _deletedAt: new Date().toISOString() } : m
        )
      );
      setConfirmDelete(null);
    } catch (e) {
      console.error('Error deleting message:', e);
    }
    setDeleting(false);
  };

  const deleteMessage = (msgId) => {
    setConfirmDelete(msgId);
  };

  const stats = useMemo(() => ({
    total: messages.length,
    unread: messages.filter(m => !m.read).length,
  }), [messages]);

  if (loading) {
    return (
      <div className="p-6 lg:p-10">
        <div className="flex items-center justify-center h-64">
          <div className="flex flex-col items-center gap-3">
            <div className="w-8 h-8 border-2 border-gold border-t-transparent rounded-full animate-spin" />
            <p className="text-xs text-white/30">Loading messages...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="p-4 sm:p-6 lg:p-10">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <span className="text-[10px] tracking-[0.3em] uppercase text-gold/60 mb-1 block">Inbox</span>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-white">
            Messages
            {stats.unread > 0 && (
              <span className="ml-3 text-xs font-sans font-normal text-gold bg-gold/10 px-2 py-0.5 rounded-full">
                {stats.unread} unread
              </span>
            )}
          </h1>
        </div>

        <div className="flex gap-2 mb-6">
          {['all', 'unread', 'read'].map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-2.5 rounded-lg text-[10px] font-medium tracking-wider uppercase transition-all ${
                filter === f
                  ? 'bg-gold/10 text-gold border border-gold/20'
                  : 'bg-white/[0.04] text-white/40 hover:text-white/70 border border-white/[0.06]'
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <div className="glass rounded-2xl p-10 text-center border border-white/[0.06]">
            <p className="text-white/30 text-sm font-light">No messages found.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((msg) => (
              <div
                key={msg.id}
                className={`glass rounded-2xl border overflow-hidden transition-all ${
                  !msg.read ? 'border-gold/20 bg-gold/[0.02]' : 'border-white/[0.06]'
                }`}
              >
                <button
                  onClick={() => {
                    setExpanded(expanded === msg.id ? null : msg.id);
                    if (!msg.read) toggleRead(msg.id, false);
                  }}
                  className="w-full flex items-center justify-between p-4 sm:p-5 hover:bg-white/[0.02] transition-colors text-left"
                >
                  <div className="flex items-center gap-3 sm:gap-6 min-w-0">
                    {!msg.read && <span className="w-2 h-2 rounded-full bg-gold shrink-0" />}
                    <div>
                      <p className={`text-sm ${!msg.read ? 'text-white font-medium' : 'text-white/60'}`}>
                        {msg.name || 'Unknown'}
                      </p>
                      <p className="text-[10px] text-white/30 truncate max-w-[160px] sm:max-w-[300px]">
                        {msg.subject || msg.email || 'No subject'}
                      </p>
                    </div>
                    <span className="hidden sm:block text-[10px] text-white/20">
                      {msg.createdAt ? new Date(msg.createdAt).toLocaleDateString() : ''}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={(e) => { e.stopPropagation(); toggleRead(msg.id, msg.read); }}
                      className={`p-2 rounded-lg transition-colors ${
                        msg.read ? 'text-white/20 hover:text-gold' : 'text-gold'
                      }`}
                      title={msg.read ? 'Mark as unread' : 'Mark as read'}
                    >
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                      </svg>
                    </button>
                    <button
                      onClick={(e) => { e.stopPropagation(); deleteMessage(msg.id); }}
                      className="p-2 rounded-lg text-white/20 hover:text-red-400 transition-colors"
                      title="Delete message"
                    >
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                    <svg
                      className={`w-4 h-4 text-white/20 transition-transform duration-200 ${expanded === msg.id ? 'rotate-180' : ''}`}
                      fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                </button>

                {expanded === msg.id && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="border-t border-white/[0.06] px-4 sm:px-5 py-4"
                  >
                    <div className="grid sm:grid-cols-3 gap-4 mb-4">
                      <div>
                        <p className="text-[9px] tracking-[0.2em] uppercase text-white/30 mb-1">Name</p>
                        <p className="text-sm text-white/70">{msg.name || 'N/A'}</p>
                      </div>
                      <div>
                        <p className="text-[9px] tracking-[0.2em] uppercase text-white/30 mb-1">Email</p>
                        <p className="text-sm text-white/70">{msg.email || 'N/A'}</p>
                      </div>
                      <div>
                        <p className="text-[9px] tracking-[0.2em] uppercase text-white/30 mb-1">Phone</p>
                        <p className="text-sm text-white/70">{msg.phone || 'N/A'}</p>
                      </div>
                    </div>

                    {msg.subject && (
                      <div className="mb-3">
                        <p className="text-[9px] tracking-[0.2em] uppercase text-white/30 mb-1">Subject</p>
                        <p className="text-sm text-white-70">{msg.subject}</p>
                      </div>
                    )}

                    <div>
                      <p className="text-[9px] tracking-[0.2em] uppercase text-white/30 mb-1">Message</p>
                      <div className="bg-white/[0.03] rounded-xl px-4 py-3">
                        <p className="text-sm text-white/60 leading-relaxed whitespace-pre-wrap">{msg.message}</p>
                      </div>
                    </div>

                    <p className="text-[10px] text-white/20 mt-4">
                      Received: {msg.createdAt ? new Date(msg.createdAt).toLocaleString() : 'Unknown'}
                    </p>
                  </motion.div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      <ConfirmDialog
        open={!!confirmDelete}
        onClose={() => setConfirmDelete(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Message"
        message="Are you sure you want to delete this message? This action cannot be undone."
        confirmLabel="Delete"
        cancelLabel="Cancel"
        loading={deleting}
        variant="danger"
      />
    </motion.div>
  );
}
