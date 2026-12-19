'use client';

import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import Image from 'next/image';
import { useCart } from '@/context/CartContext';
import { formatCurrency } from '@/lib/currency';
import EmptyState from './EmptyState';
import { useFocusTrap } from '@/hooks/useFocusTrap';
import { DEFAULTS } from '@/lib/siteConfigDefaults';
import { buildCartWhatsAppMessage, buildWhatsAppUrl } from '@/lib/whatsapp';



export default function CartDrawer({ open, onClose }) {
  const {
    items, removeItem, updateQty, subtotal, itemCount,
    appliedCoupon, couponDiscount, couponError, couponLoading,
    applyCoupon, removeCoupon, total,
  } = useCart();

  const [couponInput, setCouponInput] = useState('');
  const drawerRef = useRef(null);
  useFocusTrap(drawerRef, open);

  const handleApplyCoupon = async () => {
    const ok = await applyCoupon(couponInput);
    if (ok) setCouponInput('');
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
          />

          <motion.aside
            ref={drawerRef}
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            role="dialog"
            aria-modal="true"
            aria-label="Shopping cart"
            className="fixed top-0 right-0 bottom-0 w-full sm:w-[420px] bg-onyx border-l border-white/[0.06] z-50 flex flex-col"
          >
            <div className="flex items-center justify-between px-6 h-20 border-b border-white/[0.06]">
              <h2 className="font-serif text-xl font-bold text-white">
                Cart{' '}
                <span className="text-gold text-sm font-sans font-normal">
                  ({itemCount})
                </span>
              </h2>
              <button
                onClick={onClose}
                className="text-white/40 hover:text-white transition-colors"
                aria-label="Close cart"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-6 space-y-4">
              {items.length === 0 ? (
                <div className="text-center py-16">
                  <div className="w-16 h-16 rounded-full bg-white/[0.04] mx-auto mb-4 flex items-center justify-center">
                    <svg className="w-7 h-7 text-white/20" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                    </svg>
                  </div>
                  <p className="text-white/30 text-sm font-light">Your cart is empty</p>
                  <Link
                    href="/products"
                    onClick={onClose}
                    className="inline-block mt-4 text-xs tracking-[0.2em] uppercase text-gold hover:text-gold-light transition-colors"
                  >
                    Browse Collection
                  </Link>
                </div>
              ) : (
                items.map((item) => (
                  <div
                    key={`${item.id}-${item.size}`}
                    className="flex gap-4 p-4 rounded-2xl bg-white/[0.02] border border-white/[0.05]"
                  >
                    <div className="w-20 h-24 rounded-xl overflow-hidden flex-shrink-0 neumorph-sm relative">
                      {item.image ? (
                        <Image src={item.image} alt={item.name} fill className="object-cover" sizes="80px" />
                      ) : (
                        <EmptyState message="No image" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-serif text-sm font-semibold text-white truncate">
                        {item.name}
                      </h3>
                      <p className="text-[10px] text-white/30 mt-0.5">{item.size}</p>
                      <div className="flex items-center justify-between mt-3">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => updateQty(item.id, item.size, item.qty - 1)}
                            aria-label={`Decrease quantity of ${item.name}`}
                            className="w-6 h-6 rounded-lg bg-white/[0.05] flex items-center justify-center text-white/40 hover:text-white text-xs transition-colors"
                          >
                            &minus;
                          </button>
                          <span className="text-sm font-medium text-white w-5 text-center" aria-live="polite" aria-label={`Quantity: ${item.qty}`}>
                            {item.qty}
                          </span>
                          <button
                            onClick={() => updateQty(item.id, item.size, item.qty + 1)}
                            aria-label={`Increase quantity of ${item.name}`}
                            className="w-6 h-6 rounded-lg bg-white/[0.05] flex items-center justify-center text-white/40 hover:text-white text-xs transition-colors"
                          >
                            +
                          </button>
                          </div>
                        <div className="flex items-center gap-3">
                          <span className="font-serif text-sm font-bold text-gold-metallic">
                            {formatCurrency(item.price * item.qty)}
                          </span>
                          <button
                            onClick={() => removeItem(item.id, item.size)}
                            aria-label={`Remove ${item.name} from cart`}
                            className="text-white/20 hover:text-red-400 transition-colors"
                          >
                            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {items.length > 0 && (
              <div className="border-t border-white/[0.06] px-6 py-6 space-y-4">
                {/* Coupon Input */}
                {!appliedCoupon ? (
                  <div className="space-y-2">
                    <div className="flex gap-2">
                      <input
                        id="coupon-input"
                        type="text"
                        value={couponInput}
                        onChange={e => setCouponInput(e.target.value.toUpperCase())}
                        onKeyDown={e => e.key === 'Enter' && handleApplyCoupon()}
                        placeholder="Coupon code"
                        aria-label="Coupon code"
                        className="flex-1 h-9 px-3 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white text-xs placeholder-white/20 focus:outline-none focus:border-gold/40 transition-all tracking-widest"
                      />
                      <button
                        onClick={handleApplyCoupon}
                        disabled={couponLoading || !couponInput}
                        className="px-3 h-9 rounded-xl bg-gold/10 border border-gold/20 text-gold text-xs font-medium tracking-wider hover:bg-gold/20 transition-all disabled:opacity-40"
                      >
                        {couponLoading ? '...' : 'Apply'}
                      </button>
                    </div>
                    {couponError && (
                      <p className="text-[10px] text-red-400">{couponError}</p>
                    )}
                  </div>
                ) : (
                  <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-green-500/[0.08] border border-green-500/20">
                    <div className="flex items-center gap-2">
                      <svg className="w-3.5 h-3.5 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      <span className="text-xs text-green-400 font-medium tracking-widest">{appliedCoupon.code}</span>
                      <span className="text-[10px] text-green-400/60">
                        ({appliedCoupon.type === 'percent' ? `${appliedCoupon.value}% off` : `${formatCurrency(appliedCoupon.value)} off`})
                      </span>
                    </div>
                    <button onClick={removeCoupon} className="text-white/20 hover:text-red-400 transition-colors" aria-label="Remove coupon">
                      <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                )}

                {/* Pricing summary */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-white/40">Subtotal</span>
                    <span className="text-white/70">{formatCurrency(subtotal)}</span>
                  </div>
                  {couponDiscount > 0 && (
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-green-400/80">Coupon discount</span>
                      <span className="text-green-400 font-medium">-{formatCurrency(couponDiscount)}</span>
                    </div>
                  )}
                  <div className="flex items-center justify-between pt-1.5 border-t border-white/[0.06]">
                    <span className="text-white/60 text-sm">Total</span>
                    <span className="font-serif text-lg font-bold text-gold-metallic">
                      {formatCurrency(total)}
                    </span>
                  </div>
                </div>

                <p className="text-[10px] text-white/20 tracking-wide">
                  Pay on delivery · Shipping calculated at checkout
                </p>
                <Link
                  href="/checkout"
                  onClick={onClose}
                  className="block w-full btn-gold text-center py-3 rounded-xl text-xs tracking-[0.2em]"
                >
                  Checkout · Pay on Delivery
                </Link>
                <a
                  href={buildWhatsAppUrl(
                    DEFAULTS.contact.whatsapp,
                    buildCartWhatsAppMessage({
                      items,
                      subtotal,
                      couponCode: appliedCoupon?.code || null,
                      couponDiscount: couponDiscount || 0,
                      total,
                    })
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl text-xs tracking-[0.2em] uppercase font-medium bg-[#25D366]/10 border border-[#25D366]/30 text-[#25D366] hover:bg-[#25D366]/20 transition-all"
                >
                  Inquire on WhatsApp
                </a>
                <Link
                  href="/cart"
                  onClick={onClose}
                  className="block w-full py-3 rounded-xl text-xs tracking-[0.2em] text-center border border-white/[0.12] text-white/60 hover:text-white hover:border-white/30 transition-all"
                >
                  View Cart
                </Link>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
