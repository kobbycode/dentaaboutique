'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { collection, getDocs, query, orderBy, limit } from 'firebase/firestore';
import { getFirebaseDb } from '@/lib/firebaseClient';
import { products } from '@/data/products';
import { useNotifications } from '@/context/NotificationContext';
import { ORDER_STATUS_COLORS as statusColors, ORDER_STATUS_LABELS as STATUS_LABELS, ORDER_STATUS_HEX as colorMap } from '@/lib/status';
import { formatGHS } from '@/lib/currency';

function getTs(o) { return o.createdAt ? new Date(o.createdAt).getTime() : 0; }

function inRange(o, start, end) {
  const ts = getTs(o);
  return ts >= start && ts < end;
}

function monthBounds(date) {
  const y = date.getFullYear();
  const m = date.getMonth();
  return { start: new Date(y, m, 1).getTime(), end: new Date(y, m + 1, 1).getTime() };
}

function lastMonthBounds() {
  const d = new Date();
  d.setMonth(d.getMonth() - 1);
  return monthBounds(d);
}

function weekBounds(date) {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  const monday = new Date(d.setDate(diff));
  monday.setHours(0, 0, 0, 0);
  return { start: monday.getTime(), end: monday.getTime() + 7 * 86400000 };
}

function prevWeekBounds() {
  const now = new Date();
  const w = weekBounds(now);
  return { start: w.start - 7 * 86400000, end: w.start };
}

function trendPct(current, previous) {
  if (previous === 0) return current > 0 ? 100 : 0;
  return Math.round(((current - previous) / previous) * 100);
}

function KpiCard({ label, value, icon, accent, trend, trendLabel }) {
  return (
    <div className="relative overflow-hidden rounded-xl border border-white/[0.06] bg-white/[0.03] px-4 py-3.5 group hover:border-white/[0.12] transition-all duration-200">
      <div className="flex items-center justify-between mb-1.5">
        <span className="text-[9px] tracking-[0.2em] uppercase text-white/35 font-medium">{label}</span>
        <span className={`w-6 h-6 rounded-lg flex items-center justify-center ${accent} shrink-0`}>
          <span className="w-4 h-4 flex items-center justify-center">{icon}</span>
        </span>
      </div>
      <div className="flex items-end gap-2">
        <span className="font-serif text-2xl font-bold text-white tracking-tight">{value}</span>
        {trend !== undefined && (
          <span className={`text-[10px] font-medium mb-0.5 ${trend >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
            {trend >= 0 ? '+' : ''}{trend}%
          </span>
        )}
      </div>
      {trendLabel && (
        <p className="text-[8px] text-white/20 mt-0.5">{trendLabel}</p>
      )}
    </div>
  );
}

function RevenueChart({ orders }) {
  const bars = useMemo(() => {
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      const dayOrders = orders.filter(o => {
        const od = o.createdAt ? new Date(o.createdAt).toISOString().slice(0, 10) : '';
        return od === key;
      });
      const revenue = dayOrders.reduce((s, o) => s + (o.total || 0), 0);
      days.push({ label: d.toLocaleDateString('en', { weekday: 'short' }), revenue, count: dayOrders.length });
    }
    return days;
  }, [orders]);

  const thisWeek = bars.reduce((s, b) => s + b.revenue, 0);
  const lastWeekOrders = orders.filter(o => inRange(o, prevWeekBounds().start, prevWeekBounds().end));
  const lastWeekRevenue = lastWeekOrders.reduce((s, o) => s + (o.total || 0), 0);
  const trend = trendPct(thisWeek, lastWeekRevenue);
  const maxRev = Math.max(...bars.map(b => b.revenue), 1);

  return (
    <div className="rounded-xl border border-white/[0.06] bg-white/[0.03] p-5">
      <div className="flex items-center justify-between mb-5">
        <div>
          <p className="text-[9px] tracking-[0.2em] uppercase text-white/35 font-medium">Revenue</p>
          <div className="flex items-baseline gap-2 mt-0.5">
            <span className="font-serif text-xl font-bold text-white">{formatGHS(thisWeek)}</span>
            {lastWeekRevenue > 0 && (
              <span className={`text-[10px] font-medium ${trend >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                {trend >= 0 ? '+' : ''}{trend}% vs last week
              </span>
            )}
          </div>
        </div>
        <span className="text-[8px] text-white/20">Last 7 days</span>
      </div>
      <div className="flex items-end gap-1.5 h-28">
        {bars.map((bar) => (
          <div key={bar.label} className="flex-1 flex flex-col items-center gap-1 h-full justify-end">
            <div
              className="w-full rounded-sm bg-gradient-to-t from-gold/60 to-gold/90 transition-all duration-500 relative group cursor-pointer"
              style={{ height: `${Math.max((bar.revenue / maxRev) * 100, 3)}%` }}
            >
              <div className="absolute -top-7 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-onyx border border-white/[0.1] rounded-lg px-2 py-1 text-[8px] text-white/80 whitespace-nowrap z-10 pointer-events-none shadow-lg">
                {formatGHS(bar.revenue)} · {bar.count} order{bar.count !== 1 ? 's' : ''}
              </div>
            </div>
            <span className="text-[7px] text-white/20 mt-auto">{bar.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function StatusBreakdown({ orders }) {
  const counts = useMemo(() => {
    const map = {};
    orders.forEach(o => {
      const s = o.status || 'processing';
      map[s] = (map[s] || 0) + 1;
    });
    return map;
  }, [orders]);

  const total = Object.values(counts).reduce((s, v) => s + v, 0) || 1;
  const topStatuses = Object.entries(STATUS_LABELS)
    .map(([key, label]) => ({ key, label, count: counts[key] || 0, pct: ((counts[key] || 0) / total) * 100 }))
    .filter(s => s.count > 0)
    .sort((a, b) => b.count - a.count);

  return (
    <div className="rounded-xl border border-white/[0.06] bg-white/[0.03] p-5">
      <div className="flex items-center justify-between mb-4">
        <p className="text-[9px] tracking-[0.2em] uppercase text-white/35 font-medium">Order Status</p>
        <span className="text-[11px] font-medium text-white/50">{total} total</span>
      </div>
      <div className="h-1.5 rounded-full bg-white/[0.06] overflow-hidden flex mb-4">
        {topStatuses.map(s => (
          <div
            key={s.key}
            className="first:rounded-l-full last:rounded-r-full transition-all"
            style={{ width: `${s.pct}%`, backgroundColor: colorMap[s.key] }}
          />
        ))}
      </div>
      <div className="space-y-1.5">
        {topStatuses.map(s => (
          <div key={s.key} className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-sm" style={{ backgroundColor: colorMap[s.key] }} />
            <span className="text-[10px] text-white/50 flex-1">{s.label}</span>
            <span className="text-[10px] text-white/30 w-6 text-right">{s.count}</span>
            <span className="text-[8px] text-white/20 w-8 text-right">{s.pct.toFixed(0)}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function ActivityFeed() {
  const { notifications, loading } = useNotifications();
  const recent = useMemo(() => notifications.slice(0, 6), [notifications]);

  const typeIcons = {
    order: (
      <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
      </svg>
    ),
    contact: (
      <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
      </svg>
    ),
    bespoke: (
      <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
      </svg>
    ),
  };

  return (
    <div className="rounded-xl border border-white/[0.06] bg-white/[0.03] overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 border-b border-white/[0.06]">
        <p className="text-[9px] tracking-[0.2em] uppercase text-white/35 font-medium">Activity</p>
        <Link href="/admin/orders" className="text-[8px] tracking-wider uppercase text-gold/50 hover:text-gold transition-colors font-medium">
          View All
        </Link>
      </div>
      <div className="divide-y divide-white/[0.04] max-h-[280px] overflow-y-auto">
        {loading ? (
          <div className="py-8 text-center">
            <div className="w-4 h-4 border-2 border-gold border-t-transparent rounded-full animate-spin mx-auto" />
          </div>
        ) : recent.length === 0 ? (
          <p className="py-8 text-center text-[11px] text-white/30">No recent activity</p>
        ) : (
          recent.map((n) => (
            <div key={n.id} className="px-4 py-2.5 flex items-start gap-2.5 hover:bg-white/[0.02] transition-colors">
              <div className={`mt-0.5 w-6 h-6 rounded-lg flex items-center justify-center shrink-0 ${
                n.type === 'order' ? 'bg-gold/10 text-gold' :
                n.type === 'bespoke' ? 'bg-purple-500/10 text-purple-400' :
                'bg-blue-500/10 text-blue-400'
              }`}>
                {typeIcons[n.type] || typeIcons.order}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[11px] text-white/70 truncate leading-tight">{n.title}</p>
                <p className="text-[9px] text-white/30 mt-0.5 truncate">{n.message}</p>
                <p className="text-[7px] text-white/15 mt-0.5">
                  {n.createdAt ? new Date(n.createdAt).toLocaleDateString('en', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : ''}
                </p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([]);
  const [bespoke, setBespoke] = useState([]);
  const [newsletter, setNewsletter] = useState([]);
  const [cmsProducts, setCmsProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const db = getFirebaseDb();
        const [ordersSnap, usersSnap, bespokeSnap, newsletterSnap, cmsSnap] = await Promise.all([
          getDocs(query(collection(db, 'orders'), orderBy('createdAt', 'desc'), limit(100))),
          getDocs(query(collection(db, 'users'), orderBy('createdAt', 'desc'), limit(100))),
          getDocs(query(collection(db, 'bespoke'), orderBy('createdAt', 'desc'), limit(200))),
          getDocs(query(collection(db, 'newsletter'), orderBy('createdAt', 'desc'), limit(200))),
          getDocs(collection(db, 'cms_products')),
        ]);
        if (!cancelled) {
          setOrders(ordersSnap.docs.map(d => ({ id: d.id, ...d.data() })).filter(o => !o._deleted));
          setUsers(usersSnap.docs.map(d => ({ id: d.id, ...d.data() })));
          setBespoke(bespokeSnap.docs.map(d => ({ id: d.id, ...d.data() })));
          setNewsletter(newsletterSnap.docs.map(d => ({ id: d.id, ...d.data() })));
          setCmsProducts(cmsSnap.docs.map(d => ({ id: d.id, ...d.data() })).filter(p => !p._deleted));
        }
      } catch (e) { console.error('Admin dashboard load error:', e); }
      if (!cancelled) setLoading(false);
    }
    load();
    return () => { cancelled = true; };
  }, []);

  const totalRevenue = useMemo(() => orders.reduce((sum, o) => sum + (o.total || 0), 0), [orders]);
  const thisMonth = useMemo(() => monthBounds(new Date()), []);
  const lastMonth = useMemo(() => lastMonthBounds(), []);
  const thisMonthOrders = useMemo(() => orders.filter(o => inRange(o, thisMonth.start, thisMonth.end)), [orders, thisMonth]);
  const lastMonthOrders = useMemo(() => orders.filter(o => inRange(o, lastMonth.start, lastMonth.end)), [orders, lastMonth]);
  const thisMonthRevenue = useMemo(() => thisMonthOrders.reduce((s, o) => s + (o.total || 0), 0), [thisMonthOrders]);
  const lastMonthRevenue = useMemo(() => lastMonthOrders.reduce((s, o) => s + (o.total || 0), 0), [lastMonthOrders]);
  const revenueTrend = useMemo(() => trendPct(thisMonthRevenue, lastMonthRevenue), [thisMonthRevenue, lastMonthRevenue]);
  const ordersTrend = useMemo(() => trendPct(thisMonthOrders.length, lastMonthOrders.length), [thisMonthOrders, lastMonthOrders]);

  const newBespoke = useMemo(() => bespoke.filter(r => r.status === 'new' || !r.status).length, [bespoke]);
  const recentOrders = useMemo(() => orders.slice(0, 5), [orders]);
  const totalInventoryValue = useMemo(() => {
    const staticTotal = products.reduce((sum, p) => sum + (p.price || 0), 0);
    const cmsTotal = cmsProducts.reduce((sum, p) => sum + (p.price || 0), 0);
    return staticTotal + cmsTotal;
  }, [cmsProducts]);

  const quickActions = [
    { label: 'Products', href: '/admin/products', desc: 'Edit catalog' },
    { label: 'Orders', href: '/admin/orders', desc: 'Process orders' },
    { label: 'Bespoke', href: '/admin/bespoke', desc: 'Custom requests' },
    { label: 'Messages', href: '/admin/messages', desc: 'Customer messages' },
  ];

  if (loading) {
    return (
      <div role="status" aria-label="Loading dashboard" aria-live="polite" className="flex items-center justify-center h-64">
        <div className="flex flex-col items-center gap-3">
          <div className="w-6 h-6 border-2 border-gold border-t-transparent rounded-full animate-spin" />
          <p className="text-[10px] text-white/30">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-5">
      {/* Header */}
      <div>
        <p className="text-[9px] tracking-[0.3em] uppercase text-gold/50 font-medium">Administration</p>
        <h1 className="font-serif text-xl font-bold text-white mt-0.5">Dashboard</h1>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <KpiCard
          label="Revenue"
          value={formatGHS(totalRevenue)}
          trend={revenueTrend}
          trendLabel="vs last month"
          accent="bg-emerald-500/10"
          icon={<span className="text-[8px] font-bold text-emerald-400">GH₵</span>}
        />
        <KpiCard
          label="Orders"
          value={orders.length}
          trend={ordersTrend}
          trendLabel="vs last month"
          accent="bg-gold/10"
          icon={<svg className="w-4 h-4 text-gold" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>}
        />
        <KpiCard
          label="Users"
          value={users.length}
          accent="bg-blue-500/10"
          icon={<svg className="w-4 h-4 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" /></svg>}
        />
        <KpiCard
          label="Products"
          value={products.length + cmsProducts.length}
          accent="bg-purple-500/10"
          icon={<svg className="w-4 h-4 text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" /></svg>}
        />
        <KpiCard
          label="Subscribers"
          value={newsletter.length}
          accent="bg-pink-500/10"
          icon={<svg className="w-4 h-4 text-pink-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>}
        />
        <KpiCard
          label="Inventory"
          value={formatGHS(totalInventoryValue)}
          accent="bg-amber-500/10"
          icon={<svg className="w-4 h-4 text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" /></svg>}
        />
      </div>

      {/* Analytics Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
        <div className="lg:col-span-2">
          <RevenueChart orders={orders} />
        </div>
        <div>
          <StatusBreakdown orders={orders} />
        </div>
      </div>

      {/* Recent Orders + Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
        <div className="lg:col-span-2">
          <div className="rounded-xl border border-white/[0.06] bg-white/[0.03] overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 border-b border-white/[0.06]">
              <p className="text-[9px] tracking-[0.2em] uppercase text-white/35 font-medium">Recent Orders</p>
              <Link href="/admin/orders" className="text-[8px] tracking-wider uppercase text-gold/50 hover:text-gold transition-colors font-medium">
                View All
              </Link>
            </div>
            {recentOrders.length === 0 ? (
              <p className="py-8 text-center text-[11px] text-white/30">No orders yet.</p>
            ) : (
              <div className="divide-y divide-white/[0.04]">
                {recentOrders.map((order) => (
                  <div key={order.id} className="px-4 py-3 flex items-center justify-between gap-3 hover:bg-white/[0.02] transition-colors">
                    <div className="min-w-0 flex-1">
                      <p className="text-[11px] text-white/70 truncate font-medium">{order.email || 'Guest'}</p>
                      <p className="text-[9px] text-white/25 mt-0.5">
                        {order.createdAt ? new Date(order.createdAt).toLocaleDateString('en', { month: 'short', day: 'numeric' }) : ''}
                      </p>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <span className="font-serif text-sm font-bold text-gold-metallic">{formatGHS(order.total || 0)}</span>
                      <span className={`px-1.5 py-0.5 rounded text-[7px] font-semibold uppercase ${statusColors[order.status] || statusColors.processing}`}>
                        {order.status || 'processing'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
        <div>
          <ActivityFeed />
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {quickActions.map((action) => (
          <Link
            key={action.href}
            href={action.href}
            className="rounded-xl border border-white/[0.06] bg-white/[0.03] px-4 py-3 hover:bg-white/[0.06] hover:border-white/[0.12] transition-all duration-200 group"
          >
            <p className="text-xs font-medium text-white/70 group-hover:text-gold transition-colors">{action.label}</p>
            <p className="text-[9px] text-white/25 mt-0.5">{action.desc}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
