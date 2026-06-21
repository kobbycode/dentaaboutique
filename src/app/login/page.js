'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { useAuth } from '@/context/AuthContext';
import { sendPasswordResetEmail } from 'firebase/auth';
import { getFirebaseAuth } from '@/lib/firebaseClient';

export default function LoginPage() {
  const { login, user, authError } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [resetSent, setResetSent] = useState(false);

  useEffect(() => {
    if (user) router.push('/account');
  }, [user, router]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const result = await login(email, password);
    if (result.error) setError(result.error);
    else router.push('/account');
  };

  const handleForgotPassword = async () => {
    if (!email.includes('@')) {
      setError('Please enter your email address first.');
      return;
    }
    try {
      const auth = getFirebaseAuth();
      await sendPasswordResetEmail(auth, email);
      setResetSent(true);
      setError('');
    } catch (err) {
      setError(err?.message || 'Failed to send reset email.');
    }
  };

  return (
    <motion.main initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <Navbar />
      <section className="pt-28 sm:pt-36 pb-20 px-4 sm:px-6 lg:px-12 min-h-screen flex items-center justify-center">
        <div className="w-full max-w-md">
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-white mb-2 text-center">
            Welcome <span className="text-gold-metallic">Back</span>
          </h1>
          <p className="text-white/30 text-sm text-center mb-10 font-light">
            Sign in to your account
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
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full h-11 px-4 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white text-sm placeholder-white/20 focus:outline-none focus:border-gold/40 transition-all"
                placeholder="••••••••"
              />
            </div>
            {resetSent && (
              <div className="px-4 py-3 rounded-xl bg-green-500/10 border border-green-500/20 text-green-400 text-sm">
                Password reset email sent. Check your inbox.
              </div>
            )}
            <div className="text-right">
              <button
                type="button"
                onClick={handleForgotPassword}
                className="text-xs text-gold/60 hover:text-gold transition-colors"
              >
                Forgot Password?
              </button>
            </div>
            <button type="submit" className="w-full btn-gold py-3.5 rounded-xl text-xs tracking-[0.2em]">
              Sign In
            </button>
            <p className="text-center text-xs text-white/30">
              No account?{' '}
              <Link href="/register" className="text-gold hover:text-gold-light transition-colors">
                Register
              </Link>
            </p>
          </form>
        </div>
      </section>
      <Footer />
    </motion.main>
  );
}
