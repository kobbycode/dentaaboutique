'use client';

import { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import Image from 'next/image';
import Fuse from 'fuse.js';
import { categories } from '@/data/products';
import { loadCatalogClient, applyReviewStats, loadApprovedReviewStats } from '@/lib/catalogClient';
import { formatCurrency } from '@/lib/currency';
import EmptyState from './EmptyState';
import { useFocusTrap } from '@/hooks/useFocusTrap';

const quickCategories = categories.filter((category) => category.id !== 'all').slice(0, 5);


export default function SearchOverlay({ open, onClose, initialQuery = '' }) {
  const [query, setQuery] = useState(initialQuery);
  const [products, setProducts] = useState([]);
  const inputRef = useRef(null);
  const panelRef = useRef(null);
  useFocusTrap(panelRef, open);

  // Fuse.js instance — rebuilt when product list changes
  const fuse = useMemo(
    () =>
      new Fuse(products, {
        keys: [
          { name: 'name', weight: 0.5 },
          { name: 'category', weight: 0.2 },
          { name: 'description', weight: 0.15 },
          { name: 'weavePattern', weight: 0.1 },
          { name: 'origin', weight: 0.05 },
        ],
        threshold: 0.35,   // 0 = exact, 1 = match anything
        includeScore: true,
        minMatchCharLength: 2,
      }),
    [products]
  );

  const results = useMemo(() => {
    if (query.trim().length === 0) return [];
    return fuse.search(query).map((r) => r.item);
  }, [fuse, query]);

  const popularProducts = useMemo(
    () => [...products].sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0)).slice(0, 3),
    [products]
  );

  useEffect(() => {
    if (open) {
      setQuery(initialQuery);
      setTimeout(() => {
        if (inputRef.current) {
          inputRef.current.focus();
          const len = inputRef.current.value.length;
          inputRef.current.setSelectionRange(len, len);
        }
      }, 80);
    } else {
      setQuery('');
    }
  }, [open, initialQuery]);

  useEffect(() => {
    async function loadProducts() {
      try {
        const [catalog, reviewStats] = await Promise.all([
          loadCatalogClient(),
          loadApprovedReviewStats(),
        ]);
        setProducts(applyReviewStats(catalog, reviewStats));
      } catch (error) {
        console.error('Error loading search catalog:', error);
      }
    }

    loadProducts();
  }, []);

  useEffect(() => {
    function onKey(e) {
      if (e.key === 'Escape') onClose();
    }

    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/70 backdrop-blur-md z-[60]"
          />

          {/* Panel */}
          <motion.div
            ref={panelRef}
            initial={{ opacity: 0, y: -24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -16, scale: 0.97 }}
            transition={{ duration: 0.3, ease: [0.25, 0.4, 0.25, 1] }}
            role="dialog"
            aria-modal="true"
            aria-label="Product search"
            className="fixed top-[10vh] inset-x-0 z-[61] flex justify-center px-4"
          >
            <div className="w-full max-w-2xl glass-gold rounded-2xl overflow-hidden shadow-[0_32px_80px_rgba(0,0,0,0.6),0_0_0_1px_rgba(212,175,55,0.12)]">
              {/* Search input row */}
              <div className="flex items-center gap-4 px-5 py-4 border-b border-white/[0.07]">
                <svg className="w-5 h-5 text-gold flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <input
                  ref={inputRef}
                  id="search-input"
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                  placeholder="Search collections, patterns, occasions…"
                  aria-label="Search products"
                  aria-autocomplete="list"
                  aria-controls="search-results"
                  className="flex-1 bg-transparent text-white placeholder-white/30 text-sm focus:outline-none"
                />
                <kbd className="hidden sm:block px-2 py-1 rounded bg-white/[0.06] border border-white/[0.1] text-[10px] text-white/30 font-sans tracking-wider">
                  ESC
                </kbd>
              </div>

              <div id="search-results" className="max-h-[60vh] overflow-y-auto" role="listbox" aria-label="Search results">
                {/* Results */}
                {results.length > 0 ? (
                  <div className="p-3 space-y-1">
                    <p className="px-3 py-1 text-[9px] tracking-[0.3em] uppercase text-gold/50 font-medium">
                      Results
                    </p>
                    {results.map(product => (
                      <Link
                        key={product.id}
                        href={`/products/${product.slug}`}
                        onClick={onClose}
                        className="flex items-center gap-4 px-3 py-2.5 rounded-xl hover:bg-white/[0.05] transition-colors group"
                      >
                        <div className="w-12 h-12 rounded-lg overflow-hidden flex-shrink-0 relative">
                          {product.image ? (
                            <Image src={product.image} alt={product.name} fill className="object-cover" sizes="48px" />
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
                        <span className="font-serif text-sm text-gold font-semibold flex-shrink-0">
                          {product.priceType === 'range' && product.priceMin && product.priceMax
                            ? `${formatCurrency(product.priceMin)} – ${formatCurrency(product.priceMax)}`
                            : formatCurrency(product.price)}
                        </span>
                      </Link>
                    ))}
                  </div>
                ) : query.length === 0 ? (
                  /* Default state */
                  <div className="p-4 space-y-4">
                    <div>
                      <p className="px-3 py-1 text-[9px] tracking-[0.3em] uppercase text-gold/50 font-medium mb-2">
                        Browse by Collection
                      </p>
                      <div className="flex flex-wrap gap-2 px-3">
                        {quickCategories.map((cat) => (
                          <Link
                            key={cat.id}
                            href={`/products?category=${cat.id}`}
                            onClick={onClose}
                            className="px-3 py-1.5 rounded-full text-xs text-white/60 border border-white/[0.1] hover:border-gold/40 hover:text-gold transition-all"
                          >
                            {cat.label}
                          </Link>
                        ))}
                      </div>
                    </div>
                    <div className="border-t border-white/[0.05] pt-3">
                      <p className="px-3 py-1 text-[9px] tracking-[0.3em] uppercase text-gold/50 font-medium mb-2">
                        Popular
                      </p>
                      {popularProducts.map((product) => (
                        <Link
                          key={product.id}
                          href={`/products/${product.slug}`}
                          onClick={onClose}
                          className="flex items-center gap-4 px-3 py-2 rounded-xl hover:bg-white/[0.05] transition-colors group"
                        >
                          <div className="w-10 h-10 rounded-lg overflow-hidden flex-shrink-0 relative">
                            {product.image ? (
                              <Image src={product.image} alt={product.name} fill className="object-cover" sizes="40px" />
                            ) : (
                              <EmptyState message="No image" />
                            )}
                          </div>
                          <p className="text-sm text-white/70 group-hover:text-gold transition-colors truncate flex-1">
                            {product.name}
                          </p>
                          <span className="text-xs text-white/30 font-serif">
                            {product.priceType === 'range' && product.priceMin && product.priceMax
                              ? `${formatCurrency(product.priceMin)} – ${formatCurrency(product.priceMax)}`
                              : formatCurrency(product.price)}
                          </span>
                        </Link>
                      ))}
                    </div>
                  </div>
                ) : (
                  /* No results */
                  <div className="py-12 text-center">
                    <p className="text-white/30 text-sm">No results for &ldquo;{query}&rdquo;</p>
                    <Link href="/products" onClick={onClose} className="inline-block mt-3 text-xs text-gold hover:text-gold-light transition-colors tracking-wider">
                      Browse all collections →
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
