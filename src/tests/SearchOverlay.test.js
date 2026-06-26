/**
 * SearchOverlay.test.js
 * Accessibility and Fuse.js integration tests for the SearchOverlay component.
 */

import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import SearchOverlay from '@/components/SearchOverlay';

// ── Mocks ───────────────────────────────────────────────────────────────────

jest.mock('@/data/products', () => ({
  categories: [
    { id: 'all', label: 'All' },
    { id: 'kente', label: 'Kente' },
    { id: 'smock', label: 'Smock' },
  ],
}));

jest.mock('@/lib/catalogClient', () => ({
  loadCatalogClient: jest.fn().mockResolvedValue([
    {
      id: '1',
      slug: 'kente-cloth',
      name: 'Kente Cloth',
      category: 'kente',
      description: 'Handwoven Kente',
      weavePattern: 'Bonwire',
      origin: 'Ghana',
      price: 200,
      image: null,
    },
    {
      id: '2',
      slug: 'smock-shirt',
      name: 'Northern Smock',
      category: 'smock',
      description: 'Traditional smock shirt',
      weavePattern: '',
      origin: 'Northern Ghana',
      price: 150,
      image: null,
      featured: true,
    },
  ]),
  applyReviewStats: jest.fn((catalog) => catalog),
  loadApprovedReviewStats: jest.fn().mockResolvedValue([]),
}));

jest.mock('@/lib/currency', () => ({
  formatCurrency: (v) => `GH₵${v}`,
}));

jest.mock('@/hooks/useFocusTrap', () => ({
  useFocusTrap: jest.fn(),
}));

// ── Tests ────────────────────────────────────────────────────────────────────

describe('SearchOverlay — accessibility', () => {
  const onClose = jest.fn();

  beforeEach(() => {
    onClose.mockClear();
  });

  it('does not render when closed', () => {
    render(<SearchOverlay open={false} onClose={onClose} />);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('renders as a dialog with correct ARIA attributes when open', () => {
    render(<SearchOverlay open={true} onClose={onClose} />);
    const dialog = screen.getByRole('dialog');
    expect(dialog).toBeInTheDocument();
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(dialog).toHaveAttribute('aria-label', 'Product search');
  });

  it('has a labelled search input', () => {
    render(<SearchOverlay open={true} onClose={onClose} />);
    const input = screen.getByRole('textbox', { name: /search products/i });
    expect(input).toBeInTheDocument();
  });

  it('calls onClose when Escape is pressed', () => {
    render(<SearchOverlay open={true} onClose={onClose} />);
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('shows search results after typing a query', async () => {
    render(<SearchOverlay open={true} onClose={onClose} />);
    const input = screen.getByRole('textbox', { name: /search products/i });

    await waitFor(() => {
      // Wait for products to load from mocked catalogClient
      expect(screen.queryByText('Popular')).toBeInTheDocument();
    });

    await userEvent.type(input, 'kente');

    await waitFor(() => {
      expect(screen.getByText('Kente Cloth')).toBeInTheDocument();
    });
  });

  it('shows "no results" state for unmatched queries', async () => {
    render(<SearchOverlay open={true} onClose={onClose} />);
    const input = screen.getByRole('textbox', { name: /search products/i });

    await waitFor(() => {
      expect(screen.queryByText('Popular')).toBeInTheDocument();
    });

    await userEvent.type(input, 'xyzzynotaproduct');

    await waitFor(() => {
      expect(screen.getByText(/no results for/i)).toBeInTheDocument();
    });
  });
});
