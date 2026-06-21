import Link from 'next/link';

export const metadata = {
  title: "Page Not Found — Dentaa's Heritage Boutique",
  description: 'The page you are looking for does not exist.',
};

export default function NotFound() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-6 text-center relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 kente-pattern-bg opacity-10" />
      <div className="absolute inset-0 bg-gradient-to-b from-[#0a0a0a] via-transparent to-[#0a0a0a]" />

      <div className="relative z-10 max-w-lg">
        {/* Decorative */}
        <div className="w-20 h-20 rounded-full bg-gold/10 border border-gold/20 mx-auto mb-8 flex items-center justify-center">
          <span className="font-serif text-3xl text-gold font-bold">?</span>
        </div>

        <p className="text-[10px] tracking-[0.4em] uppercase text-gold/60 mb-3">
          404 — Thread Lost
        </p>

        <h1 className="font-serif text-5xl sm:text-6xl font-bold text-white mb-4 leading-tight">
          This Pattern<br />
          <span className="text-gold-metallic">Doesn&rsquo;t Exist</span>
        </h1>

        <p className="text-white/40 text-sm font-light leading-relaxed mb-10">
          Even the finest weavers occasionally drop a thread. The page you&rsquo;re
          looking for has been unravelled — but our collection awaits.
        </p>

        <div className="flex flex-wrap gap-4 justify-center">
          <Link
            href="/"
            className="btn-gold px-8 py-3.5 rounded-xl text-xs tracking-[0.2em]"
          >
            Return Home
          </Link>
          <Link
            href="/products"
            className="px-8 py-3.5 rounded-xl text-xs tracking-[0.2em] border border-white/20 text-white/60 hover:text-gold hover:border-gold/30 transition-all duration-300"
          >
            Browse Collection
          </Link>
        </div>
      </div>
    </main>
  );
}
