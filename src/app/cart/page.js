'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import Image from 'next/image';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { useCart } from '@/context/CartContext';
import { formatCurrency } from '@/lib/currency';
import EmptyState from '@/components/EmptyState';
import { useSiteConfig } from '@/lib/siteConfig';
import { buildCartWhatsAppMessage, buildWhatsAppUrl } from '@/lib/whatsapp';



export default function CartPage() {
  const {
    items, removeItem, updateQty, subtotal, itemCount,
    appliedCoupon, couponDiscount, couponError, couponLoading,
    applyCoupon, removeCoupon, total,
  } = useCart();
  const { config } = useSiteConfig();
  const [couponInput, setCouponInput] = useState('');

  const whatsappHref = buildWhatsAppUrl(
    config.contact.whatsapp,
    buildCartWhatsAppMessage({
      items,
      subtotal,
      couponCode: appliedCoupon?.code || null,
      couponDiscount: couponDiscount || 0,
      total,
    })
  );

  const handleApplyCoupon = async () => {
    const ok = await applyCoupon(couponInput);
    if (ok) setCouponInput('');
  };

  return (
    <motion.main initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <Navbar />

      <section className="pt-28 sm:pt-36 pb-20 px-4 sm:px-6 lg:px-12 min-h-screen">
        <div className="max-w-6xl mx-auto">
          <nav className="flex items-center gap-2 text-xs text-white/30 mb-8">
            <Link href="/" className="hover:text-gold transition-colors">Home</Link>
            <span>/</span>
            <span className="text-white/50">Cart</span>
          </nav>

          <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-12">
            Your <span className="text-gold-metallic">Cart</span>
            <span className="text-lg text-white/30 font-sans font-normal ml-3">
              ({itemCount} {itemCount === 1 ? 'item' : 'items'})
            </span>
          </h1>

          {items.length === 0 ? (
            <div className="text-center py-24">
              <div className="w-20 h-20 rounded-full bg-white/[0.03] mx-auto mb-5 flex items-center justify-center">
                <svg className="w-9 h-9 text-white/20" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                </svg>
              </div>
              <p className="text-white/30 text-base font-light mb-6">Your cart is empty</p>
              <Link
                href="/products"
                className="btn-gold inline-block px-8 py-3.5 rounded-xl text-xs tracking-[0.2em]"
              >
                Explore Collection
              </Link>
            </div>
          ) : (
            <div className="grid lg:grid-cols-3 gap-10">
              <div className="lg:col-span-2 space-y-4">
                {items.map((item) => (
                  <div
                    key={`${item.id}-${item.size}`}
                    className="flex gap-5 p-5 rounded-2xl bg-white/[0.02] border border-white/[0.05]"
                  >
                    <div className="w-20 h-24 sm:w-24 sm:h-28 rounded-xl overflow-hidden flex-shrink-0 neumorph-sm relative">
                      {item.image ? (
                        <Image src={item.image} alt={item.name} fill className="object-cover" sizes="96px" />
                      ) : (
                        <EmptyState message="No image" />
                      )}
                    </div>

                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div>
                        <div className="flex items-start justify-between">
                          <div>
                            {item.slug ? (
                              <Link
                                href={`/products/${item.slug}`}
                                className="font-serif text-base font-semibold text-white hover:text-gold transition-colors"
                              >
                                {item.name}
                              </Link>
                            ) : (
                              <span className="font-serif text-base font-semibold text-white">
                                {item.name}
                              </span>
                            )}
                            <p className="text-xs text-white/30 mt-0.5">{item.size}</p>
                          </div>
                          <button
                            onClick={() => removeItem(item.id, item.size)}
                            className="text-white/20 hover:text-red-400 transition-colors"
                            aria-label={`Remove ${item.name} from cart`}
                          >
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </button>
                        </div>
                      </div>

                      <div className="flex items-center justify-between mt-4">
                        <div className="flex items-center gap-3 neumorph-inset rounded-xl">
                          <button
                            onClick={() => updateQty(item.id, item.size, item.qty - 1)}
                            className="px-3 py-2 text-white/40 hover:text-white transition-colors"
                            aria-label={`Decrease quantity of ${item.name}`}
                          >
                            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
                            </svg>
                          </button>
                          <span className="w-8 text-center text-sm font-medium text-white">
                            {item.qty}
                          </span>
                          <button
                            onClick={() => updateQty(item.id, item.size, item.qty + 1)}
                            className="px-3 py-2 text-white/40 hover:text-white transition-colors"
                            aria-label={`Increase quantity of ${item.name}`}
                          >
                            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                            </svg>
                          </button>
                        </div>

                        <span className="font-serif text-lg font-bold text-gold-metallic">
                          {formatCurrency(item.price * item.qty)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="lg:col-span-1">
                <div className="glass rounded-2xl p-6 sticky top-32 border border-white/[0.06]">
                  <h2 className="font-serif text-lg font-bold text-white mb-6">
                    Order Summary
                  </h2>

                  {/* Coupon Input */}
                  {!appliedCoupon ? (
                    <div className="mb-5 space-y-2">
                      <label className="text-[10px] tracking-[0.2em] uppercase text-white/30 block">Coupon Code</label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={couponInput}
                          onChange={e => setCouponInput(e.target.value.toUpperCase())}
                          onKeyDown={e => e.key === 'Enter' && handleApplyCoupon()}
                          placeholder="Enter code"
                          className="flex-1 h-10 px-3 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white text-xs placeholder-white/20 focus:outline-none focus:border-gold/40 transition-all tracking-widest"
                        />
                        <button
                          onClick={handleApplyCoupon}
                          disabled={couponLoading || !couponInput}
                          className="px-3 h-10 rounded-xl bg-gold/10 border border-gold/20 text-gold text-xs font-medium tracking-wider hover:bg-gold/20 transition-all disabled:opacity-40"
                        >
                          {couponLoading ? '...' : 'Apply'}
                        </button>
                      </div>
                      {couponError && (
                        <p className="text-[11px] text-red-400">{couponError}</p>
                      )}
                    </div>
                  ) : (
                    <div className="mb-5 flex items-center justify-between px-3 py-2.5 rounded-xl bg-green-500/[0.08] border border-green-500/20">
                      <div className="flex items-center gap-2">
                        <svg className="w-3.5 h-3.5 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                        <span className="text-xs text-green-400 font-medium tracking-widest">{appliedCoupon.code}</span>
                        <span className="text-[10px] text-green-400/60">
                          ({appliedCoupon.type === 'percent' ? `${appliedCoupon.value}% off` : `${formatCurrency(appliedCoupon.value)} off`})
                        </span>
                      </div>
                      <button onClick={removeCoupon} className="text-white/20 hover:text-red-400 transition-colors">
                        <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </div>
                  )}

                  <div className="space-y-3 mb-6">
                    <div className="flex justify-between text-sm">
                      <span className="text-white/40">Subtotal</span>
                      <span className="text-white font-medium">{formatCurrency(subtotal)}</span>
                    </div>
                    {couponDiscount > 0 && (
                      <div className="flex justify-between text-sm">
                        <span className="text-green-400/80">Coupon discount</span>
                        <span className="text-green-400 font-medium">-{formatCurrency(couponDiscount)}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-sm">
                      <span className="text-white/40">Shipping</span>
                      <span className="text-white/30">Calculated at checkout</span>
                    </div>
                    <div className="border-t border-white/[0.06] pt-3 flex justify-between">
                      <span className="text-white/70 font-medium">Total</span>
                      <span className="font-serif text-xl font-bold text-gold-metallic">
                        {formatCurrency(total)}
                      </span>
                    </div>
                  </div>

                  <Link
                    href="/checkout"
                    className="block w-full btn-gold text-center py-3.5 rounded-xl text-xs tracking-[0.2em] mb-3"
                  >
                    Checkout · Pay on Delivery
                  </Link>

                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 w-full py-3 rounded-xl text-xs tracking-[0.2em] uppercase font-medium bg-[#25D366]/10 border border-[#25D366]/30 text-[#25D366] hover:bg-[#25D366]/20 transition-all mb-3"
                  >
                    Inquire on WhatsApp
                  </a>

                  <Link
                    href="/products"
                    className="block w-full text-center py-3 rounded-xl text-xs tracking-[0.2em] text-white/40 hover:text-white transition-colors"
                  >
                    Continue Shopping
                  </Link>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      <Footer />
    </motion.main>
  );
}
