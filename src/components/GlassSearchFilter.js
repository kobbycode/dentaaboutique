'use client';

import { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { loadCatalogClient, loadApprovedReviewStats, applyReviewStats } from '@/lib/catalogClient';
import { formatCurrency } from '@/lib/currency';
import EmptyState from './EmptyState';

const categories = [
  { id: 'all', label: 'All' },
  { id: 'men-smock', label: "Men's Smock" },
  { id: 'women-smock', label: "Women's Smock" },
  { id: 'kids-smock', label: "Kid's Smock" },
  { id: 'bonwire-kente', label: 'Bonwire Kente' },
  { id: 'northern-kente', label: 'Northern Kente' },
];

export default function GlassSearchFilter() {
  const router = useRouter();
  const [active, setActive] = useState('all');
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const ref = useRef(null);

  useEffect(() => {
    let mounted = true;

    async function loadProducts() {
      try {
        const [catalog, reviewStats] = await Promise.all([
          loadCatalogClient(),
          loadApprovedReviewStats(),
        ]);
        if (mounted) setProducts(applyReviewStats(catalog, reviewStats));
      } catch (e) {
        console.error('Error loading search catalog:', e);
      } finally {
        if (mounted) setLoading(false);
      }
    }

    loadProducts();

    return () => {
      mounted = false;
    };
  }, []);

  const cat = active === 'all' ? null : active;
  const trimmedQuery = query.trim();

  const results = useMemo(() => {
    if (!trimmedQuery) return [];

    const normalizedQuery = trimmedQuery.toLowerCase();
    return products.filter((product) => {
      const matchesQuery = [
        product.name,
        product.description,
        product.category,
        product.weavePattern,
        product.origin,
      ].some((field) => String(field || '').toLowerCase().includes(normalizedQuery));
      const matchesCategory = !cat || product.category === cat;
      return matchesQuery && matchesCategory;
    });
  }, [cat, products, trimmedQuery]);

  useEffect(() => {
    function handleClick(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (query.trim()) params.set('q', query.trim());
    if (active !== 'all') params.set('category', active);
    router.push(`/products${params.toString() ? '?' + params.toString() : ''}`);
    setOpen(false);
  };

  const handleCategory = (id) => {
    setActive(id);
    const params = new URLSearchParams();
    if (query.trim()) params.set('q', query.trim());
    if (id !== 'all') params.set('category', id);
    router.push(`/products${params.toString() ? '?' + params.toString() : ''}`);
  };

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, delay: 1.2, ease: 'easeOut' }}
      className="hero-search-card relative max-w-2xl w-full mx-auto rounded-2xl p-5 sm:p-6"
    >
      <form onSubmit={handleSubmit}>
        <div className="relative mb-5">
          <svg
            className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gold/60"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
          <input
            type="text"
            value={query}
            onChange={(e) => { setQuery(e.target.value); setOpen(e.target.value.trim().length > 0); }}
            onFocus={() => { if (trimmedQuery) setOpen(true); }}
            placeholder="Search collections, weaves, or motifs..."
            className="hero-search-input w-full h-12 pl-12 pr-4 rounded-xl text-white placeholder-white/35 text-sm focus:outline-none transition-all duration-300"
          />
          <AnimatePresence>
            {open && trimmedQuery.length > 0 && (
              <motion.div
                key="search-dropdown"
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
                className="absolute top-full left-0 right-0 mt-2 rounded-xl overflow-hidden z-20 shadow-2xl border border-white/[0.08]"
                style={{
                  background: 'rgba(12, 12, 12, 0.97)',
                  backdropFilter: 'blur(20px)',
                  WebkitBackdropFilter: 'blur(20px)',
                }}
              >
                <div className="max-h-72 overflow-y-auto py-2">
                  {loading ? (
                    <p className="text-center py-6 text-xs text-white/30">Searching products...</p>
                  ) : results.length > 0 ? (
                    <>
                      {results.slice(0, 8).map(product => (
                        <Link
                          key={product.id}
                          href={`/products/${product.slug}`}
                          onClick={() => setOpen(false)}
                          className="flex items-center gap-3 px-4 py-2.5 hover:bg-white/[0.06] transition-colors group"
                        >
                          <div className="w-10 h-10 rounded-lg overflow-hidden flex-shrink-0 relative">
                            {product.image ? (
                              <Image src={product.image} alt={product.name} fill className="object-cover" sizes="40px" />
                            ) : (
                              <EmptyState message="No image" />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-white/90 group-hover:text-gold transition-colors truncate">
                              {product.name}
                            </p>
                            <p className="text-[10px] text-white/40 capitalize">{product.category}</p>
                          </div>
                          <span className="font-serif text-xs text-gold font-semibold flex-shrink-0">
                            {product.priceType === 'range' && product.priceMin && product.priceMax
                              ? `${formatCurrency(product.priceMin)} – ${formatCurrency(product.priceMax)}`
                              : formatCurrency(product.price)}
                          </span>
                        </Link>
                      ))}
                      {results.length > 8 && (
                        <button
                          type="button"
                          onClick={handleSubmit}
                          className="w-full text-center py-2.5 text-xs text-white/40 hover:text-gold transition-colors border-t border-white/[0.06]"
                        >
                          View all {results.length} results
                        </button>
                      )}
                    </>
                  ) : (
                    <div className="text-center py-6 px-4">
                      <p className="text-xs text-white/30">No products found.</p>
                      <button
                        type="button"
                        onClick={handleSubmit}
                        className="mt-2 text-[10px] text-gold/80 hover:text-gold transition-colors tracking-wider"
                      >
                        Search all collections
                      </button>
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </form>

      <div className="flex flex-wrap gap-2">
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => handleCategory(cat.id)}
            className={`px-4 py-2 rounded-lg text-xs font-medium tracking-wider uppercase transition-all duration-300 ${
              active === cat.id
                ? 'bg-gold-metallic text-onyx shadow-gold-glow'
                : 'bg-white/[0.04] text-white/50 hover:text-white/80 hover:bg-white/[0.08] border border-white/[0.06]'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>
    </motion.div>
  );
}
