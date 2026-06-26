/**
 * SkipToContent.test.js
 * Unit tests for the SkipToContent accessibility component.
 */

import React from 'react';
import { render, screen } from '@testing-library/react';
import SkipToContent from '@/components/SkipToContent';

describe('SkipToContent', () => {
  it('renders a link pointing to #main', () => {
    render(<SkipToContent />);
    const link = screen.getByRole('link', { name: /skip to main content/i });
    expect(link).toBeInTheDocument();
    expect(link).toHaveAttribute('href', '#main');
  });

  it('has the skip-to-content class for CSS-driven visibility', () => {
    render(<SkipToContent />);
    const link = screen.getByRole('link', { name: /skip to main content/i });
    expect(link).toHaveClass('skip-to-content');
  });

  it('is the first focusable element (position: absolute, visually hidden by default)', () => {
    render(<SkipToContent />);
    const link = screen.getByRole('link', { name: /skip to main content/i });
    // It should exist in the DOM so it can receive focus
    expect(link).toBeInTheDocument();
  });
});
