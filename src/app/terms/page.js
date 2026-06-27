import LegalPage from '@/components/LegalPage';
import { DEFAULTS } from '@/lib/siteConfigDefaults';
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://dentaahs-heritage.vercel.app';
const contact = DEFAULTS.contact;

export const metadata = {
  title: 'Terms of Service',
  description: 'Terms and conditions for shopping at Dentaa\'s Heritage Boutique.',
};

const sections = [
  {
    heading: 'Acceptance of Terms',
    body: [
      `By using ${siteUrl} you agree to these terms. If you do not agree, please do not use our website.`,
    ],
  },
  {
    heading: 'Products & Authenticity',
    body: [
      'We sell authentic handwoven Kente and premium African fashion. Product images represent the style and craftsmanship of each piece; natural variations in handwoven textiles are expected and celebrated.',
      'Prices are listed in Ghana Cedis (GHS) unless otherwise stated.',
    ],
  },
  {
    heading: 'Orders & Payment',
    body: [
      'An order is confirmed once payment is successfully processed through Paystack. We reserve the right to cancel orders affected by pricing errors or stock unavailability.',
    ],
  },
  {
    heading: 'Returns & Exchanges',
    body: [
      'Due to the bespoke and handcrafted nature of many items, returns are handled on a case-by-case basis. Contact us within 7 days of delivery if there is an issue with your order.',
    ],
  },
  {
    heading: 'Contact',
    body: [
      `Questions about these terms? Reach us at ${contact.email}.`,
    ],
  },
];

export default function TermsPage() {
  return <LegalPage title="Terms of Service" subtitle="Shopping With Us" sections={sections} />;
}
