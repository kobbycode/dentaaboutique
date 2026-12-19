'use client';

import { useState, useRef, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import Image from 'next/image';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import EmptyState from '@/components/EmptyState';
import ImageLightbox from '@/components/ImageLightbox';
import SizeGuideModal from '@/components/SizeGuideModal';
import { sizes } from '@/data/products';
import { REVIEW_STATUS_APPROVED } from '@/lib/status';
import { useCart } from '@/context/CartContext';
import { useWishlist } from '@/context/WishlistContext';
import { fadeInUp, slideInLeft, slideInRight } from '@/lib/animations';
import { doc, getDoc, collection, getDocs, addDoc, query, where, orderBy } from 'firebase/firestore';
import { getFirebaseDb } from '@/lib/firebaseClient';
import { formatCurrency } from '@/lib/currency';
import { getEffectiveUnitPrice } from '@/lib/pricing';
import { useAuth } from '@/context/AuthContext';
import { loadCatalogClient, loadApprovedReviewStats, applyReviewStats } from '@/lib/catalogClient';
import { ProductJsonLd } from '@/components/JsonLd';
import { addRecentlyViewed } from '@/lib/recentlyViewed';
import ProductRecommendations from '@/components/ProductRecommendations';
import { useSiteConfig } from '@/lib/siteConfig';
import { buildProductWhatsAppMessage, buildWhatsAppUrl } from '@/lib/whatsapp';



function StarRating({ rating, onRate, interactive = false }) {
  const [hovered, setHovered] = useState(0);
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map(star => (
        <button
          key={star}
          type={interactive ? 'button' : undefined}
          onClick={interactive ? () => onRate(star) : undefined}
          onMouseEnter={interactive ? () => setHovered(star) : undefined}
          onMouseLeave={interactive ? () => setHovered(0) : undefined}
          className={`${interactive ? 'cursor-pointer' : 'cursor-default pointer-events-none'}`}
          aria-label={interactive ? `Rate ${star} stars` : undefined}
        >
          <svg
            className={`w-4 h-4 transition-colors duration-150 ${
              star <= (hovered || rating) ? 'text-gold' : 'text-white/10'
            }`}
            fill="currentColor"
            viewBox="0 0 20 20"
          >
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
          </svg>
        </button>
      ))}
    </div>
  );
}

export default function ProductDetailClient({ product: initialProduct }) {
  const [product, setProduct] = useState(initialProduct);
  const [deleted, setDeleted] = useState(false);
  const { addItem } = useCart();
  const { toggle: toggleWishlist, isWishlisted } = useWishlist();
  const wishlisted = isWishlisted(product.id);

  const [selectedSize, setSelectedSize] = useState(sizes[1]);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [stickyVisible, setStickyVisible] = useState(false);
  const ctaRef = useRef(null);

  const [copied, setCopied] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(null);

  // Reviews state
  const [reviews, setReviews] = useState([]);
  const [reviewForm, setReviewForm] = useState({ rating: 5, text: '' });
  const [reviewSubmitted, setReviewSubmitted] = useState(false);
  const { user, hydrated } = useAuth();
  const { config: siteConfig } = useSiteConfig();

  const [catalogProducts, setCatalogProducts] = useState([]);

  const allRelated = useMemo(() => {
    return catalogProducts
      .filter(p => p.category === product.category && String(p.id) !== String(product.id))
      .slice(0, 3);
  }, [catalogProducts, product]);

  const related = allRelated;
  const [activeImage, setActiveImage] = useState(null);

  useEffect(() => {
    if (product) {
      setActiveImage(product.images && product.images.length > 0 ? product.images[0] : (product.image || null));
    }
  }, [product]);

  const imgSrc = activeImage || product.image || null;

  useEffect(() => {
    setProduct(initialProduct);

    async function loadReviews() {
      try {
        const db = getFirebaseDb();
        const productId = String(initialProduct.id);
        const q = query(collection(db, 'reviews'), where('productId', '==', productId), orderBy('createdAt', 'desc'));
        const snap = await getDocs(q);
        const approvedReviews = snap.docs
          .map(d => ({ id: d.id, ...d.data() }))
          .filter(d => !d._deleted)
          .filter((review) => (review.status || REVIEW_STATUS_APPROVED) === REVIEW_STATUS_APPROVED)
          .map((review) => ({
            id: review.id,
            name: review.name,
            rating: review.rating,
            date: review.date,
            text: review.text,
          }));

        if (approvedReviews.length > 0) {
          setReviews(approvedReviews);
        } else {
          setReviews([]);
        }
      } catch (e) {
        console.error('Error loading reviews:', e);
      }
    }
    loadReviews();

    async function loadRelatedProducts() {
      try {
        const [catalog, reviewStats] = await Promise.all([
          loadCatalogClient(),
          loadApprovedReviewStats(),
        ]);
        setCatalogProducts(applyReviewStats(catalog, reviewStats));
      } catch (e) {
        console.error('Error loading related products:', e);
      }
    }
    loadRelatedProducts();

    async function loadOverrides() {
      try {
        const db = getFirebaseDb();
        if (initialProduct._cms) {
          const docRef = doc(db, 'cms_products', String(initialProduct.id).replace('cms_', ''));
          const docSnap = await getDoc(docRef);
          if (docSnap.exists()) {
            if (docSnap.data()._deleted) { setDeleted(true); return; }
            setProduct({ id: initialProduct.id, _cms: true, ...docSnap.data() });
          }
        } else {
          const docRef = doc(db, 'product_overrides', String(initialProduct.id));
          const docSnap = await getDoc(docRef);
          if (docSnap.exists()) {
            if (docSnap.data()._deleted) { setDeleted(true); return; }
            setProduct(prev => ({ ...prev, ...docSnap.data() }));
          }
        }
      } catch (e) {
        console.error('Error loading product updates:', e);
      }
    }
    loadOverrides();
  }, [initialProduct]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => setStickyVisible(!entry.isIntersecting),
      { threshold: 0 }
    );
    if (ctaRef.current) observer.observe(ctaRef.current);
    return () => observer.disconnect();
  }, []);

  const maxStock = product.quantity != null && product.quantity !== '' && Number.isFinite(Number(product.quantity))
    ? Math.max(0, Math.floor(Number(product.quantity)))
    : null;
  const isOutOfStock = maxStock !== null && maxStock <= 0;
  const effectivePrice = getEffectiveUnitPrice(product);

  const handleAdd = () => {
    if (isOutOfStock) return;
    addItem(
      {
        id: product.id,
        name: product.name,
        price: effectivePrice,
        slug: product.slug,
        palette: product.palette,
        category: product.category,
        quantity: maxStock,
        image: imgSrc || product.image || product.images?.[0] || null,
      },
      selectedSize,
      qty
    );
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  const handleShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({ title: product.name, text: product.description, url: window.location.href });
      } else {
        await navigator.clipboard.writeText(window.location.href);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    } catch (e) { console.error('Share error:', e); }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!user || !reviewForm.text.trim()) return;
    const newReview = {
      productId: String(product.id),
      name: user.name || user.email || 'Anonymous',
      rating: reviewForm.rating,
      date: new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
      text: reviewForm.text,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };
    try {
      const db = getFirebaseDb();
      await addDoc(collection(db, 'reviews'), newReview);
    } catch (e) {
      console.error('Error submitting review:', e);
    }
    setReviewForm({ rating: 5, text: '' });
    setReviewSubmitted(true);
    setTimeout(() => setReviewSubmitted(false), 3000);
  };

  const discount = product.compareAt ? Math.round((1 - product.price / product.compareAt) * 100) : 0;
  const avgRating = reviews.length ? Math.round(reviews.reduce((a, r) => a + r.rating, 0) / reviews.length) : product.rating;

  useEffect(() => {
    addRecentlyViewed(product);
  }, [product]);

  if (deleted) {
    return (
      <motion.main initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <Navbar />
        <section className="pt-28 sm:pt-32 pb-20 px-4 sm:px-6 lg:px-12 min-h-screen">
          <div className="max-w-7xl mx-auto">
            <div className="glass rounded-2xl p-12 text-center border border-white/[0.06]">
              <div className="w-16 h-16 rounded-full bg-red-500/10 text-red-400 flex items-center justify-center mx-auto mb-4 border border-red-500/20">
                <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                </svg>
              </div>
              <h2 className="font-serif text-xl font-bold text-white mb-2">Product Unavailable</h2>
              <p className="text-white/40 text-sm font-light mb-6">This product has been removed from our collection.</p>
              <Link href="/products" className="btn-gold px-6 py-2.5 rounded-xl text-xs tracking-wider inline-block">Browse Collection</Link>
            </div>
          </div>
        </section>
        <Footer />
      </motion.main>
    );
  }

  return (
    <>
      <ProductJsonLd
        product={product}
        siteName="Dentaa's Heritage Boutique"
        url={typeof window !== 'undefined' ? window.location.href : ''}
      />
      <motion.main initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <Navbar />

        <section className="pt-28 sm:pt-32 pb-20 px-4 sm:px-6 lg:px-12 min-h-screen">
          <div className="max-w-7xl mx-auto">
            {copied && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="mb-4 px-4 py-2 rounded-xl bg-green-500/10 border border-green-500/20 text-green-400 text-sm inline-flex items-center gap-2"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
                Link copied!
              </motion.div>
            )}

            {/* Breadcrumb */}
            <nav className="flex items-center gap-1.5 text-[10px] text-white/25 mb-6 flex-wrap">
              <Link href="/" className="hover:text-white/50 transition-colors">Home</Link>
              <span className="text-white/15">/</span>
              <Link href="/products" className="hover:text-white/50 transition-colors">Products</Link>
              <span className="text-white/15">/</span>
              <span className="text-white/35 truncate max-w-[160px]">{product.name}</span>
            </nav>

            {/* Main grid */}
            <div className="grid lg:grid-cols-2 gap-8 lg:gap-16">
              {/* IMAGE */}
              <motion.div initial="hidden" animate="visible" variants={slideInLeft}>
                <div className="rounded-lg sm:rounded-xl overflow-hidden lg:sticky lg:top-32 bg-white/[0.02] lg:max-w-lg xl:max-w-xl lg:mx-auto">
                  <div
                    className="aspect-[4/5] relative overflow-hidden cursor-zoom-in"
                    onClick={() => imgSrc && setLightboxOpen(true)}
                    role="button"
                    aria-label="Enlarge image"
                    tabIndex={0}
                    onKeyDown={(e) => e.key === 'Enter' && imgSrc && setLightboxOpen(true)}
                  >
                    {imgSrc ? (
                      <Image src={imgSrc} alt={product.name} fill className="object-cover hover:scale-[1.02] transition-transform duration-700" sizes="(max-width: 1024px) 100vw, 50vw" priority />
                    ) : (
                      <EmptyState message="No product image available" />
                    )}

                    {imgSrc && (
                      <div className="absolute top-3 right-3 w-7 h-7 rounded-full bg-black/30 backdrop-blur-sm border border-white/[0.06] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                        <svg className="w-3.5 h-3.5 text-white/60" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7" />
                        </svg>
                      </div>
                    )}

                    <div className="absolute top-3 left-3 flex gap-2">
                      <span className="px-2 py-0.5 rounded text-[8px] font-medium tracking-widest uppercase bg-black/40 backdrop-blur-sm border border-white/[0.06] text-white/60">
                        {product.category}
                      </span>
                      {discount > 0 && (
                        <span className="px-2 py-0.5 rounded text-[8px] font-semibold bg-red-500/70 text-white">
                          -{discount}%
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Gallery thumbnails */}
                {product.images && product.images.length > 1 && (
                  <div className="flex gap-2 mt-3 overflow-x-auto pb-1 scrollbar-none">
                    {product.images.map((url, index) => (
                      <button
                        key={url}
                        type="button"
                        onClick={() => setActiveImage(url)}
                        className={`w-14 h-16 sm:w-16 sm:h-20 rounded-lg overflow-hidden relative border transition-all duration-200 flex-shrink-0 ${
                          imgSrc === url
                            ? 'border-white/30 brightness-100'
                            : 'border-white/[0.06] brightness-75 hover:brightness-90 hover:border-white/15'
                        }`}
                        aria-label={`View picture ${index + 1}`}
                      >
                        <Image src={url} alt={`${product.name} view ${index + 1}`} fill className="object-cover" sizes="64px" />
                      </button>
                    ))}
                  </div>
                )}
              </motion.div>

              {/* DETAILS */}
              <motion.div initial="hidden" animate="visible" variants={slideInRight} className="flex flex-col">
                <span className="text-[9px] tracking-[0.3em] uppercase text-white/30 mb-2">
                  {product.category?.replace(/-/g, ' ')}
                </span>

                <h1 className="font-serif text-xl sm:text-2xl lg:text-3xl font-medium text-white leading-snug mb-3">
                  {product.name}
                </h1>

                <div className="flex items-center flex-wrap gap-3 mb-4">
                  <span className="font-serif text-xl sm:text-2xl font-medium text-gold-metallic">
                    {product.priceType === 'range' && product.priceMin && product.priceMax
                      ? `${formatCurrency(product.priceMin)} – ${formatCurrency(product.priceMax)}`
                      : formatCurrency(product.price)}
                  </span>
                  {product.compareAt && (
                    <span className="text-sm text-white/25 line-through">{formatCurrency(product.compareAt)}</span>
                  )}
                </div>

                {reviews.length > 0 && (
                  <div className="flex items-center gap-2 mb-5">
                    <StarRating rating={avgRating} />
                    <span className="text-sm text-white/45">
                      {avgRating}.0 <span className="text-white/20">({reviews.length} {reviews.length === 1 ? 'review' : 'reviews'})</span>
                    </span>
                  </div>
                )}

                <p className="text-white/50 text-sm leading-relaxed mb-6 border-l border-white/10 pl-4">
                  {product.description}
                </p>

                <div className="space-y-5 mb-8">
                  {/* Size selector */}
                  <div>
                    <div className="flex items-center justify-between mb-2.5">
                      <label className="text-[9px] tracking-[0.2em] uppercase text-white/35">Size</label>
                      <button onClick={() => setSizeGuideOpen(true)} className="text-[9px] tracking-wider uppercase text-white/30 hover:text-white/60 transition-colors underline underline-offset-2">
                        Size Guide
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {sizes.map((size) => (
                        <button
                          key={size}
                          onClick={() => setSelectedSize(size)}
                          className={`px-3.5 py-1.5 rounded-lg text-[10px] font-medium tracking-wider transition-all duration-200 ${
                            selectedSize === size
                              ? 'bg-white/12 text-white border border-white/20'
                              : 'bg-white/[0.04] text-white/40 hover:text-white/70 border border-white/[0.06] hover:border-white/[0.15]'
                          }`}
                        >
                          {size}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* CTA */}
                  <div ref={ctaRef} className="flex flex-col gap-2.5">
                    <div className="flex items-center gap-3">
                      <div className="flex items-center rounded-lg border border-white/[0.08]">
                        <button onClick={() => setQty(Math.max(1, qty - 1))} disabled={isOutOfStock} className="px-2.5 py-2 text-white/40 hover:text-white/70 transition-colors disabled:opacity-30">
                          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M20 12H4" /></svg>
                        </button>
                        <span className="w-7 text-center text-sm text-white/70">{isOutOfStock ? 0 : qty}</span>
                        <button
                          onClick={() => setQty(maxStock != null ? Math.min(maxStock, qty + 1) : qty + 1)}
                          disabled={isOutOfStock || (maxStock != null && qty >= maxStock)}
                          className="px-2.5 py-2 text-white/40 hover:text-white/70 transition-colors disabled:opacity-30"
                        >
                          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M12 4v16m8-8H4" /></svg>
                        </button>
                      </div>

                      <motion.button
                        onClick={handleAdd}
                        disabled={isOutOfStock}
                        whileTap={isOutOfStock ? undefined : { scale: 0.97 }}
                        className="flex-1 py-2.5 rounded-lg text-[10px] tracking-[0.2em] font-semibold uppercase bg-gold/90 text-onyx hover:bg-gold transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed"
                      >
                        {isOutOfStock ? 'Out of Stock' : added ? '✓ Added to Cart' : 'Add to Cart'}
                      </motion.button>

                      <button
                        onClick={() => toggleWishlist(product)}
                        className={`p-2.5 rounded-lg border transition-all duration-200 ${
                          wishlisted ? 'border-white/20 bg-white/10 text-white' : 'border-white/[0.08] text-white/35 hover:text-white/70 hover:border-white/20'
                        }`}
                        aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
                      >
                        <svg className={`w-3.5 h-3.5 transition-colors`} fill={wishlisted ? 'currentColor' : 'none'} viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                        </svg>
                      </button>

                      <button
                        onClick={handleShare}
                        className="p-2.5 rounded-lg border border-white/[0.08] text-white/35 hover:text-white/70 hover:border-white/20 transition-all"
                        aria-label="Share product"
                      >
                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                        </svg>
                      </button>
                    </div>

                    <a
                      href={buildWhatsAppUrl(
                        siteConfig.contact.whatsapp,
                        buildProductWhatsAppMessage({ product, size: selectedSize, qty, image: imgSrc })
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full py-2.5 rounded-lg text-[10px] tracking-[0.2em] font-semibold uppercase flex items-center justify-center gap-2 bg-[#25D366]/10 border border-[#25D366]/30 text-[#25D366] hover:bg-[#25D366]/20 transition-all"
                    >
                      <svg className="w-3.5 h-3.5 flex-shrink-0" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                      </svg>
                      <span>Inquire on WhatsApp · Pay on Delivery</span>
                    </a>
                  </div>
                </div>

                {/* Product info card */}
                <div className="border-t border-white/[0.06] pt-5 space-y-3 mb-8">
                  <div className="flex items-center gap-3">
                    <svg className="w-3.5 h-3.5 text-white/30 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
                    </svg>
                    <span className="text-xs text-white/40">Est. delivery: {product.estimatedDelivery}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <svg className="w-3.5 h-3.5 text-white/30 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0zM15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    <span className="text-xs text-white/40">Origin: {product.origin}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <svg className={`w-3.5 h-3.5 flex-shrink-0 ${product.inStock ? 'text-green-400/60' : 'text-amber-400/60'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d={product.inStock ? "M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" : "M12 9v2m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"} />
                    </svg>
                    <span className={`text-xs ${isOutOfStock ? 'text-red-400/80' : product.inStock ? 'text-green-400/60' : 'text-amber-400/60'}`}>
                      {isOutOfStock
                        ? 'Out of Stock'
                        : product.inStock
                          ? (maxStock != null ? `In Stock (${maxStock} left)` : 'In Stock')
                          : 'Made to Order — 6–8 weeks'}
                    </span>
                  </div>
                </div>

                {/* Details */}
                <div className="border-t border-white/[0.06] pt-5">
                  <h3 className="text-[9px] tracking-[0.2em] uppercase text-white/30 mb-3">Details</h3>
                  <ul className="space-y-2">
                    {product.details.map((detail, i) => (
                      <li key={i} className="flex items-start gap-2.5 text-sm">
                        <span className="w-0.5 h-0.5 rounded-full bg-white/30 mt-2.5 flex-shrink-0" />
                        <span className="text-xs text-white/45">{detail}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Heritage storytelling */}
                <div className="border-t border-white/[0.06] pt-5 mt-5">
                  <div className="flex items-start gap-3 p-3 rounded-lg bg-white/[0.03] border border-white/[0.04]">
                    <svg className="w-4 h-4 text-white/30 mt-0.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9.53 16.122a3 3 0 00-5.78 1.128 2.25 2.25 0 01-2.4 2.245 4.5 4.5 0 008.4-2.245c0-.399-.078-.78-.22-1.128zm0 0a15.998 15.998 0 003.388-1.62m-5.043-.025a15.994 15.994 0 011.622-3.395m3.42 3.42a15.995 15.995 0 004.764-4.648l3.876-5.814a1.151 1.151 0 00-1.597-1.597L14.146 6.32a15.996 15.996 0 00-4.649 4.763m3.42 3.42a6.776 6.776 0 00-3.42-3.42" />
                    </svg>
                    <div>
                      <p className="text-[11px] font-medium text-white/50 mb-0.5">Handcrafted Heritage</p>
                      <p className="text-[10px] text-white/30 leading-relaxed">Each piece is handwoven by master artisans using traditional strip-weave techniques passed down through generations. Your purchase supports Ghanaian weaving communities.</p>
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>

            {/* ─── REVIEWS SECTION ─── */}
            <section className="mt-16 sm:mt-20">
              <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 mb-6">
                <div>
                  <span className="text-[9px] tracking-[0.3em] uppercase text-white/25 block mb-1.5">
                    Collector Voices
                  </span>
                  <h2 className="font-serif text-xl sm:text-2xl font-medium text-white">
                    {reviews.length > 0 ? (
                      <>Reviews <span className="text-white/30">({reviews.length})</span></>
                    ) : (
                      'Reviews'
                    )}
                  </h2>
                </div>
                {reviews.length > 0 && (
                  <div className="flex items-center gap-2">
                    <StarRating rating={avgRating} />
                    <span className="text-white/40 text-xs">{avgRating}.0 average</span>
                  </div>
                )}
              </div>

              {reviews.length === 0 && (
                <div className="py-10 text-center border border-white/[0.06] rounded-lg bg-white/[0.02]">
                  <p className="text-white/30 text-sm font-light">Be the first to share your experience.</p>
                  <p className="text-white/15 text-[11px] mt-1">Your review helps fellow collectors discover exceptional craftsmanship.</p>
                </div>
              )}

              {/* Review list */}
              <AnimatePresence mode="popLayout">
                {reviews.length > 0 && (
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 mb-8">
                    {reviews.map((review) => (
                      <motion.div
                        key={review.id}
                        layout
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="p-4 rounded-lg bg-white/[0.03] border border-white/[0.06]"
                      >
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <p className="text-sm font-medium text-white/70">{review.name}</p>
                            <p className="text-[9px] text-white/25 mt-0.5">{review.date}</p>
                          </div>
                          <StarRating rating={review.rating} />
                        </div>
                        <p className="text-white/45 text-xs font-light leading-relaxed">{review.text}</p>
                      </motion.div>
                    ))}
                  </div>
                )}
              </AnimatePresence>

              {/* Write a review form */}
              <div className="p-5 rounded-lg bg-white/[0.03] border border-white/[0.06] max-w-xl">
                <h3 className="font-serif text-base font-medium text-white mb-3">
                  Share Your Experience
                </h3>

                <AnimatePresence mode="wait">
                  {reviewSubmitted ? (
                    <motion.div
                      key="success"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="flex items-center gap-3 py-4"
                    >
                      <div className="w-8 h-8 rounded-full bg-green-500/15 flex items-center justify-center">
                        <svg className="w-4 h-4 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7"/></svg>
                      </div>
                      <p className="text-white/50 text-xs">Thank you! Your review has been submitted for approval.</p>
                    </motion.div>
                  ) : !hydrated ? (
                    <div className="py-3 text-white/35 text-xs">Loading...</div>
                  ) : !user ? (
                    <div className="py-5 text-center">
                      <p className="text-white/40 text-xs mb-3">Please sign in to share your experience.</p>
                      <Link href="/login" className="px-5 py-2 rounded-lg text-[10px] tracking-[0.18em] uppercase font-semibold bg-white/10 text-white hover:bg-white/15 transition-all inline-block">
                        Sign In
                      </Link>
                    </div>
                  ) : (
                    <motion.form key="form" onSubmit={handleReviewSubmit} className="space-y-3">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs text-white/50">Reviewing as</span>
                        <span className="text-xs font-medium text-white/70">{user.name || user.email}</span>
                      </div>
                      <div>
                        <label className="text-[9px] tracking-[0.2em] uppercase text-white/25 mb-1.5 block">Your Rating</label>
                        <StarRating
                          rating={reviewForm.rating}
                          interactive
                          onRate={(r) => setReviewForm(f => ({ ...f, rating: r }))}
                        />
                      </div>
                      <div>
                        <label className="text-[9px] tracking-[0.2em] uppercase text-white/25 mb-1.5 block">Review</label>
                        <textarea
                          required
                          value={reviewForm.text}
                          onChange={e => setReviewForm(f => ({ ...f, text: e.target.value }))}
                          rows={3}
                          placeholder="Tell us about your experience..."
                          className="w-full px-3 py-2.5 rounded-lg bg-white/[0.04] border border-white/[0.06] text-white text-xs placeholder-white/20 focus:outline-none focus:border-white/15 transition-all resize-none"
                        />
                      </div>
                      <button type="submit" className="px-5 py-2 rounded-lg text-[10px] tracking-[0.18em] uppercase font-semibold bg-gold/90 text-onyx hover:bg-gold transition-all">
                        Post Review
                      </button>
                    </motion.form>
                  )}
                </AnimatePresence>
              </div>
            </section>

            {/* Related products */}
            {related.length > 0 && (
              <section className="mt-12 sm:mt-16">
                <h2 className="font-serif text-xl sm:text-2xl font-medium text-white mb-5">
                  Complete the <span className="text-white/50">Collection</span>
                </h2>
                <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
                  {related.map((r) => (
                    <Link key={r.id} href={`/products/${r.slug || r.id}`} className="group">
                      <div className="rounded-lg overflow-hidden mb-2 bg-white/[0.03]">
                        <div className="aspect-[4/5] relative overflow-hidden">
                          {r.image ? (
                            <Image src={r.image} alt={r.name} fill className="object-cover transition-transform duration-500 group-hover:scale-105" sizes="(max-width: 640px) 50vw, 33vw" />
                          ) : (
                            <EmptyState message="No image" />
                          )}
                          <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                          <div className="absolute bottom-2 left-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                            <p className="text-[10px] text-white/70 truncate">{r.name}</p>
                          </div>
                        </div>
                      </div>
                      <p className="text-xs text-white/60 truncate group-hover:text-white transition-colors">{r.name}</p>
                      <p className="text-xs text-white/40 font-medium mt-0.5">{formatCurrency(r.price)}</p>
                    </Link>
                  ))}
                </div>
              </section>
            )}

            <ProductRecommendations currentProductId={product.id} category={product.category} />
          </div>
        </section>

        <Footer />
      </motion.main>

      <ImageLightbox src={imgSrc || ''} alt={product.name} open={lightboxOpen} onClose={() => setLightboxOpen(false)} />
      <SizeGuideModal open={sizeGuideOpen} onClose={() => setSizeGuideOpen(false)} />

      {/* Sticky add-to-cart */}
      <AnimatePresence>
        {stickyVisible && (
          <motion.div
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 80, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.25, 0.4, 0.25, 1] }}
            className="fixed bottom-0 left-0 right-0 z-50 px-3 sm:px-4 pb-3 sm:pb-4 pt-2 sm:pt-3"
            style={{ background: 'rgba(10,10,10,0.95)', backdropFilter: 'blur(20px)', borderTop: '1px solid rgba(255,255,255,0.06)' }}
          >
            <div className="max-w-2xl mx-auto flex items-center gap-3">
              {imgSrc ? (
                <div className="w-8 h-10 sm:w-10 sm:h-12 rounded-lg overflow-hidden flex-shrink-0 relative">
                  <Image src={imgSrc} alt={product.name} fill className="object-cover" sizes="40px" />
                </div>
              ) : (
                <EmptyState message="No image" className="w-8 h-10 sm:w-10 sm:h-12" />
              )}
              <div className="flex-1 min-w-0">
                <p className="text-white text-xs sm:text-sm font-medium truncate">{product.name}</p>
                <p className="text-white/50 text-xs sm:text-sm">
                  {product.priceType === 'range' && product.priceMin && product.priceMax
                    ? `${formatCurrency(product.priceMin)} – ${formatCurrency(product.priceMax)}`
                    : formatCurrency(product.price)}
                </p>
              </div>
              <motion.button
                onClick={handleAdd}
                disabled={isOutOfStock}
                whileTap={isOutOfStock ? undefined : { scale: 0.97 }}
                className={`px-4 sm:px-5 py-2 sm:py-2.5 rounded-lg text-[10px] tracking-[0.15em] font-semibold uppercase bg-gold/90 text-onyx hover:bg-gold transition-all flex-shrink-0 disabled:opacity-40 disabled:cursor-not-allowed ${added ? 'opacity-70' : ''}`}
              >
                {isOutOfStock ? 'Out of Stock' : added ? '✓ Added' : 'Add to Cart'}
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
