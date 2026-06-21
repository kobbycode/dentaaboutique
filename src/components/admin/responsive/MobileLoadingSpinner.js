import React from 'react';
import { motion } from 'framer-motion';

/**
 * MobileLoadingSpinner
 *
 * Accessible loading indicator with:
 * - centered spinner animation
 * - context-specific loading text
 * - role="status" + aria-live="polite"
 * - skeleton variants for common layouts
 */
const MobileLoadingSpinner = ({ label = 'Loading...', variant = 'spinner' }) => {
  return (
    <div
      className="flex min-h-[44px] items-center justify-center p-4"
      role="status"
      aria-live="polite"
    >
      {variant === 'spinner' ? (
        <div className="flex items-center gap-3">
          <motion.div
            className="h-6 w-6 rounded-full border-2 border-gold-900 border-t-transparent"
            animate={{ rotate: 360 }}
            transition={{ duration: 0.8, repeat: Infinity, ease: 'linear' }}
          />
          <span className="text-sm text-gray-700">{label}</span>
        </div>
      ) : (
        <Skeleton label={label} />
      )}
    </div>
  );
};

export const SkeletonCard = () => (
  <div className="space-y-3 rounded-lg border border-gray-200 bg-white p-4">
    <div className="h-4 w-1/3 rounded bg-gray-200" />
    <div className="h-8 w-1/2 rounded bg-gray-200" />
    <div className="h-4 w-2/3 rounded bg-gray-200" />
  </div>
);

export const SkeletonTable = ({ rows = 3 }) => (
  <div className="space-y-3">
    {Array.from({ length: rows }).map((_, idx) => (
      <div key={idx} className="h-12 rounded bg-gray-100" />
    ))}
  </div>
);

const Skeleton = ({ label }) => (
  <div className="w-full max-w-md space-y-3">
    <SkeletonCard />
    <SkeletonTable />
    <p className="text-center text-sm text-gray-600">{label}</p>
  </div>
);

export default MobileLoadingSpinner;