'use client';

import { useEffect } from 'react';

/**
 * useFocusTrap — traps keyboard focus inside the given ref element while `active` is true.
 *
 * Usage:
 *   const ref = useRef(null);
 *   useFocusTrap(ref, isOpen);
 *
 * @param {React.RefObject} containerRef - ref attached to the focusable container element
 * @param {boolean} active - whether the trap is currently active
 */
export function useFocusTrap(containerRef, active) {
  useEffect(() => {
    if (!active || !containerRef.current) return;

    const container = containerRef.current;

    const FOCUSABLE_SELECTORS = [
      'a[href]',
      'button:not([disabled])',
      'input:not([disabled])',
      'select:not([disabled])',
      'textarea:not([disabled])',
      '[tabindex]:not([tabindex="-1"])',
      'details > summary',
    ].join(', ');

    const getFocusable = () =>
      Array.from(container.querySelectorAll(FOCUSABLE_SELECTORS)).filter(
        (el) => !el.closest('[hidden]') && !el.closest('[aria-hidden="true"]')
      );

    const handleKeyDown = (e) => {
      if (e.key !== 'Tab') return;

      const focusable = getFocusable();
      if (focusable.length === 0) {
        e.preventDefault();
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (e.shiftKey) {
        // Shift+Tab — wrap from first to last
        if (document.activeElement === first) {
          e.preventDefault();
          last.focus();
        }
      } else {
        // Tab — wrap from last to first
        if (document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    // Move focus into the container on mount
    const focusable = getFocusable();
    if (focusable.length > 0) {
      // Small delay to ensure animations have started
      const timer = setTimeout(() => focusable[0].focus(), 50);
      container.addEventListener('keydown', handleKeyDown);

      return () => {
        clearTimeout(timer);
        container.removeEventListener('keydown', handleKeyDown);
      };
    }

    container.addEventListener('keydown', handleKeyDown);
    return () => container.removeEventListener('keydown', handleKeyDown);
  }, [containerRef, active]);
}
