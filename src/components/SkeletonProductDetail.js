'use client';

import { motion } from 'framer-motion';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

export default function SkeletonProductDetail() {
  return (
    <motion.main initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <Navbar />
      <section className="pt-28 sm:pt-36 pb-20 px-4 sm:px-6 lg:px-12 min-h-screen">
        <div className="max-w-7xl mx-auto">
          {/* Breadcrumb */}
          <div className="flex items-center gap-2 mb-8">
            <div className="h-3 w-12 bg-white/[0.06] rounded animate-pulse" />
            <div className="h-3 w-3 bg-white/[0.06] rounded animate-pulse" />
            <div className="h-3 w-16 bg-white/[0.06] rounded animate-pulse" />
            <div className="h-3 w-3 bg-white/[0.06] rounded animate-pulse" />
            <div className="h-3 w-24 bg-white/[0.06] rounded animate-pulse" />
          </div>

          {/* Main grid */}
          <div className="grid lg:grid-cols-2 gap-8 lg:gap-16">
            {/* Image column */}
            <div className="aspect-[4/5] w-full bg-white/[0.06] rounded-2xl sm:rounded-3xl animate-pulse lg:sticky lg:top-32" />

            {/* Details column */}
            <div className="flex flex-col space-y-6">
              <div className="h-3 w-32 bg-white/[0.06] rounded animate-pulse" />
              <div className="h-10 w-3/4 bg-white/[0.06] rounded animate-pulse" />
              <div className="h-10 w-1/3 bg-white/[0.06] rounded animate-pulse" />
              <div className="flex items-center gap-2">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="w-4 h-4 bg-white/[0.06] rounded animate-pulse" />
                ))}
                <div className="h-3 w-20 bg-white/[0.06] rounded animate-pulse ml-1" />
              </div>
              <div className="space-y-2">
                <div className="h-4 w-full bg-white/[0.06] rounded animate-pulse" />
                <div className="h-4 w-5/6 bg-white/[0.06] rounded animate-pulse" />
              </div>
              {/* Size selector */}
              <div>
                <div className="h-3 w-12 bg-white/[0.06] rounded animate-pulse mb-3" />
                <div className="flex gap-2">
                  {[...Array(5)].map((_, i) => (
                    <div key={i} className="h-10 w-16 bg-white/[0.06] rounded-xl animate-pulse" />
                  ))}
                </div>
              </div>
              {/* Add to cart area */}
              <div className="flex flex-col gap-3">
                <div className="flex items-center gap-3">
                  <div className="h-12 w-32 bg-white/[0.06] rounded-xl animate-pulse" />
                  <div className="h-12 w-12 bg-white/[0.06] rounded-xl animate-pulse ml-auto" />
                  <div className="h-12 w-12 bg-white/[0.06] rounded-xl animate-pulse" />
                </div>
                <div className="h-14 w-full bg-white/[0.06] rounded-xl animate-pulse" />
              </div>
              {/* Info pills */}
              <div className="space-y-3 p-5 rounded-2xl bg-white/[0.03]">
                <div className="h-4 w-48 bg-white/[0.06] rounded animate-pulse" />
                <div className="h-4 w-40 bg-white/[0.06] rounded animate-pulse" />
                <div className="h-4 w-36 bg-white/[0.06] rounded animate-pulse" />
              </div>
              {/* Details list */}
              <div className="space-y-2">
                <div className="h-3 w-16 bg-white/[0.06] rounded animate-pulse mb-3" />
                <div className="h-4 w-full bg-white/[0.06] rounded animate-pulse" />
                <div className="h-4 w-5/6 bg-white/[0.06] rounded animate-pulse" />
                <div className="h-4 w-4/6 bg-white/[0.06] rounded animate-pulse" />
              </div>
            </div>
          </div>
        </div>
      </section>
      <Footer />
    </motion.main>
  );
}
