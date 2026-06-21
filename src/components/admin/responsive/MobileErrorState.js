'use client';

import React from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';

/**
 * MobileErrorState Component
 * 
 * A touch-optimized error state component for mobile admin pages.
 * Displays actionable error messages with retry functionality and fallback options for repeated failures.
 * 
 * Props:
 *   - message (string): Actionable error message to display
 *   - onRetry (function): Callback when retry button clicked
 *   - attemptCount (number, optional): Number of retry attempts for showing fallback UI
 * 
 * Accessibility:
 *   - Uses semantic HTML with proper roles and ARIA labels
 *   - Icon has semantic meaning with description
 *   - Button has aria-label for screen readers
 *   - Error container has role="alert" for assistive technology
 */

export default function MobileErrorState({ message, onRetry, attemptCount = 0 }) {
  // Show fallback option after 3 failed retry attempts
  const showFallback = attemptCount >= 3;

  const containerVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.3,
        staggerChildren: 0.1,
        delayChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 10 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.2 } },
  };

  return (
    <motion.div
      className="flex flex-col items-center justify-center min-h-96 gap-6 p-6"
      role="alert"
      aria-live="polite"
      initial="hidden"
      animate="visible"
      variants={containerVariants}
    >
      {/* Error Icon */}
      <motion.div
        className="w-16 h-16 rounded-full bg-red-500/10 border border-red-500/20 flex items-center justify-center"
        variants={itemVariants}
        aria-hidden="true"
      >
        <svg
          className="w-8 h-8 text-red-400"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={1.5}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M12 8v4m0 4v.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
      </motion.div>

      {/* Error Message */}
      <motion.div className="text-center space-y-2" variants={itemVariants}>
        <h2 className="text-base font-semibold text-white">
          {showFallback ? 'Unable to Load Content' : 'Connection Error'}
        </h2>
        <p className="text-sm text-white/70 max-w-xs leading-relaxed">
          {message}
        </p>

        {/* Attempt Count Indicator for Accessibility */}
        {showFallback && (
          <p className="text-xs text-white/50 pt-2">
            Multiple attempts unsuccessful. Try the options below.
          </p>
        )}
      </motion.div>

      {/* Action Buttons */}
      <motion.div className="flex flex-col gap-3 w-full max-w-xs" variants={itemVariants}>
        {/* Retry Button */}
        <button
          onClick={onRetry}
          className="h-11 px-6 rounded-lg bg-gold/90 hover:bg-gold text-onyx font-semibold text-sm transition-all duration-200 hover:shadow-[0_0_20px_rgba(212,175,55,0.3)] active:scale-95"
          aria-label="Retry loading content"
        >
          Try Again
        </button>

        {/* Fallback Options - Shown after repeated failures */}
        {showFallback && (
          <motion.div
            className="space-y-2 pt-2 border-t border-white/10"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            transition={{ delay: 0.3, duration: 0.2 }}
          >
            {/* Back to Dashboard Button */}
            <Link
              href="/admin"
              className="flex items-center justify-center h-11 px-6 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 text-white font-semibold text-sm transition-all duration-200 active:scale-95"
            >
              Back to Dashboard
            </Link>

            {/* Contact Support Button */}
            <a
              href="mailto:support@dentaah.com"
              className="flex items-center justify-center h-11 px-6 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 text-white font-semibold text-sm transition-all duration-200 active:scale-95"
              aria-label="Contact support via email"
            >
              Contact Support
            </a>
          </motion.div>
        )}
      </motion.div>

      {/* Retry Count Display for Context */}
      {attemptCount > 0 && attemptCount < 3 && (
        <motion.p
          className="text-xs text-white/30"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
        >
          Attempt {attemptCount} of 3
        </motion.p>
      )}
    </motion.div>
  );
}
