'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import AdminSidebar from '@/components/AdminSidebar';
import AdminHeader from '@/components/admin/AdminHeader';
import { useAuth } from '@/context/AuthContext';

export default function AdminLayout({ children }) {
  const { user, isAdmin, hydrated, login } = useAuth();
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [adminError, setAdminError] = useState('');
  const [adminLoading, setAdminLoading] = useState(false);

  const handleAdminLogin = async (e) => {
    e.preventDefault();
    setAdminError('');
    setAdminLoading(true);
    const result = await login(adminEmail, adminPassword);
    if (result.error) setAdminError(result.error);
    setAdminLoading(false);
  };

  if (!hydrated) {
    return (
      <div className='flex min-h-screen bg-onyx items-center justify-center'>
        <div className='flex flex-col items-center gap-3'>
          <div className='w-6 h-6 border-2 border-gold border-t-transparent rounded-full animate-spin' />
          <p className='text-[10px] text-white/30'>Authenticating...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className='flex min-h-screen bg-onyx items-center justify-center p-4'>
        <div className='w-full max-w-sm'>
          <div className='text-center mb-8'>
            <h1 className='font-serif text-2xl sm:text-3xl font-bold text-white mb-2'>
              Admin <span className='text-gold-metallic'>Login</span>
            </h1>
            <p className='text-white/30 text-sm font-light'>Sign in to manage your store</p>
          </div>
          <form onSubmit={handleAdminLogin} className='rounded-xl border border-white/[0.06] bg-white/[0.03] p-6 sm:p-8 space-y-5'>
            {adminError && (
              <div className='px-4 py-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm'>
                {adminError}
              </div>
            )}
            <div>
              <label className='text-[10px] tracking-[0.2em] uppercase text-white/30 mb-2 block'>Email</label>
              <input
                type='email'
                required
                value={adminEmail}
                onChange={(e) => setAdminEmail(e.target.value)}
                className='w-full h-11 px-4 rounded-lg bg-white/[0.04] border border-white/[0.08] text-white text-sm placeholder-white/20 focus:outline-none focus:border-gold/40 transition-all'
                placeholder='admin@example.com'
              />
            </div>
            <div>
              <label className='text-[10px] tracking-[0.2em] uppercase text-white/30 mb-2 block'>Password</label>
              <input
                type='password'
                required
                value={adminPassword}
                onChange={(e) => setAdminPassword(e.target.value)}
                className='w-full h-11 px-4 rounded-lg bg-white/[0.04] border border-white/[0.08] text-white text-sm placeholder-white/20 focus:outline-none focus:border-gold/40 transition-all'
                placeholder='••••••••'
              />
            </div>
            <button
              type='submit'
              disabled={adminLoading}
              className='w-full h-11 rounded-lg text-xs tracking-[0.2em] font-semibold bg-gold text-onyx hover:bg-gold/90 transition-all disabled:opacity-50'
            >
              {adminLoading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  if (user && !isAdmin) {
    return (
      <div className='flex min-h-screen bg-onyx items-center justify-center p-4'>
        <div className='text-center max-w-sm'>
          <div className='w-14 h-14 mx-auto mb-5 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center justify-center'>
            <svg className='w-7 h-7 text-red-400' fill='none' viewBox='0 0 24 24' stroke='currentColor' strokeWidth={1.5}>
              <path strokeLinecap='round' strokeLinejoin='round' d='M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z' />
            </svg>
          </div>
          <h1 className='font-serif text-2xl font-bold text-white mb-2'>Access Denied</h1>
          <p className='text-white/40 text-sm mb-6'>You do not have admin privileges.</p>
          <Link href='/' className='inline-flex h-11 items-center px-6 rounded-lg text-xs tracking-[0.2em] font-semibold bg-gold text-onyx hover:bg-gold/90 transition-all'>
            Back to Site
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className='h-screen bg-onyx flex flex-col overflow-hidden'>
      <AdminSidebar />
      <div className='flex-1 pt-12 lg:pt-0 lg:ml-56 overflow-y-auto smooth-scroll min-h-0 flex flex-col'>
        <AdminHeader />
        <div className='flex-1 p-5 sm:p-6 lg:p-8'>
          {children}
        </div>
      </div>
    </div>
  );
}
