'use client';

import Image from 'next/image';
import EmptyState from '@/components/EmptyState';
import { formatCurrency } from '@/lib/currency';

const FALLBACK_IMAGES = {
  'bonwire-kente': '/kente_royal.png',
  'northern-kente': '/kente_traditional.png',
  'men-smock': '/kente_ceremonial.png',
  'women-smock': '/kente_bridal.png',
  'kids-smock': '/kente_contemporary.png',
};

function getImageSrc(product) {
  if (product.images && product.images.length > 0) return product.images[0];
  if (product.image) return product.image;
  return FALLBACK_IMAGES[product.category] || null;
}

/** Product card displayed in the admin inventory grid. */
export default function AdminProductCard({ product, onToggleFeatured, onEdit, onDelete }) {
  const imgSrc = getImageSrc(product);

  return (
    <div className="w-full bg-white/[0.04] rounded-xl sm:rounded-2xl overflow-hidden border border-white/[0.06] transition-all duration-200 hover:border-white/[0.12]">
      <div className="relative">
        <div className="aspect-[4/5] relative bg-onyx-50">
          {imgSrc ? (
            <Image src={imgSrc} alt={product.name} fill className="object-cover" sizes="(max-width: 640px) 50vw, 25vw" />
          ) : (
            <EmptyState message="No image" />
          )}

          {product._cms && (
            <span className="absolute top-1.5 left-1.5 px-1 py-0.5 rounded text-[6px] font-medium bg-purple-500/20 text-purple-300 border border-purple-500/20 uppercase tracking-wider">
              CMS
            </span>
          )}

          <div className="absolute top-1.5 right-1.5 flex flex-col gap-1">
            <button
              onClick={() => onToggleFeatured(product)}
              className={`w-7 h-7 flex items-center justify-center rounded-lg backdrop-blur-sm transition-all ${
                product.featured
                  ? 'bg-gold/30 text-gold border border-gold/30'
                  : 'bg-black/40 text-white/50 border border-white/[0.12] hover:text-gold hover:bg-black/60'
              }`}
              title={product.featured ? 'Unfeature' : 'Feature'}
            >
              <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
              </svg>
            </button>
            <button
              onClick={() => onEdit(product)}
              className="w-7 h-7 flex items-center justify-center rounded-lg bg-black/40 text-white/50 border border-white/[0.12] hover:text-blue-400 hover:bg-black/60 backdrop-blur-sm transition-all"
              title="Edit"
            >
              <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
            </button>
            <button
              onClick={() => onDelete(product)}
              className="w-7 h-7 flex items-center justify-center rounded-lg bg-black/40 text-white/50 border border-white/[0.12] hover:text-red-400 hover:bg-black/60 backdrop-blur-sm transition-all"
              title="Delete"
            >
              <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      <div className="p-2.5 sm:p-3 space-y-1.5">
        <h3 className="text-xs sm:text-sm text-white/85 font-semibold leading-snug line-clamp-2">{product.name}</h3>
        <p className="text-[8px] sm:text-[9px] text-white/30 font-medium tracking-wider uppercase truncate">
          {product.category?.replace(/-/g, ' ')}
        </p>
        <div className="flex items-center justify-between">
          <p className="font-serif text-xs sm:text-sm font-bold text-gold-metallic">
            {product.priceType === 'range' && product.priceMin != null && product.priceMax != null
              ? `${formatCurrency(product.priceMin)} – ${formatCurrency(product.priceMax)}`
              : formatCurrency(product.price)}
          </p>
          <span
            className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[7px] sm:text-[8px] font-medium ${
              product.inStock ? 'bg-green-500/12 text-green-400' : 'bg-yellow-500/10 text-yellow-400'
            }`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${product.inStock ? 'bg-green-400' : 'bg-yellow-400'}`} />
            {product.inStock
              ? (product.quantity != null && product.quantity !== '' ? `${product.quantity} in stock` : 'In stock')
              : 'Made to order'}
          </span>
        </div>
      </div>
    </div>
  );
}
