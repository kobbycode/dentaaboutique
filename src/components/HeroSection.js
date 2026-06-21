'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import Image from 'next/image';
import GlassSearchFilter from './GlassSearchFilter';
import { collection, getDocs, query, limit } from 'firebase/firestore';
import { getFirebaseDb } from '@/lib/firebaseClient';
import { useSiteConfig } from '@/lib/siteConfig';

export default function HeroSection() {
  const { config } = useSiteConfig();
  const hero = config.hero;
  const socialProof = config.socialProof;
  const [collectors, setCollectors] = useState('2,400+');

  useEffect(() => {
    async function loadData() {
      try {
        const db = getFirebaseDb();
        const testimonialSnap = await getDocs(query(collection(db, 'testimonials'), limit(100)));
        const count = testimonialSnap.docs.filter(d => !d.data()._deleted).length;
        if (testimonialSnap.docs.length > 0) {
          setCollectors(count > 0 ? `${count.toLocaleString()}+` : '0');
        }
      } catch (e) {
        console.error('Error loading testimonial count:', e);
      }
    }
    loadData();
  }, []);

  return (
    <section className="relative w-full min-h-screen overflow-x-hidden flex flex-col">

      {/* ── Full-bleed Kente photo ── */}
      <div className="absolute inset-0">
        <Image
          src="/hero_bg.png"
          alt={`${config.siteName} — ${config.tagline}`}
          fill
          priority
          className="object-cover object-center"
          sizes="100vw"
        />
      </div>

      {/* Centre dark zone — lets headline breathe on the photo */}
      <div className="absolute inset-0 bg-black/52" />

      {/* Stronger bottom pull — anchors search bar zone */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#060606] via-[#060606]/60 to-transparent" style={{ top: '40%' }} />

      {/* Top fade for navbar */}
      <div className="absolute top-0 left-0 right-0 h-24 bg-gradient-to-b from-black/50 to-transparent" />

      {/* ── ZONE 1: Emotional — vertically centred ── */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center text-center px-6 pt-28 pb-4">

        {/* Subtle glass card wrapping all hero text */}
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.9, delay: 0.15 }}
          className="w-full max-w-2xl rounded-3xl px-8 sm:px-12 py-10"
          style={{
            background: 'rgba(255,255,255,0.04)',
            backdropFilter: 'blur(12px)',
            WebkitBackdropFilter: 'blur(12px)',
            border: '1px solid rgba(255,255,255,0.10)',
            boxShadow: '0 4px 40px rgba(0,0,0,0.25), inset 0 1px 0 rgba(255,255,255,0.06)',
          }}
        >
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.35 }}
            className="mb-5"
          >
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-[10px] font-medium tracking-[0.28em] uppercase bg-white/10 border border-white/30 text-white">
              <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
              Est. {config.foundedYear} &middot; {config.contact.address}
            </span>
          </motion.div>

          {/* Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.5, ease: [0.25, 0.4, 0.25, 1] }}
            className="font-serif font-bold leading-[0.88] mb-3"
          >
            {(() => {
              const words = (hero.headline || 'Woven Royalty').trim().split(' ');
              const last = words.pop();
              return (
                <>
                  {words.length > 0 && (
                    <span className="block text-5xl sm:text-6xl md:text-7xl text-white">
                      {words.join(' ')}
                    </span>
                  )}
                  <span className="block text-5xl sm:text-6xl md:text-7xl text-gold-metallic pb-3">
                    {last}
                  </span>
                </>
              );
            })()}
          </motion.h1>

          {/* Tagline */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.75 }}
            className="text-white/60 text-lg sm:text-xl font-light italic mb-5"
          >
            {hero.subtitle}
          </motion.p>

          {/* Gold divider */}
          <motion.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.6, delay: 0.9 }}
            className="w-12 h-px bg-gold/50 mx-auto mb-5"
          />

          {/* Social proof */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 1.0 }}
            className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 mb-7"
          >
            <div className="flex items-center gap-2">
              <div className="flex gap-0.5">
                {[...Array(5)].map((_, i) => (
                  <svg key={i} className="w-3.5 h-3.5 text-gold" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                ))}
              </div>
              <span className="text-[11px] text-white/65">
                <span className="text-white font-semibold">{socialProof.rating}</span> · {collectors} collectors
              </span>
            </div>
            <span className="w-px h-3 bg-white/20 hidden sm:block" />
            {socialProof.shipsAbroad && (
            <span className="text-[11px] text-white/55 hidden sm:block">
              Ships <span className="text-white/80 font-medium">Abroad</span>
            </span>
            )}
          </motion.div>

          {/* CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 1.15 }}
            className="flex flex-wrap gap-3 justify-center"
          >
            <Link href="/products" className="btn-gold px-8 py-3.5 rounded-xl text-xs tracking-[0.2em]">
              {hero.cta}
            </Link>
            <Link
              href="#heritage"
              className="px-8 py-3.5 rounded-xl text-xs tracking-[0.2em] border border-white/25 text-white/80 hover:text-white hover:border-white/50 hover:bg-white/5 transition-all duration-300 backdrop-blur-sm"
            >
              Our Heritage
            </Link>
          </motion.div>
        </motion.div>
      </div>

      {/* ── ZONE 2: Action — search pinned to bottom ── */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.3, duration: 0.8 }}
        className="relative z-10 px-4 sm:px-8 pb-6 sm:pb-8"
      >
        <div className="max-w-2xl mx-auto">
          <GlassSearchFilter />
        </div>

        {/* Scroll indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2.5, duration: 1 }}
          className="flex justify-center pt-6"
        >
          <motion.div
            animate={{ y: [0, 5, 0] }}
            transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
            className="flex flex-col items-center gap-1 text-white/25"
          >
            <span className="text-[8px] tracking-[0.35em] uppercase">Scroll</span>
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
            </svg>
          </motion.div>
        </motion.div>
      </motion.div>

    </section>
  );
}
