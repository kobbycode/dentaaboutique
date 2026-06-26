/**
 * CartDrawer.test.js
 * Accessibility-focused unit tests for CartDrawer.
 */

import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import CartDrawer from '@/components/CartDrawer';

// ── Mocks ───────────────────────────────────────────────────────────────────

jest.mock('@/context/CartContext', () => ({
  useCart: () => ({
    items: [
      {
        id: 'prod-1',
        name: 'Kente Cloth',
        size: 'M',
        qty: 2,
        price: 150,
        image: null,
      },
    ],
    removeItem: jest.fn(),
    updateQty: jest.fn(),
    subtotal: 300,
    itemCount: 2,
    appliedCoupon: null,
    couponDiscount: 0,
    couponError: null,
    couponLoading: false,
    applyCoupon: jest.fn(),
    removeCoupon: jest.fn(),
    total: 300,
  }),
}));

jest.mock('@/hooks/useFocusTrap', () => ({
  useFocusTrap: jest.fn(),
}));

// ── Tests ────────────────────────────────────────────────────────────────────

describe('CartDrawer — accessibility', () => {
  const onClose = jest.fn();

  beforeEach(() => {
    onClose.mockClear();
  });

  it('renders as a dialog with correct ARIA attributes when open', () => {
    render(<CartDrawer open={true} onClose={onClose} />);
    const dialog = screen.getByRole('dialog');
    expect(dialog).toBeInTheDocument();
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(dialog).toHaveAttribute('aria-label', 'Shopping cart');
  });

  it('does not render dialog when closed', () => {
    render(<CartDrawer open={false} onClose={onClose} />);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('has a labelled close button', () => {
    render(<CartDrawer open={true} onClose={onClose} />);
    const closeBtn = screen.getByRole('button', { name: /close cart/i });
    expect(closeBtn).toBeInTheDocument();
  });

  it('qty decrease button has descriptive aria-label', () => {
    render(<CartDrawer open={true} onClose={onClose} />);
    expect(
      screen.getByRole('button', { name: /decrease quantity of kente cloth/i })
    ).toBeInTheDocument();
  });

  it('qty increase button has descriptive aria-label', () => {
    render(<CartDrawer open={true} onClose={onClose} />);
    expect(
      screen.getByRole('button', { name: /increase quantity of kente cloth/i })
    ).toBeInTheDocument();
  });

  it('remove button has descriptive aria-label', () => {
    render(<CartDrawer open={true} onClose={onClose} />);
    expect(
      screen.getByRole('button', { name: /remove kente cloth from cart/i })
    ).toBeInTheDocument();
  });

  it('coupon input has an aria-label', () => {
    render(<CartDrawer open={true} onClose={onClose} />);
    const input = screen.getByRole('textbox', { name: /coupon code/i });
    expect(input).toBeInTheDocument();
  });

  it('calls onClose when the close button is clicked', () => {
    render(<CartDrawer open={true} onClose={onClose} />);
    fireEvent.click(screen.getByRole('button', { name: /close cart/i }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
