'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { useCart } from '@/context/CartContext';
import EmptyState from '@/components/EmptyState';
import { useAuth } from '@/context/AuthContext';
import { useNotifications } from '@/context/NotificationContext';
import { useSiteConfig } from '@/lib/siteConfig';
import { formatCurrency } from '@/lib/currency';
import { buildCartWhatsAppMessage, buildWhatsAppUrl } from '@/lib/whatsapp';

const PaymentForm = dynamic(() => import('@/components/PaymentForm'), {
  ssr: false,
  loading: () => (
    <div className="glass rounded-2xl p-6 border border-white/[0.06]">
      <p className="text-white/30 text-sm text-center py-4">Loading payment...</p>
    </div>
  )
});

export default function CheckoutPage() {
  const { config } = useSiteConfig();
  const router = useRouter();
  const { items, subtotal, clearCart, appliedCoupon, couponDiscount, total } = useCart();
  const { addOrder, user } = useAuth();
  const { addNotification } = useNotifications();
  const [error, setError] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [country, setCountry] = useState('Ghana');
  const [zipCode, setZipCode] = useState('');

  const shippingCost = config.shippingRates[country] || config.shippingRates['Other'] || 0;
  const grandTotal = total + shippingCost;

  const whatsappHref = buildWhatsAppUrl(
    config.contact.whatsapp,
    buildCartWhatsAppMessage({
      items,
      subtotal,
      couponCode: appliedCoupon?.code || null,
      couponDiscount: couponDiscount || 0,
      shippingCost,
      total: grandTotal,
      customer: { firstName, lastName, email, phone, address, city, country },
    })
  );

  const handlePaymentSuccess = async (paymentResult) => {
    setError('');
    if (!firstName.trim() || !lastName.trim() || !email.trim() || !address.trim() || !city.trim()) {
      setError('Please fill in all required contact and shipping fields.');
      return;
    }
    const order = {
      items: items.map((i) => ({
        id: i.id,
        name: i.name,
        price: i.price,
        size: i.size,
        qty: i.qty,
        palette: i.palette,
        image: i.image,
      })),
      total: grandTotal,
      subtotal,
      couponCode: appliedCoupon?.code || null,
      couponDiscount: couponDiscount || 0,
      shippingCost,
      paymentMethod: paymentResult?.paymentMethod || 'pay_on_delivery',
      paymentStatus: paymentResult?.paymentStatus || 'pending_delivery',
      paystackReference: null,
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      address: { line1: address.trim(), city: city.trim(), country, zip: zipCode.trim() },
    };
    const result = await addOrder(order);
    if (result?.error) {
      setError(
        user
          ? `${result.error} You can also inquire or confirm your order directly on WhatsApp below.`
          : 'Please sign in to save your order online, or use "Inquire on WhatsApp" below to complete your Pay on Delivery order.'
      );
      return;
    }
    addNotification({
      title: 'New Order (Pay on Delivery)',
      message: `Order #${result.orderId.slice(-8)} from ${firstName} ${lastName} — ${formatCurrency(grandTotal)} (Pay on Delivery)`,
      type: 'order',
      link: '/admin/orders',
    });
    clearCart();
    router.push(`/checkout/success?order=${result.orderId}`);
  };

  return (
    <motion.main initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <Navbar />
      <section className="pt-28 sm:pt-36 pb-20 px-4 sm:px-6 lg:px-12 min-h-screen">
        <div className="max-w-6xl mx-auto">
          <nav className="flex items-center gap-2 text-xs text-white/30 mb-8">
            <Link href="/" className="hover:text-gold transition-colors">Home</Link>
            <span>/</span>
            <Link href="/cart" className="hover:text-gold transition-colors">Cart</Link>
            <span>/</span>
            <span className="text-white/50">Checkout</span>
          </nav>

          <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-12">
            Secure <span className="text-gold-metallic">Checkout</span>
          </h1>

          {items.length === 0 ? (
            <div className="text-center py-24">
              <p className="text-white/30 text-base font-light mb-6">Your cart is empty</p>
              <Link href="/products" className="btn-gold inline-block px-8 py-3.5 rounded-xl text-xs tracking-[0.2em]">
                Browse Products
              </Link>
            </div>
          ) : (
            <div className="grid lg:grid-cols-5 gap-10">
              <div className="lg:col-span-3 space-y-8">
                {error && (
                  <div className="px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
                    {error}
                  </div>
                )}
                <div className="glass rounded-2xl p-6 border border-white/[0.06]">
                  <h2 className="font-serif text-lg font-bold text-white mb-5">Contact</h2>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-[10px] tracking-[0.2em] uppercase text-white/30 mb-2 block">First Name *</label>
                      <input type="text" required value={firstName} onChange={e => setFirstName(e.target.value)} className="w-full h-11 px-4 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white text-sm placeholder-white/20 focus:outline-none focus:border-gold/40 transition-all" placeholder="Kwame" />
                    </div>
                    <div>
                      <label className="text-[10px] tracking-[0.2em] uppercase text-white/30 mb-2 block">Last Name *</label>
                      <input type="text" required value={lastName} onChange={e => setLastName(e.target.value)} className="w-full h-11 px-4 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white text-sm placeholder-white/20 focus:outline-none focus:border-gold/40 transition-all" placeholder="Asante" />
                    </div>
                  </div>
                  <div className="mt-4">
                    <label className="text-[10px] tracking-[0.2em] uppercase text-white/30 mb-2 block">Email *</label>
                    <input type="email" required value={email} onChange={e => setEmail(e.target.value)} className="w-full h-11 px-4 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white text-sm placeholder-white/20 focus:outline-none focus:border-gold/40 transition-all" placeholder="hello@example.com" />
                  </div>
                  <div className="mt-4">
                    <label className="text-[10px] tracking-[0.2em] uppercase text-white/30 mb-2 block">Phone <span className="normal-case text-white/20">(optional)</span></label>
                    <input type="tel" value={phone} onChange={e => setPhone(e.target.value)} className="w-full h-11 px-4 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white text-sm placeholder-white/20 focus:outline-none focus:border-gold/40 transition-all" placeholder="+233 55 000 0000" />
                  </div>
                </div>

                <div className="glass rounded-2xl p-6 border border-white/[0.06]">
                  <h2 className="font-serif text-lg font-bold text-white mb-5">Shipping</h2>
                  <div className="space-y-4">
                    <div>
                      <label className="text-[10px] tracking-[0.2em] uppercase text-white/30 mb-2 block">Address *</label>
                      <input type="text" required value={address} onChange={e => setAddress(e.target.value)} className="w-full h-11 px-4 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white text-sm placeholder-white/20 focus:outline-none focus:border-gold/40 transition-all" placeholder="Street address" />
                    </div>
                    <div className="grid sm:grid-cols-3 gap-4">
                      <div>
                        <label className="text-[10px] tracking-[0.2em] uppercase text-white/30 mb-2 block">City *</label>
                        <input type="text" required value={city} onChange={e => setCity(e.target.value)} className="w-full h-11 px-4 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white text-sm placeholder-white/20 focus:outline-none focus:border-gold/40 transition-all" placeholder="Accra" />
                      </div>
                      <div>
                        <label className="text-[10px] tracking-[0.2em] uppercase text-white/30 mb-2 block">Country</label>
                        <select required value={country} onChange={e => setCountry(e.target.value)} className="w-full h-11 px-4 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white/60 text-sm focus:outline-none focus:border-gold/40 appearance-none cursor-pointer">
                          {Object.keys(config.shippingRates).map(c => (
                            <option key={c} className="bg-onyx">{c}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="text-[10px] tracking-[0.2em] uppercase text-white/30 mb-2 block">Zip Code</label>
                        <input type="text" value={zipCode} onChange={e => setZipCode(e.target.value)} className="w-full h-11 px-4 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white text-sm placeholder-white/20 focus:outline-none focus:border-gold/40 transition-all" placeholder="00233" />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="glass rounded-2xl p-6 border border-white/[0.06]">
                  <p className="text-white/40 text-xs font-light mb-4 text-center">
                    {user ? 'Signed in as ' + user.email : 'Checkout as guest. Sign in to track your orders.'}
                  </p>
                  <PaymentForm
                    amount={grandTotal}
                    email={email || user?.email || ''}
                    onSuccess={handlePaymentSuccess}
                    whatsappHref={whatsappHref}
                  />
                </div>
              </div>

              <div className="lg:col-span-2">
                <div className="glass rounded-2xl p-6 sticky top-32 border border-white/[0.06]">
                  <h2 className="font-serif text-lg font-bold text-white mb-6">Order Summary</h2>
                  <div className="space-y-4 mb-6">
                    {items.map((item) => (
                      <div key={`${item.id}-${item.size}`} className="flex items-center gap-3">
                        <div className="w-12 h-14 rounded-lg overflow-hidden flex-shrink-0 neumorph-sm relative">
                          {item.image ? (
                            <Image src={item.image} alt={item.name} fill className="object-cover" sizes="48px" />
                          ) : (
                            <EmptyState message="No image" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm text-white font-medium truncate">{item.name}</p>
                          <p className="text-[10px] text-white/30">{item.size} &times; {item.qty}</p>
                        </div>
                        <span className="font-serif text-sm font-bold text-gold-metallic">
                          {formatCurrency(item.price * item.qty)}
                        </span>
                      </div>
                    ))}
                  </div>
                  <div className="border-t border-white/[0.06] pt-4 space-y-3">
                    <div className="flex justify-between text-sm">
                      <span className="text-white/40">Subtotal</span>
                      <span className="text-white">{formatCurrency(subtotal)}</span>
                    </div>
                    {couponDiscount > 0 && (
                      <div className="flex justify-between text-sm">
                        <span className="text-green-400/80">Coupon ({appliedCoupon?.code})</span>
                        <span className="text-green-400 font-medium">-{formatCurrency(couponDiscount)}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-sm">
                      <span className="text-white/40">Shipping</span>
                      <span className="text-white/70">{shippingCost === 0 ? 'Free' : formatCurrency(shippingCost)}</span>
                    </div>
                    <div className="border-t border-white/[0.06] pt-3 flex justify-between">
                      <span className="text-white/70 font-medium">Total</span>
                      <span className="font-serif text-xl font-bold text-gold-metallic">
                        {formatCurrency(total)}
                      </span>
                    </div>
                    <div className="flex justify-between text-[10px] pt-1 text-white/30">
                      <span>Total inc. shipping</span>
                      <span className="font-medium text-white/50">{formatCurrency(grandTotal)}</span>
                    </div>
                  </div>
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
