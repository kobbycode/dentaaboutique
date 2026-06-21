'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import Image from 'next/image';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { fadeInUp, staggerContainer } from '@/lib/animations';
import { formatCurrency } from '@/lib/currency';
import { collection, addDoc } from 'firebase/firestore';
import { getFirebaseDb } from '@/lib/firebaseClient';
import { useNotifications } from '@/context/NotificationContext';
import { useSiteConfig } from '@/lib/siteConfig';

const steps = ['Design', 'Details', 'Review'];

const patternImages = {
  adwinasa: '/products/adwinasa-premium.png?v=3',
  dzenkese: '/products/modernist-dzenkese.png?v=3',
  oyeeman: '/products/bridal-oyeeman.png?v=3',
  fathia: '/products/fathia-fathia-strip.png?v=3',
  sika: '/products/sika-futuro.png?v=3',
  aban: '/products/aban-royal.png?v=3',
  nkosuo: '/products/nkosuo-stole.png?v=3',
  'mpre-hwe': '/products/mpre-hwe-kente.png?v=3',
};

const DEFAULT_PATTERNS = [
  { id: 'adwinasa', label: 'Adwinasa Premium', subLabel: 'Full Pattern · Silk & Cotton', multiplier: 1.4 },
  { id: 'dzenkese', label: 'Modernist Dzenkese', subLabel: 'Geometric · Cotton-Silk Blend', multiplier: 1.0 },
  { id: 'oyeeman', label: 'Bridal Oyeeman', subLabel: 'Wedding Stole · 24k Gold Thread', multiplier: 1.6 },
  { id: 'fathia', label: 'Fathia Fathia Strip', subLabel: 'Pan-African · Strip Weave', multiplier: 1.1 },
  { id: 'sika', label: 'Sika Futuro', subLabel: 'Gold Dust · Everyday Kente', multiplier: 0.9 },
  { id: 'aban', label: 'Aban Royal', subLabel: 'Palace Grade · Pure Silk', multiplier: 1.8 },
  { id: 'nkosuo', label: 'Nkosuo Stole', subLabel: 'Development · Blue & Gold', multiplier: 1.3 },
  { id: 'mpre-hwe', label: 'Mpre Hwe Kente', subLabel: 'Prophetic · Silk & Cotton', multiplier: 1.2 },
];

export default function BespokePage() {
  const { config } = useSiteConfig();
  const patternStyles = (config.bespoke.patterns?.length ? config.bespoke.patterns : DEFAULT_PATTERNS).map(p => ({ ...p, image: patternImages[p.id] || '' }));
  const materialOptions = config.bespoke.materials;
  const occasions = config.bespoke.occasions;

  const [step, setStep] = useState(1);
  const [pattern, setPattern] = useState(patternStyles[0] || { id: '', label: '', subLabel: '', multiplier: 1, image: '' });
  const [material, setMaterial] = useState(materialOptions[0] || { id: '', label: '', subLabel: '', pricePerYard: 0 });
  const [yards, setYards] = useState(6);
  const [occasion, setOccasion] = useState('');
  const [colors, setColors] = useState('');
  const [notes, setNotes] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const { addNotification } = useNotifications();
  const [submitted, setSubmitted] = useState(false);
  const [sending, setSending] = useState(false);

  const basePrice = material.pricePerYard * yards;
  const totalPrice = Math.round(basePrice * pattern.multiplier);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSending(true);
    try {
      const db = getFirebaseDb();
      await addDoc(collection(db, 'bespoke'), {
        firstName, lastName, email, phone,
        pattern: `${pattern.label} (${pattern.subLabel})`,
        material: material.label,
        yards, occasion, colors, notes, totalPrice,
        createdAt: new Date().toISOString(),
      });
      addNotification({
        title: 'New Bespoke Request',
        message: `${firstName} ${lastName} requested a ${pattern.label} in ${material.label}`,
        type: 'bespoke',
        link: '/admin/bespoke',
      });
    } catch (e) {
      console.error('Error submitting bespoke request:', e);
    }
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <motion.main initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <Navbar />
        <section className="pt-28 sm:pt-36 pb-20 px-4 sm:px-6 lg:px-12 min-h-screen flex items-center justify-center">
          <div className="text-center max-w-md">
            <div className="w-20 h-20 rounded-full bg-gold-metallic mx-auto mb-6 flex items-center justify-center shadow-gold-glow-lg">
              <svg className="w-9 h-9 text-onyx" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-white mb-4">
              Commission <span className="text-gold-metallic">Submitted</span>
            </h1>
            <p className="text-white/40 text-sm leading-relaxed mb-4">
              Your commission request has been sent. A member of our bespoke team
              will contact you within 48 hours to discuss your vision.
            </p>
            <p className="text-white/30 text-xs mb-8 font-light italic">
              Estimated total: <strong className="text-gold-metallic">{formatCurrency(totalPrice)}</strong>
            </p>
            <Link href="/products" className="btn-gold inline-block px-8 py-3.5 rounded-xl text-xs tracking-[0.2em]">
              Browse Collection
            </Link>
          </div>
        </section>
        <Footer />
      </motion.main>
    );
  }

  return (
    <motion.main initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <Navbar />
      <section className="pt-28 sm:pt-36 pb-20 px-4 sm:px-6 lg:px-12 min-h-screen">
        <div className="max-w-4xl mx-auto">
          <motion.div initial="hidden" animate="visible" variants={staggerContainer} className="mb-12">
            <motion.span variants={fadeInUp} className="text-[10px] tracking-[0.3em] uppercase text-gold/70 mb-3 block">
              Bespoke Service
            </motion.span>
            <motion.h1 variants={fadeInUp} className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold text-white">
              Commission a <span className="text-gold-metallic">Masterpiece</span>
            </motion.h1>
            <motion.p variants={fadeInUp} className="max-w-xl text-white/40 text-sm mt-4 font-light leading-relaxed">
              Work directly with our master weavers in Bonwire to create a
              one-of-a-kind Kente cloth tailored to your vision.
            </motion.p>
          </motion.div>

          {/* Step indicator */}
          <div className="flex items-center gap-2 mb-10">
            {steps.map((label, i) => {
              const s = i + 1;
              return (
                <div key={s} className="flex items-center gap-1.5 sm:gap-2">
                  <div className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                    step >= s ? 'bg-gold-metallic text-onyx' : 'bg-white/[0.04] text-white/30 border border-white/[0.08]'
                  }`}>
                    {step > s ? (
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" /></svg>
                    ) : s}
                  </div>
                  <span className={`hidden sm:block text-[10px] tracking-wider uppercase ${step >= s ? 'text-white/60' : 'text-white/20'}`}>
                    {label}
                  </span>
                  {s < 3 && <div className="w-6 sm:w-10 h-px bg-white/[0.08]" />}
                </div>
              );
            })}
          </div>

          <form onSubmit={handleSubmit}>
            {/* STEP 1: Design */}
            {step === 1 && (
              <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-8">
                <div>
                  <label className="text-[10px] tracking-[0.2em] uppercase text-white/40 mb-4 block">Pattern Style</label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {patternStyles.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setPattern(p)}
                        className={`p-3 rounded-2xl text-left transition-all overflow-hidden ${
                          pattern.id === p.id
                            ? 'bg-gold/10 border border-gold/40 shadow-gold-glow'
                            : 'bg-white/[0.03] border border-white/[0.06] hover:border-white/[0.14]'
                        }`}
                      >
                        <div className="w-full h-20 rounded-xl overflow-hidden mb-2.5 relative">
                          <Image src={p.image} alt={p.label} fill className="object-cover" sizes="200px" />
                        </div>
                        <p className="text-sm text-white font-medium">{p.label}</p>
                        <p className="text-[10px] text-white/40">{p.subLabel}</p>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-[10px] tracking-[0.2em] uppercase text-white/40 mb-4 block">Material</label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {materialOptions.map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setMaterial(m)}
                        className={`p-4 rounded-2xl text-left transition-all ${
                          material.id === m.id
                            ? 'bg-gold/10 border border-gold/40 shadow-gold-glow'
                            : 'bg-white/[0.03] border border-white/[0.06] hover:border-white/[0.14]'
                        }`}
                      >
                        <span className="text-sm text-white font-medium block mb-0.5">{m.label}</span>
                        <span className="text-[10px] text-white/40 block mb-2">{m.subLabel}</span>
                        <span className="text-xs text-gold-metallic font-medium">{formatCurrency(m.pricePerYard)}/yd</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex justify-end">
                  <button type="button" onClick={() => setStep(2)} className="btn-gold px-8 py-3 rounded-xl text-xs tracking-[0.2em]">
                    Next Step
                  </button>
                </div>
              </motion.div>
            )}

            {/* STEP 2: Details */}
            {step === 2 && (
              <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
                {/* Contact fields */}
                <div className="glass rounded-2xl p-6 border border-white/[0.06] space-y-4">
                  <h3 className="font-serif text-lg font-semibold text-white">Your Details</h3>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-[10px] tracking-[0.2em] uppercase text-white/30 mb-2 block">First Name</label>
                      <input
                        type="text"
                        value={firstName}
                        onChange={e => setFirstName(e.target.value)}
                        required
                        placeholder="Kwame"
                        className="w-full h-11 px-4 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white text-sm placeholder-white/20 focus:outline-none focus:border-gold/40 transition-all"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] tracking-[0.2em] uppercase text-white/30 mb-2 block">Last Name</label>
                      <input
                        type="text"
                        value={lastName}
                        onChange={e => setLastName(e.target.value)}
                        required
                        placeholder="Asante"
                        className="w-full h-11 px-4 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white text-sm placeholder-white/20 focus:outline-none focus:border-gold/40 transition-all"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] tracking-[0.2em] uppercase text-white/30 mb-2 block">Email</label>
                      <input
                        type="email"
                        value={email}
                        onChange={e => setEmail(e.target.value)}
                        required
                        placeholder="you@example.com"
                        className="w-full h-11 px-4 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white text-sm placeholder-white/20 focus:outline-none focus:border-gold/40 transition-all"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] tracking-[0.2em] uppercase text-white/30 mb-2 block">Phone (Optional)</label>
                      <input
                        type="tel"
                        value={phone}
                        onChange={e => setPhone(e.target.value)}
                        placeholder="+233 55 000 0000"
                        className="w-full h-11 px-4 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white text-sm placeholder-white/20 focus:outline-none focus:border-gold/40 transition-all"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-6">
                  <div>
                    <label className="text-[10px] tracking-[0.2em] uppercase text-white/30 mb-2 block">Yardage</label>
                    <div className="flex items-center gap-3 neumorph-inset rounded-xl w-fit">
                      <button type="button" onClick={() => setYards(Math.max(3, yards - 1))} className="px-4 py-2.5 text-white/40 hover:text-white">-</button>
                      <span className="w-8 text-center text-white font-medium">{yards}</span>
                      <button type="button" onClick={() => setYards(Math.min(12, yards + 1))} className="px-4 py-2.5 text-white/40 hover:text-white">+</button>
                    </div>
                    <p className="text-[10px] text-white/20 mt-1">Typical Kente stoles are 5–7 yards</p>
                  </div>
                  <div>
                    <label className="text-[10px] tracking-[0.2em] uppercase text-white/30 mb-2 block">Occasion</label>
                    <select
                      value={occasion}
                      onChange={e => setOccasion(e.target.value)}
                      required
                      className="w-full h-11 px-4 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white/60 text-sm focus:outline-none focus:border-gold/40 appearance-none cursor-pointer"
                    >
                      <option value="" className="bg-onyx">Select occasion</option>
                      {occasions.map(o => <option key={o} className="bg-onyx" value={o}>{o}</option>)}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-[10px] tracking-[0.2em] uppercase text-white/30 mb-2 block">Color Preferences</label>
                  <input
                    type="text"
                    value={colors}
                    onChange={e => setColors(e.target.value)}
                    className="w-full h-11 px-4 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white text-sm placeholder-white/20 focus:outline-none focus:border-gold/40 transition-all"
                    placeholder="e.g. Deep crimson, gold, and royal blue"
                  />
                </div>

                <div>
                  <label className="text-[10px] tracking-[0.2em] uppercase text-white/30 mb-2 block">Additional Notes</label>
                  <textarea
                    value={notes}
                    onChange={e => setNotes(e.target.value)}
                    rows={4}
                    className="w-full px-4 py-3 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white text-sm placeholder-white/20 focus:outline-none focus:border-gold/40 transition-all resize-none"
                    placeholder="Symbolic motifs, family crests, special requests..."
                  />
                </div>

                <div className="flex justify-between">
                  <button type="button" onClick={() => setStep(1)} className="px-6 py-3 rounded-xl text-xs tracking-[0.2em] border border-white/[0.1] text-white/40 hover:text-white/70 transition-all">
                    Back
                  </button>
                  <button type="button" onClick={() => setStep(3)} className="btn-gold px-8 py-3 rounded-xl text-xs tracking-[0.2em]">
                    Review Order
                  </button>
                </div>
              </motion.div>
            )}

            {/* STEP 3: Review */}
            {step === 3 && (
              <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
                <div className="glass rounded-2xl p-6 border border-white/[0.06] space-y-4">
                  <h3 className="font-serif text-lg font-semibold text-white mb-2">Commission Summary</h3>

                  {/* Pattern preview */}
                  <div className="flex items-center gap-4 pb-4 border-b border-white/[0.05]">
                    <div className="w-16 h-20 rounded-xl overflow-hidden flex-shrink-0 relative">
                      <Image src={pattern.image} alt={pattern.label} fill className="object-cover" sizes="64px" />
                    </div>
                    <div>
                      <p className="text-white font-medium">{pattern.label} — {pattern.subLabel}</p>
                      <p className="text-white/40 text-xs mt-0.5">{material.label} · {yards} yards</p>
                    </div>
                  </div>

                  {[
                    ['Customer', `${firstName} ${lastName}`],
                    ['Email', email],
                    phone && ['Phone', phone],
                    occasion && ['Occasion', occasion],
                    colors && ['Colors', colors],
                  ].filter(Boolean).map(([key, val]) => (
                    <div key={key} className="flex justify-between text-sm">
                      <span className="text-white/40">{key}</span>
                      <span className="text-white text-right max-w-[60%] truncate">{val}</span>
                    </div>
                  ))}

                  <div className="border-t border-white/[0.06] pt-4 flex justify-between items-center">
                    <span className="text-white/60 font-medium">Estimated Total</span>
                    <span className="font-serif text-2xl font-bold text-gold-metallic">
                      {formatCurrency(totalPrice)}
                    </span>
                  </div>
                </div>

                <p className="text-[10px] text-white/20 leading-relaxed">
                  This is an estimate. The final price will be confirmed after consultation with our master weaver. A 50% deposit is required to begin weaving. Your request will be saved and our bespoke team will contact you within 48 hours.
                </p>

                <div className="flex justify-between">
                  <button type="button" onClick={() => setStep(2)} className="px-6 py-3 rounded-xl text-xs tracking-[0.2em] border border-white/[0.1] text-white/40 hover:text-white/70 transition-all">
                    Back
                  </button>
                  <button type="submit" disabled={sending} className="btn-gold px-8 py-3.5 rounded-xl text-xs tracking-[0.2em] disabled:opacity-50">
                    {sending ? 'Submitting...' : 'Submit Commission'}
                  </button>
                </div>
              </motion.div>
            )}
          </form>
        </div>
      </section>
      <Footer />
    </motion.main>
  );
}
