'use client';

import { useRef, useEffect } from 'react';

/**
 * AutoExpandTextarea Component
 *
 * A textarea that automatically expands height as content is entered,
 * and collapses when content is removed.
 *
 * Optimized for mobile: works with virtual keyboard, maintains 44px minimum height,
 * and doesn't cause layout shifts as height changes.
 *
 * Accessibility features:
 * - Proper label association with htmlFor
 * - Maintains semantic HTML
 * - Screen reader friendly
 *
 * Requirements: 14.1, 14.2, 14.3
 */
export default function AutoExpandTextarea({
  value,
  onChange,
  onBlur,
  placeholder,
  label,
  required = false,
  maxHeight = 200,
  minHeight = 44,
  className = '',
  id,
  name,
  disabled = false,
  rows = 1,
}) {
  const textareaRef = useRef(null);

  /**
   * Adjust textarea height based on content
   * Called after content changes or on mount
   */
  const adjustHeight = () => {
    if (!textareaRef.current) return;

    const textarea = textareaRef.current;

    // Reset height to auto to measure content
    textarea.style.height = 'auto';

    // Get scrollHeight (content height)
    const scrollHeight = textarea.scrollHeight;

    // Constrain between minHeight and maxHeight
    const newHeight = Math.min(Math.max(scrollHeight, minHeight), maxHeight);

    textarea.style.height = `${newHeight}px`;
  };

  // Adjust height when value changes
  useEffect(() => {
    adjustHeight();
  }, [value]);

  // Adjust height on mount and window resize
  useEffect(() => {
    adjustHeight();

    // Handle window resize (orientation change on mobile)
    window.addEventListener('resize', adjustHeight);
    return () => window.removeEventListener('resize', adjustHeight);
  }, []);

  const handleChange = (e) => {
    onChange?.(e);
    // Adjust height after change
    setTimeout(adjustHeight, 0);
  };

  return (
    <div className="flex flex-col">
      {label && (
        <label
          htmlFor={id}
          className="text-[10px] tracking-[0.2em] uppercase text-white/40 block mb-1.5"
        >
          {label}
          {required && <span className="text-red-400 ml-1">*</span>}
        </label>
      )}
      <textarea
        ref={textareaRef}
        id={id}
        name={name}
        value={value}
        onChange={handleChange}
        onBlur={onBlur}
        placeholder={placeholder}
        disabled={disabled}
        rows={rows}
        className={`
          w-full px-4 py-2.5 rounded-xl
          bg-white/[0.04] border border-white/[0.08]
          text-white/80 text-sm placeholder-white/20
          focus:outline-none focus:border-gold/40
          disabled:opacity-50 disabled:cursor-not-allowed
          resize-none
          transition-colors
          ${className}
        `}
        style={{
          minHeight: `${minHeight}px`,
          maxHeight: `${maxHeight}px`,
          overflow: 'hidden',
        }}
      />
    </div>
  );
}
