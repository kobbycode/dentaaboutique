'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { useAuth } from '@/context/AuthContext';
import KenteSwatch from '@/components/KenteSwatch';
import { formatCurrency } from '@/lib/currency';
import { ORDER_STATUS_COLORS as statusColors } from '@/lib/status';
import { DEFAULT_PALETTE } from '@/lib/theme';
import SkeletonAccount from '@/components/SkeletonAccount';
import { doc, updateDoc, collection, addDoc, deleteDoc, query, orderBy, onSnapshot } from 'firebase/firestore';
import { getFirebaseDb, getFirebaseAuth } from '@/lib/firebaseClient';
import { updatePassword, reauthenticateWithCredential, EmailAuthProvider } from 'firebase/auth';

export default function AccountPage() {
  const { user, orders, logout, hydrated } = useAuth();
  const router = useRouter();
  const [tab, setTab] = useState('orders');
  const [profileName, setProfileName] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [saving, setSaving] = useState(false);
  const [profileSaved, setProfileSaved] = useState(false);
  const [passwordError, setPasswordError] = useState('');
  const [passwordSaved, setPasswordSaved] = useState(false);
  const [addresses, setAddresses] = useState([]);
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [editingAddress, setEditingAddress] = useState(null);
  const [addressForm, setAddressForm] = useState({ label: '', name: '', phone: '', street: '', city: '', region: '', country: 'Ghana' });
  const [cancellingOrder, setCancellingOrder] = useState(null);

  useEffect(() => {
    if (user?.name) setProfileName(user.name);
  }, [user]);

  useEffect(() => {
    if (hydrated && !user) router.push('/login');
  }, [user, hydrated, router]);

  useEffect(() => {
    if (!user) return;
    const db = getFirebaseDb();
    const q = query(collection(db, 'users', user.uid, 'addresses'), orderBy('createdAt', 'desc'));
    const unsub = onSnapshot(q, (snap) => {
      setAddresses(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });
    return unsub;
  }, [user]);

  const handleSaveAddress = async () => {
    if (!addressForm.label.trim() || !addressForm.name.trim() || !addressForm.phone.trim() || !addressForm.street.trim()) return;
    const db = getFirebaseDb();
    try {
      if (editingAddress) {
        await updateDoc(doc(db, 'users', user.uid, 'addresses', editingAddress.id), addressForm);
      } else {
        await addDoc(collection(db, 'users', user.uid, 'addresses'), { ...addressForm, createdAt: Date.now() });
      }
      setShowAddressForm(false);
      setEditingAddress(null);
      setAddressForm({ label: '', name: '', phone: '', street: '', city: '', region: '', country: 'Ghana' });
    } catch (e) {
      console.error('Address save error:', e);
    }
  };

  const handleDeleteAddress = async (addrId) => {
    if (!confirm('Delete this address?')) return;
    const db = getFirebaseDb();
    try {
      await deleteDoc(doc(db, 'users', user.uid, 'addresses', addrId));
    } catch (e) {
      console.error('Address delete error:', e);
    }
  };

  const handleCancelOrder = async () => {
    if (!cancellingOrder) return;
    const db = getFirebaseDb();
    try {
      await updateDoc(doc(db, 'orders', cancellingOrder), { status: 'cancelled' });
      setCancellingOrder(null);
    } catch (e) {
      console.error('Cancel order error:', e);
    }
  };

  const handleUpdateProfile = async () => {
    if (!profileName.trim()) return;
    setSaving(true);
    setProfileSaved(false);
    try {
      const db = getFirebaseDb();
      await updateDoc(doc(db, 'users', user.uid), { name: profileName.trim() });
      setProfileSaved(true);
    } catch (e) {
      console.error('Profile update error:', e);
      setProfileSaved(false);
    }
    setSaving(false);
  };

  const handleChangePassword = async () => {
    setPasswordError('');
    setPasswordSaved(false);
    if (!currentPassword || !newPassword) {
      setPasswordError('Please fill in both fields.');
      return;
    }
    if (newPassword.length < 6) {
      setPasswordError('New password must be at least 6 characters.');
      return;
    }
    setSaving(true);
    try {
      const auth = getFirebaseAuth();
      const credential = EmailAuthProvider.credential(user.email, currentPassword);
      await reauthenticateWithCredential(auth.currentUser, credential);
      await updatePassword(auth.currentUser, newPassword);
      setPasswordSaved(true);
      setCurrentPassword('');
      setNewPassword('');
    } catch (e) {
      setPasswordError(e?.message || 'Failed to change password.');
    }
    setSaving(false);
  };

  if (!hydrated || !user) return <SkeletonAccount />;

  return (
    <motion.main initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <Navbar />
      <section className="pt-28 sm:pt-36 pb-20 px-4 sm:px-6 lg:px-12 min-h-screen">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-start justify-between mb-8">
            <div>
              <h1 className="font-serif text-3xl sm:text-4xl font-bold text-white mb-2">
                Hello, <span className="text-gold-metallic">{user.name}</span>
              </h1>
              <p className="text-white/30 text-sm font-light">{user.email}</p>
            </div>
            <div className="flex gap-3">
              {(user.role === 'admin' || user.role === 'super_admin') && (
                <Link href="/admin" className="px-5 py-2.5 rounded-xl text-xs tracking-[0.2em] border border-gold/30 text-gold hover:bg-gold/10 transition-all">
                  Admin
                </Link>
              )}
              <button
                onClick={() => { logout(); router.push('/'); }}
                className="px-5 py-2.5 rounded-xl text-xs tracking-[0.2em] border border-white/[0.1] text-white/40 hover:text-red-400 hover:border-red-400/30 transition-all"
              >
                Sign Out
              </button>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex gap-1 mb-10 border-b border-white/[0.06]">
            <button
              onClick={() => setTab('orders')}
              className={`px-5 py-3 text-xs tracking-[0.15em] transition-all border-b-2 ${
                tab === 'orders'
                  ? 'text-gold border-gold'
                  : 'text-white/30 border-transparent hover:text-white/50'
              }`}
            >
              Order History
            </button>
            <button
              onClick={() => setTab('addresses')}
              className={`px-5 py-3 text-xs tracking-[0.15em] transition-all border-b-2 ${
                tab === 'addresses'
                  ? 'text-gold border-gold'
                  : 'text-white/30 border-transparent hover:text-white/50'
              }`}
            >
              Saved Addresses
            </button>
            <button
              onClick={() => setTab('settings')}
              className={`px-5 py-3 text-xs tracking-[0.15em] transition-all border-b-2 ${
                tab === 'settings'
                  ? 'text-gold border-gold'
                  : 'text-white/30 border-transparent hover:text-white/50'
              }`}
            >
              Profile Settings
            </button>
          </div>

          {tab === 'orders' && (
            <div className="mb-12">
              <h2 className="font-serif text-xl font-bold text-white mb-6">
                Order <span className="text-gold-metallic">History</span>
              </h2>
              {orders.length === 0 ? (
                <div className="glass rounded-2xl p-10 text-center border border-white/[0.06]">
                  <p className="text-white/30 text-sm font-light mb-4">No orders yet</p>
                  <Link href="/products" className="btn-gold inline-block px-6 py-3 rounded-xl text-xs tracking-[0.2em]">
                    Start Shopping
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">
                  {orders.map((order) => (
                    <div key={order.id} className="glass rounded-2xl p-6 border border-white/[0.06]">
                      <div className="flex items-center justify-between mb-4">
                        <div>
                          <span className="text-[10px] tracking-[0.2em] uppercase text-white/30">
                            Order #{order.id}
                          </span>
                          <span className="mx-3 text-white/10">|</span>
                          <span className="text-[10px] text-white/30">
                            {new Date(order.createdAt).toLocaleDateString('en-US', {
                              year: 'numeric', month: 'long', day: 'numeric',
                            })}
                          </span>
                        </div>
                        <span
                          className={`px-3 py-1 rounded-full text-[9px] font-medium tracking-wider uppercase ${
                            statusColors[order.status] || 'bg-gold/10 text-gold border border-gold/20'
                          }`}
                        >
                          {order.status === 'quality_check' ? 'Quality Check' : order.status || 'Processing'}
                        </span>
                      </div>
                      <div className="space-y-2">
                        {order.items.map((item, i) => (
                          <div key={i} className="flex items-center gap-3">
                            <div className="w-10 h-12 rounded-lg overflow-hidden flex-shrink-0 neumorph-sm relative">
                              {item.image ? (
                                <Image src={item.image} alt={item.name} fill className="object-cover" sizes="40px" />
                              ) : (
                                <KenteSwatch palette={item.palette || DEFAULT_PALETTE} />
                              )}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm text-white/80 truncate">{item.name}</p>
                              <p className="text-[10px] text-white/30">{item.size} &times; {item.qty}</p>
                            </div>
                            <span className="font-serif text-sm font-bold text-gold-metallic">
                              {formatCurrency(item.price * item.qty)}
                            </span>
                          </div>
                        ))}
                      </div>
                      <div className="border-t border-white/[0.06] mt-4 pt-3 flex justify-between items-center">
                        <div className="flex items-center gap-3">
                          <span className="text-xs text-white/30">Total</span>
                          <span className="font-serif text-base font-bold text-gold-metallic">
                            {formatCurrency(order.total)}
                          </span>
                        </div>
                        {(order.status === 'processing' || !order.status) && (
                          <button
                            onClick={() => setCancellingOrder(order.id)}
                            className="text-[10px] tracking-[0.15em] uppercase text-red-400/60 hover:text-red-400 px-3 py-1.5 rounded-lg border border-red-400/20 hover:border-red-400/40 transition-all"
                          >
                            Cancel
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === 'addresses' && (
            <div className="mb-12">
              <div className="flex items-center justify-between mb-6">
                <h2 className="font-serif text-xl font-bold text-white">
                  Saved <span className="text-gold-metallic">Addresses</span>
                </h2>
                <button
                  onClick={() => { setShowAddressForm(true); setEditingAddress(null); setAddressForm({ label: '', name: '', phone: '', street: '', city: '', region: '', country: 'Ghana' }); }}
                  className="px-4 py-2 rounded-xl text-[10px] tracking-[0.2em] border border-gold/30 text-gold hover:bg-gold/10 transition-all"
                >
                  + Add Address
                </button>
              </div>
              {showAddressForm && (
                <div className="glass rounded-2xl p-6 border border-white/[0.06] mb-6 space-y-4">
                  <input placeholder="Label (e.g. Home, Office)" value={addressForm.label} onChange={e => setAddressForm({ ...addressForm, label: e.target.value })}
                    className="w-full bg-white/5 border border-white/[0.08] rounded-xl px-4 py-3 text-sm text-white placeholder-white/20 outline-none focus:border-gold/40 transition-all" />
                  <div className="grid grid-cols-2 gap-4">
                    <input placeholder="Full Name" value={addressForm.name} onChange={e => setAddressForm({ ...addressForm, name: e.target.value })}
                      className="w-full bg-white/5 border border-white/[0.08] rounded-xl px-4 py-3 text-sm text-white placeholder-white/20 outline-none focus:border-gold/40 transition-all" />
                    <input placeholder="Phone" value={addressForm.phone} onChange={e => setAddressForm({ ...addressForm, phone: e.target.value })}
                      className="w-full bg-white/5 border border-white/[0.08] rounded-xl px-4 py-3 text-sm text-white placeholder-white/20 outline-none focus:border-gold/40 transition-all" />
                  </div>
                  <input placeholder="Street Address" value={addressForm.street} onChange={e => setAddressForm({ ...addressForm, street: e.target.value })}
                    className="w-full bg-white/5 border border-white/[0.08] rounded-xl px-4 py-3 text-sm text-white placeholder-white/20 outline-none focus:border-gold/40 transition-all" />
                  <div className="grid grid-cols-3 gap-4">
                    <input placeholder="City" value={addressForm.city} onChange={e => setAddressForm({ ...addressForm, city: e.target.value })}
                      className="w-full bg-white/5 border border-white/[0.08] rounded-xl px-4 py-3 text-sm text-white placeholder-white/20 outline-none focus:border-gold/40 transition-all" />
                    <input placeholder="Region/State" value={addressForm.region} onChange={e => setAddressForm({ ...addressForm, region: e.target.value })}
                      className="w-full bg-white/5 border border-white/[0.08] rounded-xl px-4 py-3 text-sm text-white placeholder-white/20 outline-none focus:border-gold/40 transition-all" />
                    <input placeholder="Country" value={addressForm.country} onChange={e => setAddressForm({ ...addressForm, country: e.target.value })}
                      className="w-full bg-white/5 border border-white/[0.08] rounded-xl px-4 py-3 text-sm text-white placeholder-white/20 outline-none focus:border-gold/40 transition-all" />
                  </div>
                  <div className="flex gap-3 justify-end">
                    <button onClick={() => { setShowAddressForm(false); setEditingAddress(null); }}
                      className="px-5 py-2.5 rounded-xl text-xs border border-white/[0.1] text-white/40 hover:text-white/70 transition-all">Cancel</button>
                    <button onClick={handleSaveAddress}
                      className="px-5 py-2.5 rounded-xl text-xs tracking-[0.2em] border border-gold/30 text-gold hover:bg-gold/10 transition-all">
                      {editingAddress ? 'Update' : 'Save'} Address
                    </button>
                  </div>
                </div>
              )}
              {addresses.length === 0 && !showAddressForm ? (
                <div className="glass rounded-2xl p-10 text-center border border-white/[0.06]">
                  <p className="text-white/30 text-sm font-light mb-4">No saved addresses</p>
                  <p className="text-white/20 text-xs font-light">Add an address to speed up checkout.</p>
                </div>
              ) : (
                <div className="grid gap-4 sm:grid-cols-2">
                  {addresses.map((addr) => (
                    <div key={addr.id} className="glass rounded-2xl p-5 border border-white/[0.06] relative group">
                      <span className="text-[10px] tracking-[0.2em] uppercase text-gold/60 mb-2 block">{addr.label}</span>
                      <p className="text-sm text-white/80 font-medium">{addr.name}</p>
                      <p className="text-xs text-white/40">{addr.phone}</p>
                      <p className="text-xs text-white/40 mt-1">{addr.street}{addr.city ? `, ${addr.city}` : ''}{addr.region ? `, ${addr.region}` : ''}</p>
                      <p className="text-xs text-white/40">{addr.country}</p>
                      <div className="absolute top-3 right-3 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onClick={() => { setEditingAddress(addr); setAddressForm(addr); setShowAddressForm(true); }}
                          className="text-[10px] text-white/30 hover:text-gold transition-colors">Edit</button>
                        <button onClick={() => handleDeleteAddress(addr.id)}
                          className="text-[10px] text-white/30 hover:text-red-400 transition-colors">Delete</button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === 'settings' && (
            <div className="max-w-lg">
              <h2 className="font-serif text-xl font-bold text-white mb-6">
                Profile <span className="text-gold-metallic">Settings</span>
              </h2>
              <div className="glass rounded-2xl p-6 border border-white/[0.06] space-y-6">
                {/* Name */}
                <div>
                  <label className="block text-[10px] tracking-[0.2em] uppercase text-white/30 mb-2">Name</label>
                  <input
                    type="text"
                    value={profileName}
                    onChange={(e) => setProfileName(e.target.value)}
                    className="w-full bg-white/5 border border-white/[0.08] rounded-xl px-4 py-3 text-sm text-white placeholder-white/20 outline-none focus:border-gold/40 transition-all"
                  />
                </div>

                {/* Email */}
                <div>
                  <label className="block text-[10px] tracking-[0.2em] uppercase text-white/30 mb-2">Email</label>
                  <input
                    type="text"
                    value={user.email}
                    readOnly
                    className="w-full bg-white/[0.02] border border-white/[0.04] rounded-xl px-4 py-3 text-sm text-white/40 outline-none cursor-not-allowed"
                  />
                </div>

                {/* Role badge */}
                <div>
                  <label className="block text-[10px] tracking-[0.2em] uppercase text-white/30 mb-2">Role</label>
                  <span className="inline-block px-4 py-2 rounded-xl text-xs font-medium tracking-wider uppercase bg-gold/10 text-gold border border-gold/20">
                    {user.role || 'customer'}
                  </span>
                </div>

                {/* Save profile */}
                <button
                  onClick={handleUpdateProfile}
                  disabled={saving}
                  className="w-full btn-gold px-6 py-3 rounded-xl text-xs tracking-[0.2em] disabled:opacity-40"
                >
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
                {profileSaved && (
                  <p className="text-green-400 text-xs text-center">Profile updated successfully.</p>
                )}

                {/* Divider */}
                <div className="border-t border-white/[0.06]" />

                {/* Change Password */}
                <div>
                  <label className="block text-[10px] tracking-[0.2em] uppercase text-white/30 mb-2">Current Password</label>
                  <input
                    type="password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Enter current password"
                    className="w-full bg-white/5 border border-white/[0.08] rounded-xl px-4 py-3 text-sm text-white placeholder-white/20 outline-none focus:border-gold/40 transition-all"
                  />
                </div>
                <div>
                  <label className="block text-[10px] tracking-[0.2em] uppercase text-white/30 mb-2">New Password</label>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Enter new password"
                    className="w-full bg-white/5 border border-white/[0.08] rounded-xl px-4 py-3 text-sm text-white placeholder-white/20 outline-none focus:border-gold/40 transition-all"
                  />
                </div>
                <button
                  onClick={handleChangePassword}
                  disabled={saving}
                  className="w-full px-6 py-3 rounded-xl text-xs tracking-[0.2em] border border-white/[0.1] text-white/70 hover:border-gold/30 hover:text-gold transition-all disabled:opacity-40"
                >
                  {saving ? 'Changing...' : 'Change Password'}
                </button>
                {passwordSaved && (
                  <p className="text-green-400 text-xs text-center">Password changed successfully.</p>
                )}
                {passwordError && (
                  <p className="text-red-400 text-xs text-center">{passwordError}</p>
                )}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Cancel Order Modal */}
      {cancellingOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="glass rounded-2xl p-8 border border-white/[0.06] max-w-sm w-full text-center"
          >
            <h3 className="font-serif text-lg font-bold text-white mb-2">Cancel Order</h3>
            <p className="text-white/50 text-sm font-light mb-6">Are you sure you want to cancel order #{cancellingOrder}? This action cannot be undone.</p>
            <div className="flex gap-3 justify-center">
              <button onClick={() => setCancellingOrder(null)}
                className="px-5 py-2.5 rounded-xl text-xs border border-white/[0.1] text-white/40 hover:text-white/70 transition-all">
                Keep Order
              </button>
              <button onClick={handleCancelOrder}
                className="px-5 py-2.5 rounded-xl text-xs bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20 transition-all">
                Yes, Cancel
              </button>
            </div>
          </motion.div>
        </div>
      )}

      <Footer />
    </motion.main>
  );
}
