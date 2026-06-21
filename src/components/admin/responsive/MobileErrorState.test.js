/**
 * Unit Tests for MobileErrorState Component
 * 
 * Tests verify that the MobileErrorState component correctly displays error messages,
 * handles retry functionality, and provides accessible fallback options for repeated failures.
 * 
 * Validates: Requirements 17.3, 17.4, 17.5
 */

import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import MobileErrorState from './MobileErrorState';

describe('MobileErrorState Component', () => {
  describe('Component Rendering', () => {
    test('renders error state with message and retry button', () => {
      const mockRetry = jest.fn();
      const testMessage = 'Failed to load orders. Check your connection and try again.';

      render(
        <MobileErrorState message={testMessage} onRetry={mockRetry} />
      );

      // Message should be visible
      expect(screen.getByText(testMessage)).toBeInTheDocument();

      // Retry button should be present with minimum touch target size
      const retryButton = screen.getByRole('button', { name: /try again/i });
      expect(retryButton).toBeInTheDocument();
    });

    test('displays error icon/visual indicator', () => {
      const mockRetry = jest.fn();

      const { container } = render(
        <MobileErrorState message="Test error" onRetry={mockRetry} />
      );

      // Error icon SVG should be present
      const errorIcon = container.querySelector('svg');
      expect(errorIcon).toBeInTheDocument();
    });

    test('renders with proper accessibility attributes', () => {
      const mockRetry = jest.fn();

      const { container } = render(
        <MobileErrorState message="Test error" onRetry={mockRetry} />
      );

      // Should have role="alert" for screen readers
      const alertContainer = container.querySelector('[role="alert"]');
      expect(alertContainer).toBeInTheDocument();

      // Should have aria-live="polite" for dynamic content
      expect(alertContainer).toHaveAttribute('aria-live', 'polite');
    });
  });

  describe('Retry Functionality', () => {
    test('calls onRetry callback when retry button clicked', () => {
      const mockRetry = jest.fn();

      render(
        <MobileErrorState message="Test error" onRetry={mockRetry} />
      );

      const retryButton = screen.getByRole('button', { name: /try again/i });
      fireEvent.click(retryButton);

      expect(mockRetry).toHaveBeenCalledTimes(1);
    });

    test('retry button has proper aria-label for accessibility', () => {
      const mockRetry = jest.fn();

      render(
        <MobileErrorState message="Test error" onRetry={mockRetry} />
      );

      const retryButton = screen.getByRole('button', { name: /retry loading content/i });
      expect(retryButton).toHaveAttribute('aria-label', 'Retry loading content');
    });
  });

  describe('Touch Target Sizing', () => {
    test('retry button has minimum 44px height for touch targets', () => {
      const mockRetry = jest.fn();

      const { container } = render(
        <MobileErrorState message="Test error" onRetry={mockRetry} />
      );

      const retryButton = container.querySelector('button:first-of-type');
      
      // Check if the button has h-11 class (44px height in Tailwind)
      expect(retryButton).toHaveClass('h-11');
    });

    test('all interactive buttons have minimum 44px height', () => {
      const mockRetry = jest.fn();

      const { container } = render(
        <MobileErrorState 
          message="Test error" 
          onRetry={mockRetry} 
          attemptCount={3}
        />
      );

      const buttons = container.querySelectorAll('button, a[href], a[role]');
      buttons.forEach((button) => {
        // Verify button has h-11 (44px) or h-12 (48px) or h-14 (56px) class
        const hasMinHeight = [
          'h-11',
          'h-12',
          'h-14',
          'min-h-96', // Container height, not button
        ].some((cls) => button.className.includes(cls));
        
        if (button.tagName !== 'DIV') {
          // For buttons and links, verify they have height classes
          expect(
            button.className.includes('h-11') || 
            button.className.includes('h-12') ||
            button.className.includes('h-14')
          ).toBe(true);
        }
      });
    });
  });

  describe('Fallback Messaging for Repeated Failures', () => {
    test('does not show fallback options with attemptCount < 3', () => {
      const mockRetry = jest.fn();

      render(
        <MobileErrorState 
          message="Test error" 
          onRetry={mockRetry} 
          attemptCount={1}
        />
      );

      // Fallback options should not be visible
      expect(screen.queryByText(/back to dashboard/i)).not.toBeInTheDocument();
      expect(screen.queryByText(/contact support/i)).not.toBeInTheDocument();
    });

    test('shows fallback options when attemptCount >= 3', () => {
      const mockRetry = jest.fn();

      render(
        <MobileErrorState 
          message="Test error" 
          onRetry={mockRetry} 
          attemptCount={3}
        />
      );

      // Fallback options should be visible
      expect(screen.getByText(/back to dashboard/i)).toBeInTheDocument();
      expect(screen.getByText(/contact support/i)).toBeInTheDocument();
    });

    test('changes error title to "Unable to Load Content" when fallback shown', () => {
      const mockRetry = jest.fn();

      render(
        <MobileErrorState 
          message="Test error" 
          onRetry={mockRetry} 
          attemptCount={3}
        />
      );

      expect(screen.getByText('Unable to Load Content')).toBeInTheDocument();
    });

    test('shows "Connection Error" title when no repeated failures', () => {
      const mockRetry = jest.fn();

      render(
        <MobileErrorState 
          message="Test error" 
          onRetry={mockRetry} 
          attemptCount={0}
        />
      );

      expect(screen.getByText('Connection Error')).toBeInTheDocument();
    });
  });

  describe('Fallback Navigation Options', () => {
    test('back to dashboard link navigates to /admin', () => {
      const mockRetry = jest.fn();

      const { container } = render(
        <MobileErrorState 
          message="Test error" 
          onRetry={mockRetry} 
          attemptCount={3}
        />
      );

      const dashboardLink = screen.getByText(/back to dashboard/i);
      expect(dashboardLink.closest('a')).toHaveAttribute('href', '/admin');
    });

    test('contact support link uses correct email', () => {
      const mockRetry = jest.fn();

      render(
        <MobileErrorState 
          message="Test error" 
          onRetry={mockRetry} 
          attemptCount={3}
        />
      );

      const supportLink = screen.getByRole('link', { name: /contact support/i });
      expect(supportLink).toHaveAttribute('href', 'mailto:support@dentaah.com');
    });

    test('contact support link has proper aria-label', () => {
      const mockRetry = jest.fn();

      render(
        <MobileErrorState 
          message="Test error" 
          onRetry={mockRetry} 
          attemptCount={3}
        />
      );

      const supportLink = screen.getByRole('link', { name: /contact support/i });
      expect(supportLink).toHaveAttribute('aria-label', 'Contact support via email');
    });
  });

  describe('Attempt Count Display', () => {
    test('displays attempt count when 0 < attemptCount < 3', () => {
      const mockRetry = jest.fn();

      render(
        <MobileErrorState 
          message="Test error" 
          onRetry={mockRetry} 
          attemptCount={2}
        />
      );

      expect(screen.getByText(/attempt 2 of 3/i)).toBeInTheDocument();
    });

    test('does not display attempt count when attemptCount is 0', () => {
      const mockRetry = jest.fn();

      render(
        <MobileErrorState 
          message="Test error" 
          onRetry={mockRetry} 
          attemptCount={0}
        />
      );

      expect(screen.queryByText(/attempt.*of 3/i)).not.toBeInTheDocument();
    });

    test('does not display attempt count when attemptCount >= 3', () => {
      const mockRetry = jest.fn();

      render(
        <MobileErrorState 
          message="Test error" 
          onRetry={mockRetry} 
          attemptCount={3}
        />
      );

      expect(screen.queryByText(/attempt.*of 3/i)).not.toBeInTheDocument();
    });
  });

  describe('Actionable Error Messages', () => {
    test('displays custom actionable error message', () => {
      const mockRetry = jest.fn();
      const actionableMessage = 'Failed to load orders. Check your connection and try again.';

      render(
        <MobileErrorState message={actionableMessage} onRetry={mockRetry} />
      );

      expect(screen.getByText(actionableMessage)).toBeInTheDocument();
    });

    test('displays different messages based on error type', () => {
      const mockRetry = jest.fn();
      const timeoutMessage = 'Request timed out. Please try again.';

      render(
        <MobileErrorState message={timeoutMessage} onRetry={mockRetry} />
      );

      expect(screen.getByText(timeoutMessage)).toBeInTheDocument();
    });
  });

  describe('Semantic HTML and Accessibility', () => {
    test('uses semantic HTML for structure', () => {
      const mockRetry = jest.fn();

      const { container } = render(
        <MobileErrorState 
          message="Test error" 
          onRetry={mockRetry}
          attemptCount={3}
        />
      );

      // Check for semantic elements
      const headings = container.querySelectorAll('h2');
      expect(headings.length).toBeGreaterThan(0);
    });

    test('error icon is marked as aria-hidden since it is decorative', () => {
      const mockRetry = jest.fn();

      const { container } = render(
        <MobileErrorState message="Test error" onRetry={mockRetry} />
      );

      // Find the error icon container and verify aria-hidden
      const iconContainer = container.querySelector('[aria-hidden="true"]');
      expect(iconContainer).toBeInTheDocument();
    });
  });

  describe('Visual Theme Consistency', () => {
    test('applies gold/onyx theme classes', () => {
      const mockRetry = jest.fn();

      const { container } = render(
        <MobileErrorState message="Test error" onRetry={mockRetry} />
      );

      // Retry button should have gold color
      const retryButton = screen.getByRole('button', { name: /try again/i });
      expect(retryButton.className).toContain('bg-gold');

      // Error icon background should use red/onyx theme
      const iconContainer = container.querySelector('[aria-hidden="true"]');
      expect(iconContainer.className).toContain('bg-red');
    });

    test('applies proper hover and active states for buttons', () => {
      const mockRetry = jest.fn();

      const { container } = render(
        <MobileErrorState message="Test error" onRetry={mockRetry} />
      );

      const retryButton = screen.getByRole('button', { name: /try again/i });
      
      // Check for hover classes
      expect(retryButton.className).toContain('hover:');
      // Check for active state
      expect(retryButton.className).toContain('active:');
    });
  });

  describe('Error Icon Display', () => {
    test('displays exclamation mark icon', () => {
      const mockRetry = jest.fn();

      const { container } = render(
        <MobileErrorState message="Test error" onRetry={mockRetry} />
      );

      // SVG should be present (the actual icon)
      const svg = container.querySelector('svg');
      expect(svg).toBeInTheDocument();

      // Check for stroke attribute indicating it's an outline icon
      expect(svg).toHaveAttribute('stroke', 'currentColor');
    });

    test('icon background has red accent color', () => {
      const mockRetry = jest.fn();

      const { container } = render(
        <MobileErrorState message="Test error" onRetry={mockRetry} />
      );

      const iconBackground = container.querySelector('[aria-hidden="true"]');
      expect(iconBackground.className).toContain('bg-red-500');
      expect(iconBackground.className).toContain('border-red');
    });
  });

  describe('Component Props', () => {
    test('accepts and uses message prop correctly', () => {
      const mockRetry = jest.fn();
      const customMessage = 'Custom error message';

      render(
        <MobileErrorState message={customMessage} onRetry={mockRetry} />
      );

      expect(screen.getByText(customMessage)).toBeInTheDocument();
    });

    test('accepts and uses onRetry prop as callback', () => {
      const mockRetry = jest.fn();

      render(
        <MobileErrorState message="Test error" onRetry={mockRetry} />
      );

      const retryButton = screen.getByRole('button', { name: /try again/i });
      fireEvent.click(retryButton);

      expect(mockRetry).toHaveBeenCalled();
    });

    test('uses default attemptCount of 0 when not provided', () => {
      const mockRetry = jest.fn();

      render(
        <MobileErrorState message="Test error" onRetry={mockRetry} />
      );

      // Should display "Connection Error" not "Unable to Load Content"
      expect(screen.getByText('Connection Error')).toBeInTheDocument();
      // Fallback options should not be visible
      expect(screen.queryByText(/back to dashboard/i)).not.toBeInTheDocument();
    });

    test('uses provided attemptCount prop', () => {
      const mockRetry = jest.fn();

      render(
        <MobileErrorState 
          message="Test error" 
          onRetry={mockRetry}
          attemptCount={2}
        />
      );

      expect(screen.getByText(/attempt 2 of 3/i)).toBeInTheDocument();
    });
  });

  describe('Responsive Behavior', () => {
    test('component renders in mobile viewport context', () => {
      const mockRetry = jest.fn();

      const { container } = render(
        <MobileErrorState message="Test error" onRetry={mockRetry} />
      );

      // Should have mobile-appropriate spacing
      expect(container.querySelector('[role="alert"]')).toHaveClass('p-6');
      // Should have minimum height for centering
      expect(container.querySelector('[role="alert"]')).toHaveClass('min-h-96');
    });

    test('all text should be readable without truncation', () => {
      const mockRetry = jest.fn();
      const longMessage = 'This is a very long error message that should wrap properly and remain readable on mobile screens without being truncated or hidden';

      render(
        <MobileErrorState message={longMessage} onRetry={mockRetry} />
      );

      expect(screen.getByText(longMessage)).toBeInTheDocument();
    });
  });
});
