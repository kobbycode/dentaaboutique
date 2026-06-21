'use client';

import { motion } from 'framer-motion';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

export default function SkeletonCheckoutSuccess() {
  return (
    <motion.main initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <Navbar />
      <section className="pt-28 sm:pt-36 pb-20 px-4 sm:px-6 lg:px-12 min-h-screen">
        <div className="max-w-2xl mx-auto">
          {/* Success icon area */}
          <div className="text-center mb-12">
            <div className="w-24 h-24 rounded-full bg-white/[0.06] animate-pulse mx-auto mb-6" />
            <div className="h-3 w-40 bg-white/[0.06] rounded animate-pulse mx-auto mb-4" />
            <div className="h-8 w-72 bg-white/[0.06] rounded animate-pulse mx-auto mb-4" />
            <div className="h-4 w-64 bg-white/[0.06] rounded animate-pulse mx-auto" />
          </div>

          {/* Order status tracker */}
          <div className="rounded-2xl p-6 bg-white/[0.03] mb-6 space-y-5">
            <div className="h-3 w-24 bg-white/[0.06] rounded animate-pulse" />
            <div className="flex items-center justify-between">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="flex flex-col items-center gap-2">
                  <div className="w-7 h-7 rounded-full bg-white/[0.06] animate-pulse" />
                  <div className="h-2 w-12 bg-white/[0.06] rounded animate-pulse" />
                </div>
              ))}
            </div>
          </div>

          {/* Order items */}
          <div className="rounded-2xl border border-white/[0.06] overflow-hidden mb-6 animate-pulse">
            <div className="px-6 py-4 border-b border-white/[0.05]">
              <div className="h-3 w-28 bg-white/[0.06] rounded" />
            </div>
            {[...Array(2)].map((_, i) => (
              <div key={i} className="flex items-center gap-4 px-6 py-4">
                <div className="w-12 h-14 rounded-lg bg-white/[0.06] flex-shrink-0" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 w-40 bg-white/[0.06] rounded" />
                  <div className="h-3 w-24 bg-white/[0.06] rounded" />
                </div>
                <div className="h-5 w-16 bg-white/[0.06] rounded" />
              </div>
            ))}
            <div className="px-6 py-4 border-t border-white/[0.05] flex justify-between items-center">
              <div className="h-4 w-20 bg-white/[0.06] rounded" />
              <div className="h-6 w-24 bg-white/[0.06] rounded" />
            </div>
          </div>

          {/* Delivery note */}
          <div className="h-16 w-full bg-white/[0.06] rounded-2xl animate-pulse mb-8" />

          {/* Action buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <div className="h-14 w-48 bg-white/[0.06] rounded-xl animate-pulse" />
            <div className="h-14 w-48 bg-white/[0.06] rounded-xl animate-pulse" />
            <div className="h-14 w-48 bg-white/[0.06] rounded-xl animate-pulse" />
          </div>
        </div>
      </section>
      <Footer />
    </motion.main>
  );
}
