'use client';

import { motion } from 'framer-motion';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

export default function LegalPage({ title, subtitle, sections }) {
  return (
    <motion.main initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <Navbar />
      <section className="pt-28 sm:pt-36 pb-20 px-4 sm:px-6 lg:px-12 min-h-screen">
        <div className="max-w-3xl mx-auto">
          <span className="text-[10px] tracking-[0.3em] uppercase text-gold/60 mb-4 block">{subtitle}</span>
          <h1 className="font-serif text-4xl sm:text-5xl font-bold text-white mb-10">{title}</h1>
          <div className="space-y-8">
            {sections.map((section) => (
              <div key={section.heading} className="glass rounded-2xl p-6 border border-white/[0.06]">
                <h2 className="font-serif text-xl font-semibold text-white mb-3">{section.heading}</h2>
                <div className="text-white/55 text-sm font-light leading-relaxed space-y-3">
                  {section.body.map((paragraph, i) => (
                    <p key={i}>{paragraph}</p>
                  ))}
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
