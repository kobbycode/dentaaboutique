import './globals.css';
import Providers from './Providers';
import SkipToContent from '@/components/SkipToContent';
import WhatsAppFloat from '@/components/WhatsAppFloat';
import BackToTop from '@/components/BackToTop';
import ScrollToTop from '@/components/ScrollToTop';
import { DEFAULTS } from '@/lib/siteConfigDefaults';
import { OrganizationJsonLd } from '@/components/JsonLd';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://dentaahs-heritage.vercel.app';

export const metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Dentaa's Heritage Boutique — Premium African Fashion",
    template: "%s | Dentaa's Heritage Boutique",
  },
  description:
    'Discover authentic African fashion — premium smocks and handwoven Kente from Ghana. Men\'s smock, Women\'s smock, Kid\'s smock, Bonwire Kente, and Northern Kente.',
  keywords: [
    "Dentaa's Heritage Boutique",
    "Men's smock",
    "Women's smock",
    "Kid's smock",
    'Bonwire Kente',
    'Northern Kente',
    'Ghanaian fashion',
    'African luxury',
    'handwoven',
    'smock',
  ],
  openGraph: {
    title: "Dentaa's Heritage Boutique — Premium African Fashion",
    description:
      'Discover premium African fashion — men\'s smock, women\'s smock, kid\'s smock, Bonwire Kente, and Northern Kente.',
    type: 'website',
    locale: 'en_US',
    siteName: "Dentaa's Heritage Boutique",
    images: [{ url: 'https://res.cloudinary.com/dlu07cuqx/image/upload/v1783574754/IMG-20260703-WA0005_anelfa.jpg', width: 1200, height: 630, alt: "Dentaa's Heritage Boutique" }],
  },
  twitter: {
    card: 'summary_large_image',
    title: "Dentaa's Heritage Boutique — Premium African Fashion",
    description: 'Premium African fashion — smocks and handwoven Kente from Ghana.',
    images: ['https://res.cloudinary.com/dlu07cuqx/image/upload/v1783574754/IMG-20260703-WA0005_anelfa.jpg'],
  },
  robots: {
    index: true,
    follow: true,
  },
  icons: {
    icon: 'https://res.cloudinary.com/dlu07cuqx/image/upload/v1783574754/IMG-20260703-WA0005_anelfa.jpg',
    shortcut: 'https://res.cloudinary.com/dlu07cuqx/image/upload/v1783574754/IMG-20260703-WA0005_anelfa.jpg',
    apple: 'https://res.cloudinary.com/dlu07cuqx/image/upload/v1783574754/IMG-20260703-WA0005_anelfa.jpg',
  },
  manifest: '/manifest.json',
};

const d = DEFAULTS;

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="scroll-smooth">
      <body className="antialiased">
        {/* Skip link must be the very first focusable element */}
        <SkipToContent />
        <Providers>
          <main id="main">
            {children}
          </main>
          <WhatsAppFloat />
          <ScrollToTop />
          <BackToTop />
        </Providers>
        <OrganizationJsonLd
          siteName={d.siteName}
          tagline={d.tagline}
          url={siteUrl}
          logo="https://res.cloudinary.com/dlu07cuqx/image/upload/v1783574754/IMG-20260703-WA0005_anelfa.jpg"
          contact={d.contact}
        />
      </body>
    </html>
  );
}
