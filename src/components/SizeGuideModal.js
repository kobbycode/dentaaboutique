'use client';

import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const sizeGuide = [
  { size: 'S (5 yards)', length: '4.6m / 15ft', width: '20cm / 8"', ideal: 'Slim stole, scarf wrap, one-shoulder' },
  { size: 'M (6 yards)', length: '5.5m / 18ft', width: '23cm / 9"', ideal: 'Classic stole, standard wear' },
  { size: 'L (8 yards)', length: '7.3m / 24ft', width: '23cm / 9"', ideal: 'Full drape, formal ceremonies' },
  { size: 'XL (10 yards)', length: '9.1m / 30ft', width: '30cm / 12"', ideal: 'Regal width, royal functions, full regalia' },
  { size: 'Custom', length: 'Your specification', width: 'Your specification', ideal: 'Bespoke commission — contact us' },
];

export default function SizeGuideModal({ open, onClose }) {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[200] flex items-center justify-center p-4"
          onClick={onClose}
        >
          <div className="absolute inset-0 bg-black/75 backdrop-blur-md" />

          <motion.div
            initial={{ y: 20, opacity: 0, scale: 0.97 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 20, opacity: 0, scale: 0.97 }}
            transition={{ duration: 0.3, ease: [0.25, 0.4, 0.25, 1] }}
            className="relative z-10 w-full max-w-2xl rounded-3xl p-6 sm:p-8 max-h-[85vh] overflow-y-auto"
            style={{
              background: 'rgba(16,16,16,0.97)',
              border: '1px solid rgba(255,255,255,0.08)',
              boxShadow: '0 24px 64px rgba(0,0,0,0.6)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-start justify-between mb-6">
              <div>
                <p className="text-[10px] tracking-[0.3em] uppercase text-gold/60 mb-1">
                  Kente Sizing
                </p>
                <h2 className="font-serif text-2xl font-bold text-white">
                  Size Guide
                </h2>
              </div>
              <button
                onClick={onClose}
                className="w-9 h-9 rounded-xl bg-white/[0.05] border border-white/[0.08] flex items-center justify-center text-white/40 hover:text-white transition-colors"
                aria-label="Close"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <p className="text-white/40 text-sm font-light leading-relaxed mb-6">
              Kente cloth is traditionally measured by <em>length</em> (yards) — the width is determined by the number of strips woven together. All dimensions are approximate and vary by weave pattern.
            </p>

            {/* Table */}
            <div className="rounded-2xl overflow-hidden border border-white/[0.06]">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gold/[0.08]">
                    <th className="text-left p-4 text-[10px] tracking-[0.2em] uppercase text-gold/70 font-medium">Size</th>
                    <th className="text-left p-4 text-[10px] tracking-[0.2em] uppercase text-gold/70 font-medium hidden sm:table-cell">Length</th>
                    <th className="text-left p-4 text-[10px] tracking-[0.2em] uppercase text-gold/70 font-medium hidden sm:table-cell">Width</th>
                    <th className="text-left p-4 text-[10px] tracking-[0.2em] uppercase text-gold/70 font-medium">Best For</th>
                  </tr>
                </thead>
                <tbody>
                  {sizeGuide.map((row, i) => (
                    <tr
                      key={row.size}
                      className={`border-t border-white/[0.04] ${i % 2 === 0 ? 'bg-white/[0.01]' : ''}`}
                    >
                      <td className="p-4 text-white font-medium text-sm">{row.size}</td>
                      <td className="p-4 text-white/50 text-sm hidden sm:table-cell">{row.length}</td>
                      <td className="p-4 text-white/50 text-sm hidden sm:table-cell">{row.width}</td>
                      <td className="p-4 text-white/50 text-xs">{row.ideal}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-5 p-4 rounded-xl bg-gold/[0.06] border border-gold/20">
              <p className="text-gold/80 text-xs leading-relaxed">
                <strong>Not sure?</strong> Our bespoke service includes a free consultation with the master weaver to determine the perfect dimensions for your occasion.
              </p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
