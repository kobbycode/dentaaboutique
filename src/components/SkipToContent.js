import React from 'react';

/**
 * SkipToContent – a hidden link that becomes visible when focused.
 * Improves keyboard navigation for screen‑reader users.
 * Place this component as the first child in the root layout.
 */
const SkipToContent = () => (
  <a
    href="#main"
    className="skip-to-content absolute left-0 top-0 p-2 bg-gold-900 text-white rounded-b-md focus:translate-y-0 transition-transform -translate-y-full"
  >
    Skip to main content
  </a>
);

export default SkipToContent;
