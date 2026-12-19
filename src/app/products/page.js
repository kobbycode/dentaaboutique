'use client';

import { Suspense, useState, useMemo, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import Image from 'next/image';
import { useSearchParams } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { categories } from '@/data/products';
import EmptyState from '@/components/EmptyState';
import { loadCatalogClient, loadApprovedReviewStats, applyReviewStats } from '@/lib/catalogClient';
import { fadeInUp, staggerContainer } from '@/lib/animations';
import { formatCurrency } from '@/lib/currency';
import { getEffectiveUnitPrice } from '@/lib/pricing';
import { useCart } from '@/context/CartContext';
import { useWishlist } from '@/context/WishlistContext';
import RecentlyViewed from '@/components/RecentlyViewed';
import SkeletonProducts from '@/components/SkeletonProducts';

const STAR_SVG = (
  <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
  </svg>
);

function ProductImage({ product }) {
  const [isHovered, setIsHovered] = useState(false);
  const { addItem } = useCart();
  const { toggle: toggleWishlist, isWishlisted } = useWishlist();
  const wishlisted = isWishlisted(product.id || product.slug);
  const [added, setAdded] = useState(false);
  const palette = product.palette || ['#C0392B', '#D4AF37', '#1A1A2E'];

  const isOutOfStock = product.quantity != null && product.quantity !== '' && Number(product.quantity) <= 0;
  const isRangePrice = product.priceType === 'range' && product.priceMin != null && product.priceMax != null;

  function handleQuickAdd(e) {
    e.preventDefault();
    e.stopPropagation();
    if (isOutOfStock || isRangePrice) return;
    addItem({ ...product, price: getEffectiveUnitPrice(product), palette }, 'Standard', 1);
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  }

  return (
    <div
      className="relative overflow-hidden rounded-lg bg-white/[0.03]"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="aspect-[4/5] relative">
        {product.image ? (
          <Image
            src={product.image}
            alt={product.name}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-105"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          />
        ) : (
          <EmptyState message="No image" />
        )}

        {isOutOfStock ? (
          <div className="absolute top-2 left-2">
            <span className="px-1.5 py-0.5 rounded text-[7px] font-semibold tracking-wider uppercase bg-black/70 text-white/70 border border-white/10">Out of Stock</span>
          </div>
        ) : product.compareAt ? (
          <div className="absolute top-2 left-2">
            <span className="px-1.5 py-0.5 rounded text-[7px] font-semibold tracking-wider uppercase bg-red-500/80 text-white">Sale</span>
          </div>
        ) : null}

        <button
          onClick={e => { e.preventDefault(); e.stopPropagation(); toggleWishlist(product); }}
          className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/40 flex items-center justify-center transition-opacity duration-200 hover:bg-black/60"
          aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
        >
          <svg
            className={`w-3 h-3 transition-colors ${wishlisted ? 'text-gold' : 'text-white/50'}`}
            fill={wishlisted ? 'currentColor' : 'none'}
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={1.8}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
          </svg>
        </button>

        {isHovered && !isOutOfStock && !isRangePrice && (
          <motion.button
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            transition={{ duration: 0.2 }}
            onClick={handleQuickAdd}
            className={`absolute bottom-2 left-2 right-2 py-2 rounded text-[9px] font-semibold tracking-[0.15em] uppercase backdrop-blur-sm transition-all duration-200 ${
              added
                ? 'bg-green-500/90 text-white'
                : 'bg-white text-onyx hover:bg-gold'
            }`}
          >
            {added ? '✓ Added' : 'Add to Cart'}
          </motion.button>
        )}
      </div>
    </div>
  );
}

function ProductsContent() {
  const searchParams = useSearchParams();
  const urlCategory = searchParams.get('category') || 'all';
  const urlQuery = searchParams.get('q') || '';

  const [activeCategory, setActiveCategory] = useState(urlCategory);
  const [searchQuery, setSearchQuery] = useState(urlQuery);
  const [sort, setSort] = useState('featured');
  const [allProducts, setAllProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 12;

  useEffect(() => {
    async function loadProducts() {
      try {
        const [catalog, reviewStats] = await Promise.all([
          loadCatalogClient(),
          loadApprovedReviewStats(),
        ]);
        setAllProducts(applyReviewStats(catalog, reviewStats));
      } catch (e) {
        console.error('Error loading products:', e);
      }
      setLoading(false);
    }
    loadProducts();
  }, []);

  useEffect(() => {
    setActiveCategory(urlCategory);
    setSearchQuery(urlQuery);
  }, [urlCategory, urlQuery]);

  useEffect(() => {
    setCurrentPage(1);
  }, [activeCategory, searchQuery, sort]);

  useEffect(() => {
    requestAnimationFrame(() => window.scrollTo(0, 0));
  }, [currentPage]);

  const filtered = useMemo(() => {
    let result = activeCategory === 'all'
      ? [...allProducts]
      : allProducts.filter((p) => p.category === activeCategory);

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (p) =>
          (p.name || '').toLowerCase().includes(q) ||
          (p.description || '').toLowerCase().includes(q) ||
          (p.category || '').toLowerCase().includes(q) ||
          (p.weavePattern || '').toLowerCase().includes(q) ||
          (p.origin || '').toLowerCase().includes(q)
      );
    }

    switch (sort) {
      case 'price-asc':
        result.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        result.sort((a, b) => b.price - a.price);
        break;
      case 'rating':
        result.sort((a, b) => (b.rating || 0) - (a.rating || 0));
        break;
      case 'name':
        result.sort((a, b) => (a.name || '').localeCompare(b.name || ''));
        break;
      default:
        result.sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));
    }
    return result;
  }, [allProducts, activeCategory, searchQuery, sort]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / ITEMS_PER_PAGE));
  const paginated = filtered.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);

  const handleSearchChange = useCallback((e) => {
    setSearchQuery(e.target.value);
  }, []);

  return (
    <section className="pt-20 sm:pt-24 pb-16 sm:pb-20 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* ── Page Header ── */}
        <motion.div
          initial="hidden"
          animate="visible"
          variants={staggerContainer}
          className="mb-8 sm:mb-10"
        >
          <motion.h1
            variants={fadeInUp}
            className="text-xl sm:text-2xl lg:text-3xl font-medium text-white"
          >
            {searchQuery ? (
              <>Search: &ldquo;<span className="text-white/70">{searchQuery}</span>&rdquo;</>
            ) : (
              <>Shop</>
            )}
          </motion.h1>
        </motion.div>

        {/* ── Search + Filters ── */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-8">
          <div className="relative flex-1 max-w-xs">
            <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-white/20 pointer-events-none" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              placeholder="Search..."
              value={searchQuery}
              onChange={handleSearchChange}
              className="w-full bg-white/[0.04] border border-white/[0.06] text-white/70 text-sm rounded-lg pl-9 pr-8 py-2 focus:outline-none focus:border-white/20 focus:bg-white/[0.06] placeholder:text-white/15 transition-all"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-1.5 top-1/2 -translate-y-1/2 text-white/20 hover:text-white/40 transition-colors min-h-[36px] min-w-[36px] flex items-center justify-center"
              >
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            )}
          </div>

          <div className="flex items-center gap-3">
            <span className="text-[10px] text-white/25 tracking-wide whitespace-nowrap">
              {filtered.length} {filtered.length === 1 ? 'item' : 'items'}
            </span>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="bg-white/[0.04] border border-white/[0.06] text-white/45 text-[10px] rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-white/20 appearance-none cursor-pointer transition-all"
            >
              <option value="featured" className="bg-onyx">Featured</option>
              <option value="price-asc" className="bg-onyx">Low–High</option>
              <option value="price-desc" className="bg-onyx">High–Low</option>
              <option value="rating" className="bg-onyx">Top Rated</option>
              <option value="name" className="bg-onyx">A – Z</option>
            </select>
          </div>
        </div>

        {/* ── Category Pills ── */}
        <div className="flex gap-1.5 overflow-x-auto pb-3 mb-8 scrollbar-none">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`shrink-0 h-7 px-3 rounded-full text-[9px] font-medium tracking-[0.2em] uppercase transition-all duration-200 ${
                activeCategory === cat.id
                  ? 'bg-white/10 text-white border border-white/15'
                  : 'text-white/30 hover:text-white/55 border border-white/[0.06] hover:border-white/[0.12]'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* ── Products Grid ── */}
        <div
          key={activeCategory + sort + searchQuery}
          className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-5 animate-fade-in-up"
        >
          {paginated.map((product) => (
            <motion.div
              key={product.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: (paginated.indexOf(product) % 12) * 0.04 }}
            >
              <Link href={`/products/${product.slug || ''}`} className="group block">
                <article className="group cursor-pointer">
                  <ProductImage product={product} />

                  <div className="pt-2.5 pb-3">
                    <h3 className="text-sm font-medium text-white/80 leading-snug truncate group-hover:text-white transition-colors duration-200">
                      {product.name}
                    </h3>
                    <div className="flex items-center gap-1.5 mt-1">
                      <span className="text-xs font-medium text-gold-metallic">
                        {product.priceType === 'range' && product.priceMin && product.priceMax
                          ? `${formatCurrency(product.priceMin)} – ${formatCurrency(product.priceMax)}`
                          : formatCurrency(product.price)}
                      </span>
                      {product.compareAt && (
                        <span className="text-[10px] text-white/25 line-through">
                          {formatCurrency(product.compareAt)}
                        </span>
                      )}
                    </div>
                    {product.reviews > 0 && (
                      <div className="flex items-center gap-1 mt-1">
                        {[...Array(5)].map((_, i) => (
                          <span key={i} className={`${i < product.rating ? 'text-gold/60' : 'text-white/[0.07]'}`}>
                            {STAR_SVG}
                          </span>
                        ))}
                        <span className="text-[8px] text-white/20 ml-0.5">({product.reviews})</span>
                      </div>
                    )}
                  </div>
                </article>
              </Link>
            </motion.div>
          ))}
        </div>

        {/* ── Loading State ── */}
        {loading && <SkeletonProducts />}

        {/* ── Empty State ── */}
        {!loading && filtered.length === 0 && (
          <div className="text-center py-20">
            <p className="text-white/25 text-base font-light mb-1">No products found.</p>
            <p className="text-white/15 text-xs font-light">Try a different search term or category.</p>
          </div>
        )}

        {/* ── Pagination ── */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-1.5 mt-8 sm:mt-10">
            <button
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="px-2.5 py-1.5 rounded text-[11px] text-white/40 hover:text-white/70 disabled:opacity-25 disabled:cursor-not-allowed transition-colors"
            >
              Prev
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <button
                key={page}
                onClick={() => setCurrentPage(page)}
                className={`w-7 h-7 rounded text-[11px] font-medium transition-colors ${
                  page === currentPage
                    ? 'bg-white/10 text-white'
                    : 'text-white/40 hover:text-white/70'
                }`}
              >
                {page}
              </button>
            ))}
            <button
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="px-2.5 py-1.5 rounded text-[11px] text-white/40 hover:text-white/70 disabled:opacity-25 disabled:cursor-not-allowed transition-colors"
            >
              Next
            </button>
          </div>
        )}

        <RecentlyViewed />
      </div>
    </section>
  );
}

export default function ProductsPage() {
  return (
    <motion.main
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      <Navbar />
      <Suspense
        fallback={<SkeletonProducts />}
      >
        <ProductsContent />
      </Suspense>
      <Footer />
    </motion.main>
  );
}
