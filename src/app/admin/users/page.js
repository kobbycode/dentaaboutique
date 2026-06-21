'use client';

import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { collection, getDocs, query, orderBy, doc, updateDoc } from 'firebase/firestore';
import { getFirebaseDb } from '@/lib/firebaseClient';
import { useAuth } from '@/context/AuthContext';

export default function AdminUsersPage() {
  const { user: currentUser, isSuperAdmin } = useAuth();
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const db = getFirebaseDb();
        const q = query(collection(db, 'users'), orderBy('createdAt', 'desc'));
        const snapshot = await getDocs(q);
        if (!cancelled) {
          setUsers(snapshot.docs.map(d => ({ id: d.id, ...d.data() })));
        }
      } catch (e) {
        console.error('Error loading users:', e);
      }
      if (!cancelled) setLoading(false);
    }
    load();
    return () => { cancelled = true; };
  }, []);

  const filtered = useMemo(() => {
    if (!search.trim()) return users;
    const q = search.toLowerCase();
    return users.filter(u =>
      (u.name || '').toLowerCase().includes(q) ||
      (u.email || '').toLowerCase().includes(q)
    );
  }, [users, search]);

  const updateRole = async (userId, role) => {
    setProcessing(userId);
    try {
      const db = getFirebaseDb();
      await updateDoc(doc(db, 'users', userId), { role });
      setUsers(prev => prev.map(u => (u.id === userId ? { ...u, role } : u)));
    } catch (e) {
      console.error('Error updating user role:', e);
    }
    setProcessing(null);
  };

  const stats = useMemo(() => ({
    total: users.length,
    superAdmins: users.filter(u => u.role === 'super_admin').length,
    admins: users.filter(u => u.role === 'admin').length,
    customers: users.filter(u => u.role === 'customer' || !u.role).length,
  }), [users]);

  const roleBadge = (role) => {
    if (role === 'super_admin') {
      return 'bg-red-500/10 text-red-400 border border-red-500/20';
    }
    if (role === 'admin') {
      return 'bg-gold/10 text-gold border border-gold/20';
    }
    return 'bg-blue-500/10 text-blue-400 border border-blue-500/20';
  };

  if (loading) {
    return (
      <div className="p-6 lg:p-10">
        <div className="flex items-center justify-center h-64">
          <div className="flex flex-col items-center gap-3">
            <div className="w-8 h-8 border-2 border-gold border-t-transparent rounded-full animate-spin" />
            <p className="text-xs text-white/30">Loading users...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="p-4 sm:p-6 lg:p-10">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <span className="text-[10px] tracking-[0.3em] uppercase text-gold/60 mb-1 block">Accounts</span>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-white">
            {isSuperAdmin ? 'User Management' : 'Users'}
          </h1>
          {isSuperAdmin && (
            <p className="text-[11px] text-white/40 mt-1">Manage all users including admins</p>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          <div className="glass rounded-xl p-4 sm:p-5 border border-white/[0.06]">
            <p className="text-[10px] tracking-[0.2em] uppercase text-white/30 mb-2">Total</p>
            <p className="font-serif text-xl sm:text-xl font-bold text-white">{stats.total}</p>
          </div>
          <div className="glass rounded-xl p-4 sm:p-5 border border-red-500/10">
            <p className="text-[10px] tracking-[0.2em] uppercase text-red-400/60 mb-2">Super Admins</p>
            <p className="font-serif text-xl sm:text-xl font-bold text-red-400">{stats.superAdmins}</p>
          </div>
          <div className="glass rounded-xl p-4 sm:p-5 border border-gold/10">
            <p className="text-[10px] tracking-[0.2em] uppercase text-gold/60 mb-2">Admins</p>
            <p className="font-serif text-xl sm:text-xl font-bold text-gold">{stats.admins}</p>
          </div>
          <div className="glass rounded-xl p-4 sm:p-5 border border-blue-500/10">
            <p className="text-[10px] tracking-[0.2em] uppercase text-blue-400/60 mb-2">Customers</p>
            <p className="font-serif text-xl sm:text-xl font-bold text-blue-400">{stats.customers}</p>
          </div>
        </div>

        <div className="relative mb-6">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            placeholder="Search by name or email..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full bg-white/[0.04] border border-white/[0.08] text-white/80 text-sm rounded-xl pl-10 pr-4 py-2.5 focus:outline-none focus:border-gold/40 placeholder:text-white/20"
          />
        </div>

        {filtered.length === 0 ? (
          <div className="glass rounded-2xl p-10 text-center border border-white/[0.06]">
            <p className="text-white/30 text-sm font-light">No users found.</p>
          </div>
        ) : (
          <div className="glass rounded-2xl border border-white/[0.06] overflow-hidden">
            <div className="hidden sm:grid grid-cols-12 gap-4 px-5 py-3 border-b border-white/[0.06] text-[9px] tracking-[0.2em] uppercase text-white/30">
              <div className="col-span-4">Name</div>
              <div className="col-span-3">Email</div>
              <div className="col-span-2">Role</div>
              <div className="col-span-3">Joined</div>
            </div>
            <div className="divide-y divide-white/[0.04]">
              {filtered.map((u) => {
                const isSelf = currentUser?.uid === u.id || currentUser?.uid === u.uid;
                const isSuperAdminUser = u.role === 'super_admin';
                const isAdminUser = u.role === 'admin';

                return (
                  <div key={u.id} className="grid sm:grid-cols-12 gap-2 sm:gap-4 px-4 sm:px-5 py-3.5 items-center hover:bg-white/[0.02] transition-colors">
                    <div className="sm:col-span-4">
                      <div className="flex items-center gap-2">
                        <p className="text-xs sm:text-sm text-white/80 truncate font-medium">{u.name || 'Unknown'}</p>
                        {isSelf && (
                          <span className="shrink-0 px-2 py-0.5 rounded text-[9px] font-medium uppercase bg-white/10 text-white/40 border border-white/10">You</span>
                        )}
                      </div>
                      <p className="text-[9px] text-white/20 sm:hidden truncate">{u.email}</p>
                    </div>
                    <div className="hidden sm:block sm:col-span-3">
                      <p className="text-xs text-white/50 truncate">{u.email}</p>
                    </div>
                    <div className="sm:col-span-2">
                      <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded text-[10px] font-medium uppercase ${roleBadge(u.role)}`}>
                        {u.role === 'super_admin' && (
                          <svg className="w-2.5 h-2.5" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2z" />
                          </svg>
                        )}
                        {u.role || 'customer'}
                      </span>
                    </div>
                    <div className="sm:col-span-3 flex items-center justify-between gap-2">
                      <span className="text-[10px] text-white/30">
                        {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : '—'}
                      </span>
                      {isSuperAdmin && !isSelf && (
                        <div className="flex items-center gap-1 shrink-0">
                          {isAdminUser && (
                            <button
                              onClick={() => updateRole(u.id, 'super_admin')}
                              disabled={processing === u.id}
                              className="px-3 py-2 rounded-md text-[10px] font-medium tracking-wider uppercase border border-red-500/20 text-red-400/60 hover:text-red-400 hover:bg-red-500/10 transition-all disabled:opacity-40"
                              title="Promote to Super Admin"
                            >
                              {processing === u.id ? '...' : '★'}
                            </button>
                          )}
                          {isSuperAdminUser && (
                            <button
                              onClick={() => updateRole(u.id, 'admin')}
                              disabled={processing === u.id}
                              className="px-3 py-2 rounded-md text-[10px] font-medium tracking-wider uppercase border border-gold/20 text-gold/60 hover:text-gold hover:bg-gold/10 transition-all disabled:opacity-40"
                              title="Demote to Admin"
                            >
                              {processing === u.id ? '...' : 'Demote'}
                            </button>
                          )}
                          {isAdminUser && (
                            <button
                              onClick={() => updateRole(u.id, 'customer')}
                              disabled={processing === u.id}
                              className="px-3 py-2 rounded-md text-[10px] font-medium tracking-wider uppercase border border-red-500/20 text-red-400/60 hover:text-red-400 hover:bg-red-500/10 transition-all disabled:opacity-40"
                              title="Remove admin privileges"
                            >
                              {processing === u.id ? '...' : 'Revoke'}
                            </button>
                          )}
                          {!isSuperAdminUser && !isAdminUser && (
                            <button
                              onClick={() => updateRole(u.id, 'admin')}
                              disabled={processing === u.id}
                              className="shrink-0 px-3 py-2 rounded-md text-[10px] font-medium tracking-wider uppercase border border-gold/20 text-gold/60 hover:text-gold hover:bg-gold/10 transition-all disabled:opacity-40"
                            >
                              {processing === u.id ? '...' : 'Promote'}
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
}
