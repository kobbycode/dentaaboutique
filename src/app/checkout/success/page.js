'use client';

import { useEffect, useState, Suspense } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import Image from 'next/image';
import { useSearchParams } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { doc, getDoc } from 'firebase/firestore';
import { getFirebaseDb } from '@/lib/firebaseClient';
import { formatCurrency } from '@/lib/currency';
import { staggerContainer, fadeInUp } from '@/lib/animations';
import { useSiteConfig } from '@/lib/siteConfig';
import SkeletonCheckoutSuccess from '@/components/SkeletonCheckoutSuccess';
import { buildWhatsAppUrl, resolvePublicUrl } from '@/lib/whatsapp';

function OrderSuccessContent() {
  const { config } = useSiteConfig();
  const checkoutCfg = config.checkout;
  const steps = checkoutCfg.steps;
  const searchParams = useSearchParams();
  const orderId = searchParams.get('order');
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeStep, setActiveStep] = useState(0);

  // Animate initial confirmation step on mount
  useEffect(() => {
    const timer = setTimeout(() => setActiveStep(s => Math.max(s, 1)), 800);
    return () => clearTimeout(timer);
  }, []);

  // Once the real order loads, advance the tracker to the actual status
  useEffect(() => {
    if (!order) return;
    const statusToStep = {
      processing:    1,
      confirmed:     1,
      weaving:       2,
      quality_check: 3,
      shipped:       4,
      delivered:     4,
    };
    const step = statusToStep[order.status] ?? 1;
    setActiveStep(step);
  }, [order]);

  useEffect(() => {
    let cancelled = false;

    async function loadOrder() {
      if (!orderId) {
        setLoading(false);
        return;
      }

      try {
        const db = getFirebaseDb();
        const orderSnap = await getDoc(doc(db, 'orders', orderId));

        if (!cancelled && orderSnap.exists() && !orderSnap.data()._deleted) {
          setOrder({ id: orderSnap.id, ...orderSnap.data() });
        }
      } catch (error) {
        console.error('Error loading order:', error);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadOrder();
    return () => { cancelled = true; };
  }, [orderId]);

  const orderItems = order?.items || [];
  const total = order?.total || 0;
  const orderNumber = order?.id ? `${checkoutCfg.orderPrefix}${order.id.slice(-7).toUpperCase()}` : null;

  return (
    <>
      <section className="pt-36 pb-20 px-4 sm:px-6 lg:px-12 min-h-screen">
        <div className="max-w-2xl mx-auto">
          {/* Success header */}
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.5, ease: [0.25, 0.4, 0.25, 1] }}
            className="text-center mb-12"
          >
            <div className="w-24 h-24 rounded-full bg-gold-metallic mx-auto mb-6 flex items-center justify-center shadow-gold-glow-lg">
              <motion.svg
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ delay: 0.3, duration: 0.6, ease: 'easeOut' }}
                className="w-11 h-11 text-onyx"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2.5}
              >
                <motion.path
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ delay: 0.4, duration: 0.5 }}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M5 13l4 4L19 7"
                />
              </motion.svg>
            </div>

            <p className="text-[10px] tracking-[0.4em] uppercase text-gold/60 mb-3">
              Order Confirmed
            </p>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-white mb-2">
              Thank You for Your <span className="text-gold-metallic">Order</span>
            </h1>
            {loading ? (
              <SkeletonCheckoutSuccess />
            ) : order ? (
              <p className="text-white/40 text-sm font-light">
                Order <strong className="text-white/60">{orderNumber}</strong> has been placed successfully.
                We&rsquo;ve saved your order details and status.
              </p>
            ) : (
              <p className="text-white/40 text-sm font-light">
                Your order has been placed successfully.
              </p>
            )}
          </motion.div>

          {/* Order status tracker */}
          <motion.div
            initial="hidden"
            animate="visible"
            variants={staggerContainer}
            className="glass rounded-2xl p-6 border border-white/[0.06] mb-6"
          >
            <motion.h2 variants={fadeInUp} className="text-[10px] tracking-[0.2em] uppercase text-gold/60 mb-5">
              Order Status
            </motion.h2>
            <div className="flex items-center justify-between relative">
              {/* Track line */}
              <div className="absolute left-0 right-0 top-3.5 h-px bg-white/[0.06] z-0" />
              <motion.div
                className="absolute left-0 top-3.5 h-px bg-gold-metallic z-0"
                initial={{ width: '0%' }}
                animate={{ width: `${(activeStep / (steps.length - 1)) * 100}%` }}
                transition={{ duration: 0.8, delay: 0.5 }}
              />

              {steps.map((step, i) => (
                <motion.div
                  key={step}
                  variants={fadeInUp}
                  className="flex flex-col items-center gap-2 z-10"
                >
                  <div className={`w-7 h-7 rounded-full border-2 flex items-center justify-center transition-all duration-500 ${
                    i <= activeStep
                      ? 'bg-gold-metallic border-gold-metallic shadow-gold-glow'
                      : 'bg-onyx border-white/[0.1]'
                  }`}>
                    {i < activeStep ? (
                      <svg className="w-3.5 h-3.5 text-onyx" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7"/></svg>
                    ) : (
                      <div className={`w-2 h-2 rounded-full ${i <= activeStep ? 'bg-onyx' : 'bg-white/20'}`} />
                    )}
                  </div>
                  <span className={`text-[9px] tracking-wider uppercase text-center leading-tight max-w-[48px] ${
                    i <= activeStep ? 'text-gold/80' : 'text-white/20'
                  }`}>
                    {step}
                  </span>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Order items */}
          {orderItems.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="glass rounded-2xl border border-white/[0.06] overflow-hidden mb-6"
            >
              <div className="px-6 py-4 border-b border-white/[0.05]">
                <h2 className="text-[10px] tracking-[0.2em] uppercase text-gold/60">
                  Items Ordered
                </h2>
              </div>
              <div className="divide-y divide-white/[0.04]">
                {orderItems.map((item) => (
                  <div key={`${item.id}-${item.size}`} className="flex items-center gap-4 px-6 py-4">
                    {item.image && (
                      <div className="w-12 h-14 rounded-lg overflow-hidden flex-shrink-0 relative">
                        <Image src={item.image} alt={item.name} fill className="object-cover" sizes="48px" />
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-white font-medium truncate">{item.name}</p>
                      <p className="text-xs text-white/40">{item.size} &middot; Qty {item.qty}</p>
                    </div>
                    <span className="font-serif text-sm font-bold text-gold-metallic flex-shrink-0">
                      {formatCurrency(item.price * item.qty)}
                    </span>
                  </div>
                ))}
              </div>
              {total > 0 && (
                <div className="px-6 py-4 border-t border-white/[0.05] flex justify-between items-center">
                  <div>
                    <span className="text-sm text-white/50">
                      {order?.paymentMethod === 'pay_on_delivery' ? 'Total Paid' : 'Total Due on Delivery'}
                    </span>
                    {order?.paymentMethod !== 'pay_on_delivery' && (
                      <p className="text-[10px] text-gold/70 mt-0.5">Payment Method: Moolre</p>
                    )}
                  </div>
                  <span className="font-serif text-xl font-bold text-gold-metallic">
                    {formatCurrency(total)}
                  </span>
                </div>
              )}
            </motion.div>
          )}

          {/* Delivery note */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="rounded-2xl p-5 bg-gold/[0.06] border border-gold/20 mb-8"
          >
            <p className="text-gold/80 text-sm leading-relaxed">
              <strong>What happens next?</strong> {checkoutCfg.deliveryNote}
            </p>
          </motion.div>

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/account" className="btn-gold text-center px-8 py-3.5 rounded-xl text-xs tracking-[0.2em]">
              View My Orders
            </Link>
            <a
              href={buildWhatsAppUrl(
                config.contact.whatsapp,
                [
                  `Hi! I just placed Pay on Delivery order ${orderNumber || ''} on ${config.siteName}. I'd like to confirm my order and delivery details.`,
                  ...(orderItems.length > 0
                    ? [
                        '',
                        ...orderItems.flatMap((item) => {
                          const pic = resolvePublicUrl(item.image);
                          const line = `• ${item.name} (${item.size || 'Standard'}) x${item.qty}`;
                          return pic ? [line, `  Picture: ${pic}`] : [line];
                        }),
                      ]
                    : []),
                ].join('\n')
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2.5 px-8 py-3.5 rounded-xl bg-[#25D366]/10 border border-[#25D366]/30 text-[#25D366] hover:bg-[#25D366]/20 transition-all text-xs tracking-[0.2em]"
            >
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
              </svg>
              WhatsApp Us
            </a>
            <Link href="/products" className="text-center px-8 py-3.5 rounded-xl border border-white/[0.1] text-white/40 hover:text-gold hover:border-gold/30 transition-all text-xs tracking-[0.2em]">
              Continue Shopping
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}

export default function OrderSuccessPage() {
  return (
    <motion.main initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <Navbar />
      <Suspense
        fallback={
          <section className="pt-36 pb-20 px-4 sm:px-6 lg:px-12 min-h-screen flex items-center justify-center">
            <p className="text-white/40 text-sm font-light">Loading order details...</p>
          </section>
        }
      >
        <OrderSuccessContent />
      </Suspense>
      <Footer />
    </motion.main>
  );
}
