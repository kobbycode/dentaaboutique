'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { fadeInUp, staggerContainer } from '@/lib/animations';
import { useSiteConfig } from '@/lib/siteConfig';

export default function AboutPage() {
  const { config } = useSiteConfig();
  const about = config.about;

  const missionWords = about.mission.trim().split(' ');
  const missionLast = missionWords.pop();
  const missionRest = missionWords.join(' ');

  const descParagraphs = about.description
    .split('\n')
    .map(s => s.trim())
    .filter(Boolean);

  return (
    <motion.main initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <Navbar />

      {/* Hero */}
      <section className="relative pt-28 sm:pt-36 pb-16 sm:pb-20 px-4 sm:px-6 lg:px-12 overflow-hidden">
        <div className="absolute inset-0 kente-pattern-bg opacity-[0.03]" />
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-gold/[0.03] blur-[120px] rounded-full pointer-events-none" />

        <div className="max-w-4xl mx-auto relative z-10">
          <motion.div initial="hidden" animate="visible" variants={staggerContainer}>
            <motion.span variants={fadeInUp} className="text-[10px] tracking-[0.3em] uppercase text-gold/60 mb-4 block">
              {about.heroLabel}
            </motion.span>
            <motion.h1 variants={fadeInUp} className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold text-white mb-6">
              {about.heroHeading}
            </motion.h1>
            <motion.p variants={fadeInUp} className="text-white/50 text-base sm:text-lg font-light leading-relaxed max-w-2xl">
              {about.heroTagline}
            </motion.p>
          </motion.div>
        </div>
      </section>

      {/* Mission */}
      <section className="py-16 sm:py-20 px-4 sm:px-6 lg:px-12">
        <div className="max-w-5xl mx-auto">
          <div className="grid md:grid-cols-2 gap-10 sm:gap-16 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <span className="text-[10px] tracking-[0.3em] uppercase text-gold/60 mb-3 block">{about.missionLabel}</span>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-white mb-5">
                {missionRest && <>{missionRest} </>}
                <span className="text-gold-metallic">{missionLast}</span>
              </h2>
              <div className="space-y-4 text-white/45 text-sm font-light leading-relaxed">
                {descParagraphs.map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
              </div>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.15 }}
              className="rounded-2xl overflow-hidden"
              style={{ border: '1px solid rgba(212,175,55,0.12)' }}
            >
              <div className="aspect-[4/5] bg-gradient-to-br from-gold/20 via-onyx to-onyx flex items-center justify-center p-8">
                <div className="text-center">
                  <div className="w-20 h-20 rounded-full bg-gold-metallic mx-auto mb-5 flex items-center justify-center">
                    <svg className="w-9 h-9 text-onyx" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.2} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <blockquote className="text-white/40 text-sm italic font-light leading-relaxed max-w-xs mx-auto">
                    {about.quote}
                  </blockquote>
                  <p className="text-gold/60 text-xs mt-4 tracking-wider uppercase font-medium">
                    {about.quoteAttribution}
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="py-16 sm:py-20 px-4 sm:px-6 lg:px-12">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <span className="text-[10px] tracking-[0.3em] uppercase text-gold/60 mb-3 block">{about.valuesLabel}</span>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-white">
              {about.valuesHeading}
            </h2>
          </motion.div>

          <div className="grid sm:grid-cols-3 gap-6">
            {(about.values || []).map((v) => (
              <motion.div
                key={v.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5 }}
                className="glass rounded-2xl p-6 border border-white/[0.06] text-center"
              >
                <div className="w-12 h-12 rounded-xl bg-gold/10 mx-auto mb-4 flex items-center justify-center">
                  <svg className="w-6 h-6 text-gold" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.2} d={v.icon} />
                  </svg>
                </div>
                <h3 className="font-serif text-lg font-semibold text-white mb-2">{v.title}</h3>
                <p className="text-white/40 text-sm font-light leading-relaxed">{v.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 sm:py-20 px-4 sm:px-6 lg:px-12">
        <div className="max-w-3xl mx-auto text-center">
          <div className="glass rounded-3xl p-10 sm:p-14 border border-gold/10">
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-white mb-4">
              {about.ctaLabel}
            </h2>
            <p className="text-white/40 text-sm font-light mb-8 max-w-md mx-auto">
              {about.ctaTagline}
            </p>
            <div className="flex flex-wrap gap-4 justify-center">
              <Link href="/products" className="btn-gold px-8 py-3.5 rounded-xl text-xs tracking-[0.2em]">
                {about.ctaPrimary}
              </Link>
              <Link href="/bespoke" className="px-8 py-3.5 rounded-xl text-xs tracking-[0.2em] border border-white/20 text-white/70 hover:text-white hover:border-white/40 transition-all">
                {about.ctaSecondary}
              </Link>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </motion.main>
  );
}
