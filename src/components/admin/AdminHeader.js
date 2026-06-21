'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { useNotifications } from '@/context/NotificationContext';

export default function AdminHeader() {
  const { notifications, unreadCount, markAsRead, markAllAsRead, loading: notifLoading } = useNotifications();
  const [notifOpen, setNotifOpen] = useState(false);
  const router = useRouter();

  return (
    <div className="sticky top-0 z-40 items-center justify-end px-6 h-14 border-b border-white/[0.06] bg-onyx/50 backdrop-blur-md hidden lg:flex">
      <div className="relative">
        <button
          onClick={() => setNotifOpen(!notifOpen)}
          className="spring-tap relative p-2 rounded-xl text-white/40 hover:text-white/70 hover:bg-white/[0.04] transition-all"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75v-.7V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0" />
          </svg>
          {unreadCount > 0 && (
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 rounded-full bg-red-500 text-[8px] font-bold flex items-center justify-center text-white px-0.5 shadow-[0_0_8px_rgba(239,68,68,0.6)]"
            >
              {unreadCount > 9 ? '9+' : unreadCount}
            </motion.span>
          )}
        </button>

        <AnimatePresence>
          {notifOpen && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.15 }}
              className="fixed top-14 right-6 mt-2 w-80 bg-onyx border border-white/[0.1] rounded-2xl shadow-2xl overflow-hidden z-[70]"
            >
              <div className="flex items-center justify-between px-4 py-3 border-b border-white/[0.06]">
                <span className="text-[10px] tracking-[0.2em] uppercase text-white/40">Notifications</span>
                {unreadCount > 0 && (
                  <button
                    onClick={markAllAsRead}
                    className="text-[9px] tracking-wider uppercase text-gold/60 hover:text-gold transition-colors"
                  >
                    Mark all read
                  </button>
                )}
              </div>
              <div className="max-h-64 overflow-y-auto">
                {notifLoading ? (
                  <div className="px-4 py-6 text-center">
                    <div className="w-4 h-4 border-2 border-gold border-t-transparent rounded-full animate-spin mx-auto" />
                  </div>
                ) : notifications.length === 0 ? (
                  <p className="px-4 py-6 text-center text-[11px] text-white/30">No notifications</p>
                ) : (
                  notifications.map((n) => (
                    <button
                      key={n.id}
                      onClick={() => { markAsRead(n.id); if (n.link) router.push(n.link); setNotifOpen(false); }}
                      className={`w-full text-left px-4 py-3 border-b border-white/[0.04] hover:bg-white/[0.02] transition-colors ${
                        !n.read ? 'bg-gold/[0.03]' : ''
                      }`}
                    >
                      <div className="flex items-start gap-2">
                        <span className={`mt-0.5 w-1.5 h-1.5 rounded-full flex-shrink-0 ${
                          !n.read ? 'bg-gold' : 'bg-transparent'
                        }`} />
                        <div className="min-w-0">
                          <p className={`text-xs ${!n.read ? 'text-white/90 font-medium' : 'text-white/50'}`}>
                            {n.title}
                          </p>
                          <p className="text-[10px] text-white/30 mt-0.5 line-clamp-2">{n.message}</p>
                          <p className="text-[8px] text-white/20 mt-1">
                            {n.createdAt ? new Date(n.createdAt).toLocaleDateString() : ''}
                          </p>
                        </div>
                      </div>
                    </button>
                  ))
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
