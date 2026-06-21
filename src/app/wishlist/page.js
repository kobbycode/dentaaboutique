'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import Image from 'next/image';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import KenteSwatch from '@/components/KenteSwatch';
import { useWishlist } from '@/context/WishlistContext';
import { useCart } from '@/context/CartContext';
import { formatCurrency } from '@/lib/currency';
import { DEFAULT_PALETTE } from '@/lib/theme';
import { staggerContainer, fadeInUp } from '@/lib/animations';

export default function WishlistPage() {
  const { items, removeItem } = useWishlist();
  const { addItem } = useCart();
  const [added, setAdded] = useState({});

  function handleAdd(product) {
    addItem({ ...product }, 'M (6 yards)', 1);
    setAdded(prev => ({ ...prev, [product.id]: true }));
    setTimeout(() => setAdded(prev => ({ ...prev, [product.id]: false })), 1800);
  }

  return (
    <motion.main initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <Navbar />
      <section className="pt-36 pb-20 px-4 sm:px-6 lg:px-12 min-h-screen">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <motion.div
            initial="hidden"
            animate="visible"
            variants={staggerContainer}
            className="mb-12"
          >
            <motion.span variants={fadeInUp} className="text-[10px] tracking-[0.3em] uppercase text-gold/60 block mb-3">
              My Wishlist
            </motion.span>
            <motion.h1 variants={fadeInUp} className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-white">
              Saved <span className="text-gold-metallic">Pieces</span>
              <span className="text-lg text-white/30 font-sans font-normal ml-3">({items.length})</span>
            </motion.h1>
          </motion.div>

          {/* Empty state */}
          {items.length === 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center py-24"
            >
              <div className="w-20 h-20 rounded-full bg-white/[0.04] border border-white/[0.08] mx-auto mb-6 flex items-center justify-center">
                <svg className="w-9 h-9 text-white/20" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                </svg>
              </div>
              <h2 className="font-serif text-2xl font-semibold text-white/60 mb-3">No saved pieces yet</h2>
              <p className="text-white/30 text-sm mb-8 max-w-xs mx-auto">Tap the heart on any product to save it here for later.</p>
              <Link href="/products" className="btn-gold inline-block px-8 py-3.5 rounded-xl text-xs tracking-[0.2em]">
                Browse Collection
              </Link>
            </motion.div>
          )}

          {/* Grid */}
          {items.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              <AnimatePresence mode="popLayout">
                {items.map((product) => (
                  <motion.div
                    key={product.id}
                    layout
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.85, transition: { duration: 0.2 } }}
                    className="group"
                  >
                    <div className="neumorph-lg rounded-2xl overflow-hidden">
                      {/* Image */}
                      <Link href={`/products/${product.slug || product.id}`}>
                        <div className="aspect-[3/4] relative overflow-hidden">
                          {product.image ? (
                            <Image
                              src={product.image}
                              alt={product.name}
                              fill
                              className="object-cover transition-transform duration-500 group-hover:scale-105"
                              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                            />
                          ) : (
                            <div className="absolute inset-0">
                              <KenteSwatch palette={product.palette || ['#C0392B', '#D4AF37', '#1A1A2E']} />
                            </div>
                          )}
                          <div className="absolute inset-0 bg-gradient-to-t from-onyx/80 via-transparent to-transparent" />
                          <div className="absolute top-3 left-3">
                            <span className="px-2.5 py-1 rounded-full text-[9px] tracking-widest uppercase bg-white/[0.08] backdrop-blur-md border border-white/10 text-gold">
                              {product.category}
                            </span>
                          </div>
                        </div>
                      </Link>

                      {/* Info + actions */}
                      <div className="p-4 space-y-3">
                        <div>
                          <h3 className="font-serif text-sm font-semibold text-white group-hover:text-gold transition-colors line-clamp-1">
                            {product.name}
                          </h3>
                          <span className="font-serif text-sm font-bold text-gold-metallic">
                            {product.priceType === 'range' && product.priceMin && product.priceMax
                              ? `${formatCurrency(product.priceMin)} – ${formatCurrency(product.priceMax)}`
                              : formatCurrency(product.price)}
                          </span>
                        </div>

                        <div className="flex gap-2">
                          <button
                            onClick={() => handleAdd(product)}
                            className={`flex-1 py-2.5 rounded-xl text-[11px] font-semibold tracking-[0.15em] uppercase transition-all duration-200 ${
                              added[product.id]
                                ? 'bg-green-500/80 text-white'
                                : 'btn-gold'
                            }`}
                          >
                            {added[product.id] ? '✓ Added' : 'Add to Cart'}
                          </button>
                          <button
                            onClick={() => removeItem(product.id)}
                            className="p-2.5 rounded-xl border border-white/[0.08] text-white/30 hover:text-red-400 hover:border-red-400/30 transition-all"
                            aria-label="Remove from wishlist"
                          >
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </button>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}

          {/* Bottom CTA if items exist */}
          {items.length > 0 && (
            <div className="mt-12 flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Link href="/products" className="text-xs tracking-[0.2em] uppercase text-white/40 hover:text-gold transition-colors">
                Continue Shopping
              </Link>
              <span className="hidden sm:block text-white/20">·</span>
              <Link href="/cart" className="btn-gold px-8 py-3 rounded-xl text-xs tracking-[0.2em]">
                View Cart
              </Link>
            </div>
          )}
        </div>
      </section>
      <Footer />
    </motion.main>
  );
}
