'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { collection, getDocs, query, limit } from 'firebase/firestore';
import { getFirebaseDb } from '@/lib/firebaseClient';
import { useSiteConfig } from '@/lib/siteConfig';
import collectorStories from '@/data/collectorStories';

const STATIC_TESTIMONIALS = collectorStories.map(s => ({
  quote: s.text,
  name: s.name,
  title: s.role,
  stars: s.rating,
}));

function TestimonialCard({ t }) {
  return (
    <div
      className="flex-shrink-0 w-80 sm:w-96 rounded-2xl p-6 mx-3"
      style={{
        background: 'rgba(255,255,255,0.03)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        border: '1px solid rgba(255,255,255,0.07)',
      }}
    >
      {/* Stars */}
      <div className="flex gap-0.5 mb-4">
        {[...Array(t.stars)].map((_, i) => (
          <svg key={i} className="w-3.5 h-3.5 text-gold" fill="currentColor" viewBox="0 0 20 20">
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
          </svg>
        ))}
      </div>

      {/* Quote mark */}
      <p className="text-gold/40 font-serif text-4xl leading-none mb-1">&ldquo;</p>

      <p className="text-white/65 text-sm font-light leading-relaxed mb-5 line-clamp-4">
        {t.quote}
      </p>

      <div className="border-t border-white/[0.06] pt-4">
        <p className="text-white/80 text-sm font-medium">{t.name}</p>
        <p className="text-gold/60 text-[10px] tracking-wider uppercase mt-0.5">{t.title}</p>
      </div>
    </div>
  );
}

function MarqueeRow({ items, direction = 1 }) {
  const doubled = [...items, ...items];
  return (
    <div className="overflow-hidden">
      <motion.div
        className="flex"
        animate={{ x: direction === 1 ? ['0%', '-50%'] : ['-50%', '0%'] }}
        transition={{
          duration: 35,
          repeat: Infinity,
          ease: 'linear',
        }}
      >
        {doubled.map((t, i) => (
          <TestimonialCard key={i} t={t} />
        ))}
      </motion.div>
    </div>
  );
}

export default function Testimonials() {
  const { config } = useSiteConfig();
  const tc = config.homepage.testimonials;
  const [testimonials, setTestimonials] = useState(STATIC_TESTIMONIALS);

  useEffect(() => {
    async function load() {
      try {
        const db = getFirebaseDb();
        const snap = await getDocs(query(collection(db, 'testimonials'), limit(50)));
        const docs = snap.docs.filter(d => !d.data()._deleted).map(d => ({
          quote: d.data().text || '',
          name: d.data().name || '',
          title: d.data().role || '',
          stars: d.data().rating || 5,
        }));
        if (snap.docs.length > 0) setTestimonials(docs);
      } catch (e) {
        console.error('Error loading testimonials:', e);
      }
    }
    load();
  }, []);

  const mid = Math.ceil(testimonials.length / 2);
  const row1 = testimonials.slice(0, mid);
  const row2 = testimonials.slice(mid);

  return (
    <section className="relative py-24 sm:py-32 overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-gold/[0.02] to-transparent" />

      <div className="max-w-7xl mx-auto px-6 lg:px-12 mb-12">
        <div className="text-center">
          <span className="inline-block text-[10px] tracking-[0.3em] uppercase text-gold/70 mb-4">
            {tc.label}
          </span>
          <h2 className="font-serif text-4xl sm:text-5xl font-bold text-white mb-4">
            {tc.heading}
          </h2>
          <p className="max-w-md mx-auto text-white/40 text-sm font-light">
            {tc.tagline}
          </p>
        </div>
      </div>

      {/* Mask edges */}
      <div className="relative">
        <div className="absolute left-0 top-0 bottom-0 w-20 z-10 bg-gradient-to-r from-[#0a0a0a] to-transparent pointer-events-none" />
        <div className="absolute right-0 top-0 bottom-0 w-20 z-10 bg-gradient-to-l from-[#0a0a0a] to-transparent pointer-events-none" />

        <div className="space-y-4">
          {row1.length > 0 && <MarqueeRow items={row1} direction={1} />}
          {row2.length > 0 && <MarqueeRow items={row2} direction={-1} />}
        </div>
      </div>
    </section>
  );
}
