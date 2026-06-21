'use client';

import Link from 'next/link';
import { useEffect } from 'react';

export default function Error({ error, reset }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-6 text-center">
      <div className="w-16 h-16 rounded-full bg-red-500/10 border border-red-500/20 mx-auto mb-6 flex items-center justify-center">
        <svg className="w-7 h-7 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
        </svg>
      </div>

      <p className="text-[10px] tracking-[0.4em] uppercase text-red-400/60 mb-3">
        Something went wrong
      </p>

      <h1 className="font-serif text-4xl sm:text-5xl font-bold text-white mb-4">
        A Thread <span className="text-red-400">Broke</span>
      </h1>

      <p className="text-white/40 text-sm font-light leading-relaxed mb-8 max-w-sm">
        An unexpected error occurred. Our weavers have been notified and are working to fix it.
      </p>

      <div className="flex flex-wrap gap-4 justify-center">
        <button
          onClick={reset}
          className="btn-gold px-8 py-3.5 rounded-xl text-xs tracking-[0.2em]"
        >
          Try Again
        </button>
        <Link
          href="/"
          className="px-8 py-3.5 rounded-xl text-xs tracking-[0.2em] border border-white/20 text-white/60 hover:text-gold hover:border-gold/30 transition-all duration-300"
        >
          Return Home
        </Link>
      </div>
    </main>
  );
}
