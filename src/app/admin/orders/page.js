'use client';

import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { collection, getDocs, query, orderBy, doc, updateDoc } from 'firebase/firestore';
import { getFirebaseDb } from '@/lib/firebaseClient';
import { formatCurrency } from '@/lib/currency';
import { ORDER_STATUS_OPTIONS as statusOptions, ORDER_STATUS_COLORS as statusColors } from '@/lib/status';

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [expanded, setExpanded] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const db = getFirebaseDb();
        const q = query(collection(db, 'orders'), orderBy('createdAt', 'desc'));
        const snapshot = await getDocs(q);
        if (!cancelled) {
          setOrders(snapshot.docs.map(d => ({ id: d.id, ...d.data() })).filter(o => !o._deleted));
        }
      } catch (e) {
        console.error('Error loading orders:', e);
      }
      if (!cancelled) setLoading(false);
    }
    load();
    return () => { cancelled = true; };
  }, []);

  const filtered = useMemo(() => {
    let result = [...orders].filter(o => !o._deleted);
    if (statusFilter !== 'all') result = result.filter(o => o.status === statusFilter);
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(o =>
        (o.email || '').toLowerCase().includes(q) ||
        (o.id || '').toLowerCase().includes(q)
      );
    }
    return result;
  }, [orders, statusFilter, search]);

  const updateStatus = async (orderId, newStatus) => {
    setUpdatingId(orderId);
    try {
      const db = getFirebaseDb();
      await updateDoc(doc(db, 'orders', orderId), { status: newStatus });
      setOrders(prev => prev.map(o => (o.id === orderId ? { ...o, status: newStatus } : o)));
    } catch (e) {
      console.error('Error updating order status:', e);
    }
    setUpdatingId(null);
  };

  const deleteOrder = async (orderId) => {
    setDeletingId(orderId);
    try {
      const db = getFirebaseDb();
      await updateDoc(doc(db, 'orders', orderId), { _deleted: true, _deletedAt: new Date().toISOString() });
      setOrders(prev => prev.map(o => (o.id === orderId ? { ...o, _deleted: true, _deletedAt: new Date().toISOString() } : o)));
    } catch (e) {
      console.error('Error deleting order:', e);
    }
    setDeletingId(null);
    setConfirmDelete(null);
  };

  const stats = useMemo(() => {
    const active = orders.filter(o => !o._deleted);
    return {
      total: active.length,
      processing: active.filter(o => o.status === 'processing').length,
      weaving: active.filter(o => o.status === 'weaving').length,
      quality_check: active.filter(o => o.status === 'quality_check').length,
      shipped: active.filter(o => o.status === 'shipped').length,
      delivered: active.filter(o => o.status === 'delivered').length,
      revenue: active.reduce((sum, o) => sum + (o.total || 0), 0),
    };
  }, [orders]);

  if (loading) {
    return (
      <div className="p-6 lg:p-10">
        <div className="flex items-center justify-center h-64">
          <div className="flex flex-col items-center gap-3">
            <div className="w-8 h-8 border-2 border-gold border-t-transparent rounded-full animate-spin" />
            <p className="text-xs text-white/30">Loading orders...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="p-4 sm:p-6 lg:p-10">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <span className="text-[10px] tracking-[0.3em] uppercase text-gold/60 mb-1 block">Fulfillment</span>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-white">Orders</h1>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-6 gap-3 mb-6">
          <div className="glass rounded-xl p-4 sm:p-5 border border-white/[0.06]">
            <p className="text-[10px] tracking-[0.2em] uppercase text-white/30 mb-2">Total</p>
            <p className="font-serif text-xl sm:text-xl font-bold text-white">{stats.total}</p>
          </div>
          <div className="glass rounded-xl p-4 sm:p-5 border border-gold/10">
            <p className="text-[10px] tracking-[0.2em] uppercase text-gold/60 mb-2">Processing</p>
            <p className="font-serif text-xl sm:text-xl font-bold text-gold">{stats.processing}</p>
          </div>
          <div className="glass rounded-xl p-4 sm:p-5 border border-purple-500/10">
            <p className="text-[10px] tracking-[0.2em] uppercase text-purple-400/60 mb-2">Weaving</p>
            <p className="font-serif text-xl sm:text-xl font-bold text-purple-400">{stats.weaving}</p>
          </div>
          <div className="glass rounded-xl p-4 sm:p-5 border border-orange-500/10">
            <p className="text-[10px] tracking-[0.2em] uppercase text-orange-400/60 mb-2">QC</p>
            <p className="font-serif text-xl sm:text-xl font-bold text-orange-400">{stats.quality_check}</p>
          </div>
          <div className="glass rounded-xl p-4 sm:p-5 border border-blue-500/10">
            <p className="text-[10px] tracking-[0.2em] uppercase text-blue-400/60 mb-2">Shipped</p>
            <p className="font-serif text-xl sm:text-xl font-bold text-blue-400">{stats.shipped}</p>
          </div>
          <div className="glass rounded-xl p-4 sm:p-5 border border-green-500/10">
            <p className="text-[10px] tracking-[0.2em] uppercase text-green-400/60 mb-2">Delivered</p>
            <p className="font-serif text-xl sm:text-xl font-bold text-green-400">{stats.delivered}</p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="relative flex-1">
            <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              placeholder="Search by email or order ID..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full bg-white/[0.04] border border-white/[0.08] text-white/80 text-sm rounded-xl pl-10 pr-4 py-2.5 focus:outline-none focus:border-gold/40 placeholder:text-white/20"
            />
          </div>
          <div className="flex gap-2 overflow-x-auto scrollbar-none">
            {['all', ...statusOptions].map(s => (
              <button
                key={s}
                onClick={() => setStatusFilter(s)}
                className={`shrink-0 px-3 py-2.5 rounded-lg text-[10px] font-medium tracking-wider uppercase transition-all ${
                  statusFilter === s
                    ? 'bg-gold/10 text-gold border border-gold/20'
                    : 'bg-white/[0.04] text-white/40 hover:text-white/70 border border-white/[0.06]'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="glass rounded-2xl p-10 text-center border border-white/[0.06]">
            <p className="text-white/30 text-sm font-light">No orders found.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((order) => (
              <div key={order.id} className="glass rounded-2xl border border-white/[0.06] overflow-hidden">
                <div className="flex items-center pr-4 sm:pr-5">
                  {confirmDelete === order.id ? (
                    <div className="flex items-center gap-2 mr-3">
                      <span className="text-[10px] text-red-400 whitespace-nowrap">Delete?</span>
                      <button
                        onClick={(e) => { e.stopPropagation(); deleteOrder(order.id); }}
                        disabled={deletingId === order.id}
                        className="text-[10px] px-2 py-1 rounded bg-red-500/20 text-red-400 hover:bg-red-500/30 transition-colors disabled:opacity-50"
                      >
                        {deletingId === order.id ? '...' : 'Yes'}
                      </button>
                      <button
                        onClick={(e) => { e.stopPropagation(); setConfirmDelete(null); }}
                        className="text-[10px] px-2 py-1 rounded bg-white/[0.06] text-white/40 hover:text-white/70 transition-colors"
                      >
                        No
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={(e) => { e.stopPropagation(); setConfirmDelete(order.id); }}
                      className="mr-3 p-1.5 rounded-lg hover:bg-red-500/10 text-white/20 hover:text-red-400 transition-all"
                      title="Delete order"
                    >
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
                      </svg>
                    </button>
                  )}
                </div>
                <button
                  onClick={() => setExpanded(expanded === order.id ? null : order.id)}
                  className="flex-1 flex items-center gap-3 sm:gap-6 min-w-0 p-4 sm:p-5 hover:bg-white/[0.02] transition-colors text-left"
                >
                  <div>
                    <p className="text-[10px] tracking-[0.2em] text-white/30">
                      #{order.id?.slice(-6) || 'N/A'}
                    </p>
                    <p className="text-xs text-white/70 truncate max-w-[160px] sm:max-w-[200px]">
                      {order.firstName ? `${order.firstName} ${order.lastName}` : (order.email || 'No email')}
                    </p>
                    <p className="text-[10px] text-white/30 mt-0.5 truncate max-w-[160px] sm:max-w-[200px]">
                      {order.email || ''}
                    </p>
                  </div>
                  <span className="text-[10px] text-white/20 shrink-0">
                    {order.createdAt ? new Date(order.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : ''}
                  </span>
                  <span className="font-serif text-sm font-bold text-gold-metallic ml-auto shrink-0">
                    {formatCurrency(order.total || 0)}
                  </span>
                  <svg
                    className={`w-4 h-4 text-white/20 transition-transform duration-200 flex-shrink-0 ${expanded === order.id ? 'rotate-180' : ''}`}
                    fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                  </svg>
                </button>

                {/* Inline status selector — always visible */}
                <div className="flex items-center gap-2 px-4 pb-3 sm:px-5 sm:pb-0 sm:py-0" onClick={e => e.stopPropagation()}>
                  <select
                    value={order.status || 'processing'}
                    onChange={(e) => updateStatus(order.id, e.target.value)}
                    disabled={updatingId === order.id}
                    className={`text-[10px] font-medium uppercase tracking-wider rounded-lg px-3 py-2.5 border appearance-none cursor-pointer focus:outline-none focus:ring-1 focus:ring-gold/40 transition-all ${
                      statusColors[order.status] || statusColors.processing
                    } ${updatingId === order.id ? 'opacity-50 cursor-not-allowed' : ''}`}
                  >
                    {statusOptions.map(s => (
                      <option key={s} className="bg-onyx text-white" value={s}>{s.replace('_', ' ')}</option>
                    ))}
                  </select>
                  {updatingId === order.id && (
                    <div className="w-3 h-3 border border-gold border-t-transparent rounded-full animate-spin" />
                  )}
                </div>

                {expanded === order.id && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="border-t border-white/[0.06] px-4 sm:px-5 py-4"
                  >
                    <div className="grid sm:grid-cols-2 gap-4 mb-4">
                      <div>
                        <p className="text-[9px] tracking-[0.2em] uppercase text-white/30 mb-1">Customer</p>
                        <p className="text-sm text-white/70">{order.email || 'N/A'}</p>
                        {order.name && <p className="text-xs text-white/40">{order.name}</p>}
                      </div>
                      <div>
                        <p className="text-[9px] tracking-[0.2em] uppercase text-white/30 mb-1">Order Date</p>
                        <p className="text-sm text-white/70">
                          {order.createdAt ? new Date(order.createdAt).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }) : 'N/A'}
                        </p>
                      </div>
                      {order.address && (
                        <div className="sm:col-span-2">
                          <p className="text-[9px] tracking-[0.2em] uppercase text-white/30 mb-1">Shipping Address</p>
                          <p className="text-sm text-white/70">
                            {order.address.line1}, {order.address.line2 ? `${order.address.line2}, ` : ''}{order.address.city}, {order.address.state} {order.address.zip}, {order.address.country}
                          </p>
                        </div>
                      )}
                      {order.firstName && order.lastName && (
                        <div>
                          <p className="text-[9px] tracking-[0.2em] uppercase text-white/30 mb-1">Customer Name</p>
                          <p className="text-sm text-white/70">{order.firstName} {order.lastName}</p>
                        </div>
                      )}
                      <div>
                        <p className="text-[9px] tracking-[0.2em] uppercase text-white/30 mb-1">Payment Method</p>
                        <p className="text-sm text-white/70">
                          {order.paymentMethod === 'pay_on_delivery' || !order.paystackReference
                            ? 'Pay on Delivery'
                            : 'Paystack'}
                        </p>
                      </div>
                      {order.paystackReference && (
                        <div>
                          <p className="text-[9px] tracking-[0.2em] uppercase text-white/30 mb-1">Paystack Reference</p>
                          <p className="text-sm text-white/70 font-mono">{order.paystackReference}</p>
                        </div>
                      )}
                      {order.couponCode && (
                        <div>
                          <p className="text-[9px] tracking-[0.2em] uppercase text-white/30 mb-1">Coupon Code</p>
                          <p className="text-sm text-white/70 font-mono">{order.couponCode}</p>
                        </div>
                      )}
                      {order.couponDiscount != null && (
                        <div>
                          <p className="text-[9px] tracking-[0.2em] uppercase text-white/30 mb-1">Coupon Discount</p>
                          <p className="text-sm text-white/70">{formatCurrency(order.couponDiscount)}</p>
                        </div>
                      )}
                    </div>

                    <div className="mb-4">
                      <p className="text-[9px] tracking-[0.2em] uppercase text-white/30 mb-2">Items</p>
                      <div className="space-y-2">
                        {(order.items || []).map((item, i) => (
                          <div key={i} className="flex items-center justify-between text-sm bg-white/[0.03] rounded-xl px-3 py-2">
                            <div className="flex items-center gap-3">
                              <span className="text-white/80">{item.name}</span>
                              <span className="text-[10px] text-white/30">({item.size})</span>
                            </div>
                            <div className="flex items-center gap-3">
                              <span className="text-white/40">&times;{item.qty}</span>
                              <span className="font-serif text-sm font-bold text-gold-metallic">
                                {formatCurrency(item.price * item.qty)}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-white/[0.06]">
                      <div className="flex items-center gap-2">
                        <span className="text-[9px] tracking-[0.2em] uppercase text-white/30">Status</span>
                        <select
                          value={order.status || 'processing'}
                          onChange={(e) => updateStatus(order.id, e.target.value)}
                          className="bg-white/[0.04] border border-white/[0.08] text-white/60 text-[10px] rounded-lg px-3 py-2.5 focus:outline-none focus:border-gold/40 appearance-none cursor-pointer uppercase tracking-wider"
                        >
                          {statusOptions.map(s => (
                            <option key={s} className="bg-onyx" value={s}>{s}</option>
                          ))}
                        </select>
                      </div>
                      <span className="font-serif text-base font-bold text-gold-metallic">
                        {formatCurrency(order.total || 0)}
                      </span>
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
