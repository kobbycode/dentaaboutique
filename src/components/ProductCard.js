'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { formatCurrency } from '@/lib/currency';
import { getEffectiveUnitPrice } from '@/lib/pricing';
import { useCart } from '@/context/CartContext';
import { useWishlist } from '@/context/WishlistContext';
import EmptyState from './EmptyState';
import { DEFAULT_PALETTE } from '@/lib/theme';

export default function ProductCard({ product, index }) {
  const palette = product.palette || DEFAULT_PALETTE;
  const { addItem } = useCart();
  const { toggle: toggleWishlist, isWishlisted } = useWishlist();
  const wishlisted = isWishlisted(product.id);
  const [added, setAdded] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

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

  const imgSrc = product.image;

  return (
    <Link href={`/products/${product.slug || product.id}`}>
      <motion.article
        className="group cursor-pointer"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
      <div className="relative overflow-hidden rounded-lg bg-white/[0.03]">
        <div className="aspect-[4/5] relative">
          {imgSrc ? (
            <Image
              src={imgSrc}
              alt={product.name}
              fill
              className="object-cover transition-transform duration-500 group-hover:scale-105"
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            />
          ) : (
            <EmptyState message="No image available" />
          )}

          {isOutOfStock ? (
            <div className="absolute top-2 left-2">
              <span className="px-1.5 py-0.5 rounded text-[7px] font-semibold tracking-wider uppercase bg-black/70 text-white/70 border border-white/10">
                Out of Stock
              </span>
            </div>
          ) : product.discountPercent > 0 ? (
            <div className="absolute top-2 left-2">
              <span className="px-1.5 py-0.5 rounded text-[7px] font-semibold tracking-wider uppercase bg-red-500/80 text-white">
                -{product.discountPercent}% OFF
              </span>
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

          <AnimatePresence>
            {isHovered && !isOutOfStock && !isRangePrice && (
              <motion.button
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 6 }}
                transition={{ duration: 0.2 }}
                onClick={handleQuickAdd}
                className={`absolute bottom-2 left-2 right-2 py-2 rounded text-[9px] font-semibold tracking-[0.15em] uppercase transition-all duration-200 ${
                  added
                    ? 'bg-green-500/90 text-white'
                    : 'bg-white text-onyx hover:bg-gold'
                }`}
              >
                {added ? '✓ Added' : 'Add to Cart'}
              </motion.button>
            )}
          </AnimatePresence>
        </div>
      </div>

      <div className="pt-2.5 pb-3">
        <h3 className="text-sm font-medium text-white/80 leading-snug truncate group-hover:text-white transition-colors duration-200">
          {product.name}
        </h3>
        <div className="flex items-center gap-1.5 mt-1">
          {product.priceType === 'range' && product.priceMin && product.priceMax ? (
            <span className="text-xs font-medium text-gold-metallic">
              {formatCurrency(product.priceMin)} – {formatCurrency(product.priceMax)}
            </span>
          ) : product.discountPercent > 0 ? (
            <>
              <span className="text-xs font-medium text-red-400">
                {formatCurrency(Math.round(product.price * (1 - product.discountPercent / 100)))}
              </span>
              <span className="text-[10px] text-white/25 line-through">
                {formatCurrency(product.price)}
              </span>
            </>
          ) : (
            <span className="text-xs font-medium text-gold-metallic">
              {formatCurrency(product.price)}
            </span>
          )}
        </div>
        {product.reviews > 0 && (
          <div className="flex items-center gap-1 mt-1">
            {[...Array(5)].map((_, i) => (
              <svg
                key={i}
                className={`w-2.5 h-2.5 ${i < product.rating ? 'text-gold/60' : 'text-white/[0.07]'}`}
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
              </svg>
            ))}
            <span className="text-[8px] text-white/20 ml-0.5">({product.reviews})</span>
          </div>
        )}
      </div>
    </motion.article>
    </Link>
  );
}


