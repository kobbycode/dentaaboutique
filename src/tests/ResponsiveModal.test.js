import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import ResponsiveModal from '../components/admin/responsive/ResponsiveModal';
import { useResponsiveState } from '../hooks/useResponsiveState';

// Mock the responsive hook to test different breakpoints
jest.mock('../hooks/useResponsiveState', () => jest.fn());

// Mock framer-motion's AnimatePresence & motion.div to simply render children
jest.mock('framer-motion', () => ({
  AnimatePresence: ({ children }) => <>{children}</>,
  motion: {
    div: (props) => <div {...props} />,
  },
}));

describe('ResponsiveModal Component', () => {
  const defaultProps = {
    isOpen: true,
    onClose: jest.fn(),
    title: 'Test Modal',
    children: <div>Modal Content</div>,
    footer: <button>Confirm</button>,
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('Property 15.1: Modal renders with correct sizing at mobile breakpoint (sm)', () => {
    useResponsiveState.mockReturnValue('sm');
    render(<ResponsiveModal {...defaultProps} />);
    const modal = screen.getByRole('dialog');
    expect(modal).toBeInTheDocument();
    // Check style width (90% of viewport) – approximate check using style attribute
    expect(modal).toHaveStyle('width: 90%');
  });

  test('Property 15.1: Modal renders with correct sizing at tablet breakpoint (md)', () => {
    useResponsiveState.mockReturnValue('md');
    render(<ResponsiveModal {...defaultProps} />);
    const modal = screen.getByRole('dialog');
    expect(modal).toBeInTheDocument();
    expect(modal).toHaveStyle('width: 85%');
  });

  test('Property 15.1: Modal renders with fixed width at desktop breakpoint (lg)', () => {
    useResponsiveState.mockReturnValue('lg');
    render(<ResponsiveModal {...defaultProps} />);
    const modal = screen.getByRole('dialog');
    expect(modal).toBeInTheDocument();
    expect(modal).toHaveStyle('width: 384px');
  });

  test('Property 15.1: Close button works and calls onClose', () => {
    useResponsiveState.mockReturnValue('sm');
    render(<ResponsiveModal {...defaultProps} />);
    const closeBtn = screen.getByLabelText(/close modal/i);
    fireEvent.click(closeBtn);
    expect(defaultProps.onClose).toHaveBeenCalledTimes(1);
  });

  test('Property 15.1: Clicking backdrop closes the modal (non‑destructive)', () => {
    useResponsiveState.mockReturnValue('sm');
    const { container } = render(<ResponsiveModal {...defaultProps} />);
    // backdrop is the outermost div with class "fixed inset-0"
    const backdrop = container.querySelector('.fixed.inset-0');
    fireEvent.click(backdrop);
    expect(defaultProps.onClose).toHaveBeenCalledTimes(1);
  });

  test('Property 15.1: Pressing Escape key closes the modal', () => {
    useResponsiveState.mockReturnValue('sm');
    render(<ResponsiveModal {...defaultProps} />);
    fireEvent.keyDown(document, { key: 'Escape', code: 'Escape' });
    expect(defaultProps.onClose).toHaveBeenCalledTimes(1);
  });

  test('Property 15.1: Footer actions are rendered', () => {
    useResponsiveState.mockReturnValue('sm');
    render(<ResponsiveModal {...defaultProps} />);
    expect(screen.getByText('Confirm')).toBeInTheDocument();
  });
});
