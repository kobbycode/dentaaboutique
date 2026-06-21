'use client';

import { motion } from 'framer-motion';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

export default function SkeletonAccount() {
  return (
    <motion.main initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <Navbar />
      <section className="pt-28 sm:pt-36 pb-20 px-4 sm:px-6 lg:px-12 min-h-screen">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="flex items-start justify-between mb-8">
            <div className="space-y-2">
              <div className="h-9 w-56 bg-white/[0.06] rounded animate-pulse" />
              <div className="h-4 w-40 bg-white/[0.06] rounded animate-pulse" />
            </div>
            <div className="flex gap-3">
              <div className="h-11 w-20 bg-white/[0.06] rounded-xl animate-pulse" />
              <div className="h-11 w-24 bg-white/[0.06] rounded-xl animate-pulse" />
            </div>
          </div>

          {/* Tabs */}
          <div className="flex gap-1 mb-10 border-b border-white/[0.06]">
            <div className="h-11 w-32 bg-white/[0.06] rounded-t animate-pulse" />
            <div className="h-11 w-36 bg-white/[0.06] rounded-t animate-pulse" />
          </div>

          {/* Main content — order history cards */}
          <div className="space-y-4">
            <div className="h-7 w-44 bg-white/[0.06] rounded animate-pulse mb-6" />
            {[...Array(3)].map((_, i) => (
              <div key={i} className="rounded-2xl p-6 bg-white/[0.03] space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="h-3 w-28 bg-white/[0.06] rounded animate-pulse" />
                    <div className="h-3 w-3 bg-white/[0.06] rounded animate-pulse" />
                    <div className="h-3 w-32 bg-white/[0.06] rounded animate-pulse" />
                  </div>
                  <div className="h-6 w-24 bg-white/[0.06] rounded-full animate-pulse" />
                </div>
                <div className="space-y-3">
                  {[...Array(2)].map((_, j) => (
                    <div key={j} className="flex items-center gap-3">
                      <div className="w-10 h-12 rounded-lg bg-white/[0.06] flex-shrink-0 animate-pulse" />
                      <div className="flex-1 space-y-1">
                        <div className="h-4 w-44 bg-white/[0.06] rounded animate-pulse" />
                        <div className="h-3 w-20 bg-white/[0.06] rounded animate-pulse" />
                      </div>
                      <div className="h-4 w-16 bg-white/[0.06] rounded animate-pulse" />
                    </div>
                  ))}
                </div>
                <div className="border-t border-white/[0.06] pt-3 flex justify-between">
                  <div className="h-3 w-12 bg-white/[0.06] rounded animate-pulse" />
                  <div className="h-5 w-20 bg-white/[0.06] rounded animate-pulse" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
      <Footer />
    </motion.main>
  );
}
