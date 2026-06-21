import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import MobileErrorState from '../components/admin/responsive/MobileErrorState';

// Mock next/link and TouchButton
jest.mock('next/link', () => {
  const MockLink = ({ children, href }) => <a href={href}>{children}</a>;
  MockLink.displayName = 'MockLink';
  return MockLink;
});

jest.mock('../TouchButton', () => {
  const MockTouchButton = ({ children, onClick, className }) => (
    <button onClick={onClick} className={className}>
      {children}
    </button>
  );
  MockTouchButton.displayName = 'MockTouchButton';
  return MockTouchButton;
});

describe('MobileErrorState Component', () => {
  const defaultProps = {
    message: 'Failed to load orders. Check your connection and try again.',
    onRetry: jest.fn(),
    attemptCount: 0,
  };

  test('renders error message and retry button', () => {
    render(<MobileErrorState {...defaultProps} />);

    expect(screen.getByText(/Failed to load orders/i)).toBeInTheDocument();
    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(screen.getByText('Try Again')).toBeInTheDocument();
  });

  test('retry button has minimum 44px height', () => {
    render(<MobileErrorState {...defaultProps} />);

    const retryButton = screen.getByRole('button', { name: /retry loading content/i });
    expect(retryButton).toHaveStyle('min-height: 44px');
  });

  test('shows fallback options after 3 failed attempts', () => {
    render(<MobileErrorState {...defaultProps} attemptCount={3} />);

    expect(screen.getByText(/Multiple attempts unsuccessful/i)).toBeInTheDocument();
    expect(screen.getByText('Back to Dashboard')).toBeInTheDocument();
    expect(screen.getByText('Contact Support')).toBeInTheDocument();
  });

  test('calls onRetry when retry button is clicked', () => {
    const onRetry = jest.fn();
    render(<MobileErrorState {...defaultProps} onRetry={onRetry} />);

    fireEvent.click(screen.getByRole('button', { name: /retry loading content/i }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  test('shows attempt count when attempts are made', () => {
    render(<MobileErrorState {...defaultProps} attemptCount={2} />);

    expect(screen.getByText('Attempt 2 of 3')).toBeInTheDocument();
  });
});