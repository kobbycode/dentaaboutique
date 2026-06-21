import React from 'react';
import { render, screen } from '@testing-library/react';
import MobileLoadingSpinner, { SkeletonCard, SkeletonTable } from '../components/admin/responsive/MobileLoadingSpinner';

describe('MobileLoadingSpinner Component', () => {
  test('renders spinner with accessible label', () => {
    render(<MobileLoadingSpinner label="Saving data…" />);

    const spinnerContainer = screen.getByRole('status');
    expect(spinnerContainer).toHaveAttribute('aria-live', 'polite');
    expect(screen.getByText('Saving data…')).toBeInTheDocument();
  });

  test('renders skeleton card variant', () => {
    render(<MobileLoadingSpinner variant="skeleton" />);

    expect(screen.getByText(/card/i)).toBeInTheDocument();
    // simple check that skeleton card renders
    const card = screen.getByText(/card/i, { selector: 'div' });
    expect(card).toBeInTheDocument();
  });

  test('SkeletonCard renders placeholder bars', () => {
    render(<SkeletonCard />);
    const bars = screen.getAllByRole('img', { hidden: true }); // not ideal, just check divs with height
    // Instead check that there are divs with background
    const divs = screen.getAllByRole('generic'); // fallback
    expect(divs.length).toBeGreaterThanOrEqual(3);
  });

  test('SkeletonTable renders rows', () => {
    render(<SkeletonTable rows={4} />);
    const rows = screen.getAllByRole('generic');
    expect(rows.length).toBeAtLeast(4);
  });
});