import React from 'react';
import { motion } from 'framer-motion';

/**
 * TouchButton Component
 *
 * Mobile-optimized button with WCAG AA compliant touch targets (44px minimum).
 */
const TouchButton = ({
  size = 'md', // 'sm' (44px), 'md' (48px), 'lg' (56px)
  variant = 'primary', // 'primary', 'secondary', 'danger'
  children,
  loading = false,
  disabled = false,
  fullWidth = false,
  className = '',
  ...props
}) => {
  const sizeStyles = {
    sm: 'min-h-[44px] px-3 py-2 text-sm',
    md: 'min-h-[48px] px-4 py-2.5 text-base',
    lg: 'min-h-[56px] px-5 py-3 text-lg',
  };

  const variantStyles = {
    primary: 'bg-gold-900 hover:bg-gold-800 text-white',
    secondary: 'bg-gray-200 hover:bg-gray-300 text-gray-800',
    danger: 'bg-red-600 hover:bg-red-700 text-white',
  };

  const baseStyles = `
    inline-flex items-center justify-center rounded-lg font-medium transition-all duration-150
    focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gold-900
    disabled:opacity-50 disabled:cursor-not-allowed
  `;

  const buttonStyles = `${sizeStyles[size]} ${variantStyles[variant]} ${
    fullWidth ? 'w-full' : ''
  } ${baseStyles} ${className}`;

  return (
    <motion.button
      whileTap={!disabled && !loading ? { scale: 0.95 } : undefined}
      className={buttonStyles}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? (
        <>
          <svg
            className="animate-spin -ml-1 mr-2 h-4 w-4 text-current"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 2.255 5.157 5.291 5.291l1.128-2.445z"
            />
          </svg>
          Loading...
        </>
      ) : (
        children
      )}
    </motion.button>
  );
};

export default TouchButton;