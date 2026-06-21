/**
 * Jest Setup File
 * 
 * Configures Jest environment for testing React components and utilities.
 */

require('@testing-library/jest-dom');

// Mock Next.js router
jest.mock('next/link', () => {
  return ({ children, href }) => {
    return children;
  };
});

jest.mock('next/image', () => ({
  __esModule: true,
  default: (props) => {
    // Mock Image component
    return null;
  },
}));

jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: jest.fn(),
    replace: jest.fn(),
    back: jest.fn(),
  }),
  usePathname: () => '/admin',
  useSearchParams: () => new URLSearchParams(),
}));

// Mock Framer Motion to avoid animation issues in tests
jest.mock('framer-motion', () => ({
  motion: {
    div: ({ children, ...props }) => children,
  },
  AnimatePresence: ({ children }) => children,
}));

// Suppress console errors during tests (optional)
const originalError = console.error;
beforeAll(() => {
  console.error = (...args) => {
    if (
      typeof args[0] === 'string' &&
      args[0].includes('Warning: ReactDOM.render')
    ) {
      return;
    }
    originalError.call(console, ...args);
  };
});

afterAll(() => {
  console.error = originalError;
});
