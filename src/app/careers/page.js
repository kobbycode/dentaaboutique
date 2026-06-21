'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { useSiteConfig } from '@/lib/siteConfig';

export default function CareersPage() {
  const { config } = useSiteConfig();
  return (
    <motion.main initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <Navbar />
      <section className="pt-28 sm:pt-36 pb-20 px-4 sm:px-6 lg:px-12 min-h-screen">
        <div className="max-w-3xl mx-auto text-center">
          <span className="text-[10px] tracking-[0.3em] uppercase text-gold/60 mb-4 block">Join Our Team</span>
          <h1 className="font-serif text-4xl sm:text-5xl font-bold text-white mb-6">
            Careers at <span className="text-gold-metallic">Dentaa&apos;s</span>
          </h1>
          <p className="text-white/40 text-sm font-light leading-relaxed mb-10 max-w-xl mx-auto">
            We are building a team passionate about Ghanaian heritage, craftsmanship, and premium African fashion.
            Open roles will be posted here as we grow.
          </p>
          <div className="glass rounded-2xl p-8 border border-white/[0.06] text-left space-y-4 mb-10">
            <h2 className="font-serif text-lg font-semibold text-white">Interested in joining us?</h2>
            <p className="text-white/50 text-sm font-light leading-relaxed">
              Send your CV and a short introduction to{' '}
              <a href={`mailto:${config.contact.email}`} className="text-gold hover:underline">{config.contact.email}</a>{' '}
              with the subject line &ldquo;Careers at Dentaa&apos;s&rdquo;. We review every application.
            </p>
          </div>
          <Link href="/contact" className="btn-gold inline-block px-8 py-3.5 rounded-xl text-xs tracking-[0.2em]">
            Get in Touch
          </Link>
        </div>
      </section>
      <Footer />
    </motion.main>
  );
}
