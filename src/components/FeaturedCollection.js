'use client';

import { useRef, useState, useEffect, useMemo } from 'react';
import { motion, useInView } from 'framer-motion';
import Link from 'next/link';
import ProductCard from './ProductCard';
import { staggerContainer, fadeInUp } from '@/lib/animations';
import { loadCatalogClient, loadApprovedReviewStats, applyReviewStats } from '@/lib/catalogClient';
import { useSiteConfig } from '@/lib/siteConfig';

export default function FeaturedCollection() {
  const { config } = useSiteConfig();
  const fc = config.homepage.featuredCollection;
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-100px' });
  const [products, setProducts] = useState([]);

  useEffect(() => {
    async function loadProducts() {
      try {
        const [catalog, reviewStats] = await Promise.all([
          loadCatalogClient(),
          loadApprovedReviewStats(),
        ]);
        setProducts(applyReviewStats(catalog, reviewStats));
      } catch (e) {
        console.error('Error loading homepage catalog:', e);
      }
    }
    loadProducts();
  }, []);

  const featuredProducts = useMemo(() => {
    return products.filter((p) => p.featured);
  }, [products]);

  return (
    <section
      id="collections"
      className="relative py-28 sm:py-36 px-6 lg:px-12 overflow-hidden"
    >
      <div className="absolute inset-0 kente-pattern-bg opacity-20" />

      <div className="max-w-7xl mx-auto relative z-10">
        <motion.div
          ref={ref}
          initial="hidden"
          animate={isInView ? 'visible' : 'hidden'}
          variants={staggerContainer}
          className="text-center mb-16 sm:mb-20"
        >
          <motion.span
            variants={fadeInUp}
            className="inline-block text-[10px] tracking-[0.3em] uppercase text-gold/70 mb-4"
          >
            {fc.label}
          </motion.span>
          <motion.h2
            variants={fadeInUp}
            className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold text-white mb-4"
          >
            {fc.heading}
          </motion.h2>
          <motion.p
            variants={fadeInUp}
            className="max-w-lg mx-auto text-white/60 text-sm sm:text-base font-light"
          >
            {fc.tagline}
          </motion.p>
        </motion.div>

        <motion.div
          initial="hidden"
          animate={isInView ? 'visible' : 'hidden'}
          variants={{
            visible: {
              transition: { staggerChildren: 0.08, delayChildren: 0.3 },
            },
          }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 lg:gap-10"
        >
          {featuredProducts.map((product, i) => (
            <motion.div
              key={product.id}
              variants={{
                hidden: { opacity: 0, y: 40 },
                visible: {
                  opacity: 1,
                  y: 0,
                  transition: { duration: 0.7, ease: [0.25, 0.4, 0.25, 1] },
                },
              }}
            >
              <ProductCard product={product} index={i} />
            </motion.div>
          ))}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.8, duration: 0.6 }}
          className="text-center mt-14"
        >
          <Link
            href="/products"
            className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl border border-white/[0.12] text-white/60 hover:text-gold hover:border-gold/30 text-xs tracking-[0.2em] uppercase transition-all duration-300 group"
          >
            {fc.cta}
            <svg
              className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-1"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
            </svg>
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
