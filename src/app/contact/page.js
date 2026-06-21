'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import MapSection from '@/components/MapSection';
import { fadeInUp, staggerContainer } from '@/lib/animations';
import { collection, addDoc } from 'firebase/firestore';
import { getFirebaseDb } from '@/lib/firebaseClient';
import { useNotifications } from '@/context/NotificationContext';
import { useSiteConfig } from '@/lib/siteConfig';

export default function ContactPage() {
  const { config } = useSiteConfig();
  const contact = config.contact;
  const { addNotification } = useNotifications();
  const [form, setForm] = useState({ name: '', email: '', phone: '', subject: '', message: '' });
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSending(true);
    setError('');
    try {
      const db = getFirebaseDb();
      await addDoc(collection(db, 'contact'), {
        ...form,
        createdAt: new Date().toISOString(),
      });
      addNotification({
        title: 'New Contact Message',
        message: `${form.name} sent a message: ${form.subject}`,
        type: 'contact',
        link: '/admin/messages',
      });
      setSent(true);
    } catch (e) {
      console.error('Error sending message:', e);
      setError('Could not send your message. Please try again.');
    } finally {
      setSending(false);
    }
  };

  if (sent) {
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
              Message <span className="text-gold-metallic">Sent</span>
            </h1>
            <p className="text-white/40 text-sm leading-relaxed mb-8">
              Thank you for reaching out. We&rsquo;ll get back to you within 24 hours.
            </p>
            <Link href="/" className="btn-gold inline-block px-8 py-3.5 rounded-xl text-xs tracking-[0.2em]">
              Back Home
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
        <div className="max-w-6xl mx-auto">
          <motion.div initial="hidden" animate="visible" variants={staggerContainer} className="mb-12">
            <motion.span variants={fadeInUp} className="text-[10px] tracking-[0.3em] uppercase text-gold/60 mb-4 block">
              Get in Touch
            </motion.span>
            <motion.h1 variants={fadeInUp} className="font-serif text-4xl sm:text-5xl font-bold text-white mb-4">
              We&rsquo;d Love to Hear <span className="text-gold-metallic">From You</span>
            </motion.h1>
            <motion.p variants={fadeInUp} className="text-white/40 text-sm font-light max-w-xl">
              Questions about a piece, commission inquiries, or just want to say hello — we&rsquo;re here.
            </motion.p>
          </motion.div>

          <div className="grid lg:grid-cols-5 gap-10">
            {/* Form */}
            <motion.form
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              onSubmit={handleSubmit}
              className="lg:col-span-3 space-y-5"
            >
              <div className="grid sm:grid-cols-2 gap-5">
                <div>
                  <label className="text-[10px] tracking-[0.2em] uppercase text-white/30 mb-2 block">Name *</label>
                  <input name="name" required value={form.name} onChange={handleChange} placeholder="Your name" className="w-full h-11 px-4 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white text-sm placeholder-white/20 focus:outline-none focus:border-gold/40 transition-all" />
                </div>
                <div>
                  <label className="text-[10px] tracking-[0.2em] uppercase text-white/30 mb-2 block">Email *</label>
                  <input name="email" type="email" required value={form.email} onChange={handleChange} placeholder="you@example.com" className="w-full h-11 px-4 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white text-sm placeholder-white/20 focus:outline-none focus:border-gold/40 transition-all" />
                </div>
              </div>
              <div className="grid sm:grid-cols-2 gap-5">
                <div>
                  <label className="text-[10px] tracking-[0.2em] uppercase text-white/30 mb-2 block">Phone</label>
                  <input name="phone" type="tel" value={form.phone} onChange={handleChange} placeholder="+233 55 000 0000" className="w-full h-11 px-4 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white text-sm placeholder-white/20 focus:outline-none focus:border-gold/40 transition-all" />
                </div>
                <div>
                  <label className="text-[10px] tracking-[0.2em] uppercase text-white/30 mb-2 block">Subject</label>
                  <input name="subject" value={form.subject} onChange={handleChange} placeholder="How can we help?" className="w-full h-11 px-4 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white text-sm placeholder-white/20 focus:outline-none focus:border-gold/40 transition-all" />
                </div>
              </div>
              <div>
                <label className="text-[10px] tracking-[0.2em] uppercase text-white/30 mb-2 block">Message *</label>
                <textarea name="message" required rows={5} value={form.message} onChange={handleChange} placeholder="Tell us more..." className="w-full px-4 py-3 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white text-sm placeholder-white/20 focus:outline-none focus:border-gold/40 transition-all resize-none" />
              </div>

              {error && <p className="text-red-400 text-xs">{error}</p>}

              <button type="submit" disabled={sending} className="btn-gold px-8 py-3.5 rounded-xl text-xs tracking-[0.2em] disabled:opacity-50">
                {sending ? 'Sending...' : 'Send Message'}
              </button>
            </motion.form>

            {/* Sidebar */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.35 }}
              className="lg:col-span-2 space-y-6"
            >
              <div className="glass rounded-2xl p-6 border border-white/[0.06] space-y-5">
                <h3 className="font-serif text-lg font-semibold text-white">Contact Info</h3>
                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <svg className="w-4 h-4 mt-0.5 text-gold/60 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    <div>
                      <p className="text-white/50 text-xs">Visit</p>
                      <p className="text-white/80 text-sm">{contact.address}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <svg className="w-4 h-4 mt-0.5 text-gold/60 flex-shrink-0" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                    </svg>
                    <div>
                      <p className="text-white/50 text-xs">WhatsApp</p>
                      <a href={contact.whatsapp} target="_blank" rel="noopener noreferrer" className="text-white/80 text-sm hover:text-gold transition-colors">{contact.phone}</a>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <svg className="w-4 h-4 mt-0.5 text-gold/60 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                    <div>
                      <p className="text-white/50 text-xs">Email</p>
                      <a href={`mailto:${contact.email}`} className="text-white/80 text-sm hover:text-gold transition-colors">{contact.email}</a>
                    </div>
                  </div>
                </div>
              </div>

              <div className="overflow-hidden rounded-2xl" style={{ border: '1px solid rgba(212,175,55,0.12)' }}>
                <iframe
                  src={`https://maps.google.com/maps?q=${encodeURIComponent(contact.address)}&output=embed`}
                  width="100%"
                  height="200"
                  style={{ border: 0, display: 'block' }}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  title={`${config.siteName} — ${contact.address}`}
                />
              </div>
            </motion.div>
          </div>
        </div>
      </section>
      <Footer />
    </motion.main>
  );
}
