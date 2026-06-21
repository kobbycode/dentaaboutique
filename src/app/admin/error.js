'use client';

export default function AdminError({ error, reset }) {
  return (
    <div className="flex items-center justify-center min-h-[60vh] p-6 lg:p-10">
      <div className="text-center max-w-md">
        <div className="w-16 h-16 mx-auto mb-6 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center">
          <svg className="w-8 h-8 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
          </svg>
        </div>
        <h2 className="font-serif text-xl font-bold text-white mb-2">Something went wrong</h2>
        <p className="text-white/40 text-sm font-light mb-6">
          {error?.message || 'An unexpected error occurred in the admin panel.'}
        </p>
        <button
          onClick={reset}
          className="btn-gold px-6 py-2.5 rounded-xl text-xs tracking-[0.2em] inline-block"
        >
          Try Again
        </button>
      </div>
    </div>
  );
}
