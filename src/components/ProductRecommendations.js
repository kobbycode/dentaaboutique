'use client';

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { loadCatalogClient, loadApprovedReviewStats, applyReviewStats } from '@/lib/catalogClient';
import { addRecentlyViewed, getRecentlyViewed } from '@/lib/recentlyViewed';
import KenteSwatch from './KenteSwatch';
import { formatCurrency } from '@/lib/currency';

export default function ProductRecommendations({ currentProductId, category }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function fetch() {
      try {
        const [catalog, reviewStats] = await Promise.all([
          loadCatalogClient(),
          loadApprovedReviewStats(),
        ]);
        if (cancelled) return;
        const enriched = applyReviewStats(catalog, reviewStats);

        const sameCat = enriched.filter(
          (p) => p.category === category && String(p.id) !== String(currentProductId)
        );

        let recommendations;
        if (sameCat.length >= 4) {
          recommendations = sameCat.slice(0, 4);
        } else {
          const others = enriched.filter(
            (p) => String(p.id) !== String(currentProductId)
          );
          const shuffled = [...others].sort(() => Math.random() - 0.5);
          recommendations = shuffled.slice(0, 4);
        }

        setProducts(recommendations);
      } catch (e) {
        console.error('Error loading recommendations:', e);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    fetch();
    return () => { cancelled = true; };
  }, [currentProductId, category]);

  const heading = useMemo(() => {
    const sameCatCount = products.filter((p) => p.category === category).length;
    return sameCatCount >= 4 ? 'Complete the Look' : 'You May Also Like';
  }, [products, category]);

  function handleClick(product) {
    addRecentlyViewed(product);
  }

  if (loading || products.length === 0) return null;

  return (
    <section className="mt-16 sm:mt-24">
      <h2 className="font-serif text-2xl sm:text-3xl font-bold text-white mb-6 sm:mb-8">
        {heading.split(' ').map((word, i) =>
          word.toLowerCase() === 'the' || word.toLowerCase() === 'also' ? (
            <span key={i}>{word} </span>
          ) : i === heading.split(' ').length - 1 ? (
            <span key={i} className="text-gold-metallic">{word}</span>
          ) : (
            <span key={i}>{word} </span>
          )
        )}
      </h2>
      <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-none">
        {products.map((product) => (
          <Link
            key={product.id}
            href={`/products/${product.slug || product.id}`}
            className="shrink-0 w-48 group"
            onClick={() => handleClick(product)}
          >
            <motion.div
              whileHover={{ y: -6 }}
              transition={{ type: 'spring', stiffness: 300, damping: 15 }}
              className="glass rounded-2xl overflow-hidden border border-white/[0.06]"
            >
              <div className="aspect-[3/4] relative overflow-hidden">
                {product.image ? (
                  <Image
                    src={product.image}
                    alt={product.name}
                    fill
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                    sizes="192px"
                  />
                ) : (
                  <div className="absolute inset-0">
                    <KenteSwatch palette={product.palette} />
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-onyx/80 via-transparent to-transparent pointer-events-none" />
              </div>
              <div className="p-3">
                <h3 className="font-serif text-sm font-semibold text-white/90 group-hover:text-gold transition-colors truncate">
                  {product.name}
                </h3>
                <p className="font-serif text-sm font-bold text-gold-metallic mt-1">
                  {product.priceType === 'range' && product.priceMin && product.priceMax
                    ? `${formatCurrency(product.priceMin)} – ${formatCurrency(product.priceMax)}`
                    : formatCurrency(product.price)}
                </p>
              </div>
            </motion.div>
          </Link>
        ))}
      </div>
    </section>
  );
}
