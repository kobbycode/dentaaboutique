'use client';

/**
 * useResponsiveState Hook – returns the Tailwind‑style breakpoint name.
 * It reads the breakpoint definitions from `src/lib/mobileConfig.js` so
 * the values stay single‑source.
 */

import { useEffect, useState, useCallback } from 'react';
import { breakpoints } from '../../lib/mobileConfig'; // relative to this file

/**
 * Resolve the current breakpoint name based on window.innerWidth.
 * Returns one of: 'sm', 'md', 'lg', 'xl', 'xxl'.
 */
function getBreakpoint(width) {
  if (width < breakpoints.sm) return 'xs'; // fallback for < smallest defined
  if (width < breakpoints.md) return 'sm';
  if (width < breakpoints.lg) return 'md';
  if (width < breakpoints.xl) return 'lg';
  if (width < breakpoints.xxl) return 'xl';
  return 'xxl';
}

/**
 * Hook returning the current breakpoint key.
 * Consumers can simply compare the returned string against Tailwind breakpoints.
 */
export function useResponsiveState() {
  const [breakpoint, setBreakpoint] = useState('lg'); // default to desktop on SSR

  const handleResize = useCallback(() => {
    if (typeof window === 'undefined') return;
    const width = window.innerWidth;
    setBreakpoint(getBreakpoint(width));
  }, []);

  useEffect(() => {
    handleResize(); // initial detection
    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleResize);
    };
  }, [handleResize]);

  return breakpoint;
}

export default useResponsiveState;
