'use client';

import { motion } from 'framer-motion';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

export default function SkeletonProducts() {
  return (
    <motion.main initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <Navbar />
      <section className="pt-20 sm:pt-24 pb-20 px-4 sm:px-6 lg:px-12 min-h-screen">
        <div className="max-w-7xl mx-auto">
          <div className="h-3 w-24 bg-white/[0.06] rounded animate-pulse mb-3" />
          <div className="h-9 w-56 bg-white/[0.06] rounded animate-pulse mb-8" />
          <div className="h-10 bg-white/[0.04] rounded-xl animate-pulse mb-3" />
          <div className="flex gap-2 mb-10">
            {[1,2,3,4,5].map(i => (
              <div key={i} className="h-7 w-20 bg-white/[0.06] rounded-lg animate-pulse shrink-0" />
            ))}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 sm:gap-6">
            {[1,2,3,4,5,6,7,8].map(i => (
              <div key={i}>
                <div className="aspect-[3/4] bg-white/[0.06] rounded-[20px] animate-pulse mb-3" />
                <div className="space-y-2 p-1">
                  <div className="h-4 w-3/4 bg-white/[0.06] rounded animate-pulse" />
                  <div className="h-5 w-1/3 bg-white/[0.06] rounded animate-pulse" />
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
