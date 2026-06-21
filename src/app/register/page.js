'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { useAuth } from '@/context/AuthContext';

export default function RegisterPage() {
  const { register, user, authError } = useAuth();
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (user) router.push('/account');
  }, [user, router]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const result = await register(name, email, password);
    if (result.error) setError(result.error);
    else router.push('/account');
  };

  return (
    <motion.main initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <Navbar />
      <section className="pt-28 sm:pt-36 pb-20 px-4 sm:px-6 lg:px-12 min-h-screen flex items-center justify-center">
        <div className="w-full max-w-md">
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-white mb-2 text-center">
            Join <span className="text-gold-metallic">Dentaa&rsquo;s Heritage Boutique</span>
          </h1>
          <p className="text-white/30 text-sm text-center mb-10 font-light">
            Create an account for faster checkout &amp; order tracking
          </p>

          <form onSubmit={handleSubmit} className="glass rounded-2xl p-8 border border-white/[0.06] space-y-5">
            {!error && authError && (
              <div className="px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
                {authError}
              </div>
            )}
            {error && (
              <div className="px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
                {error}
              </div>
            )}
            <div>
              <label className="text-[10px] tracking-[0.2em] uppercase text-white/30 mb-2 block">Full Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full h-11 px-4 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white text-sm placeholder-white/20 focus:outline-none focus:border-gold/40 transition-all"
                placeholder="Kwame Asante"
              />
            </div>
            <div>
              <label className="text-[10px] tracking-[0.2em] uppercase text-white/30 mb-2 block">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full h-11 px-4 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white text-sm placeholder-white/20 focus:outline-none focus:border-gold/40 transition-all"
                placeholder="hello@example.com"
              />
            </div>
            <div>
              <label className="text-[10px] tracking-[0.2em] uppercase text-white/30 mb-2 block">Password</label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full h-11 px-4 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white text-sm placeholder-white/20 focus:outline-none focus:border-gold/40 transition-all"
                placeholder="Min. 6 characters"
              />
            </div>
            <button type="submit" className="w-full btn-gold py-3.5 rounded-xl text-xs tracking-[0.2em]">
              Create Account
            </button>
            <p className="text-center text-xs text-white/30">
              Already registered?{' '}
              <Link href="/login" className="text-gold hover:text-gold-light transition-colors">
                Sign In
              </Link>
            </p>
          </form>
        </div>
      </section>
      <Footer />
    </motion.main>
  );
}
