import LegalPage from '@/components/LegalPage';
import { DEFAULTS } from '@/lib/siteConfigDefaults';
const contact = DEFAULTS.contact;

export const metadata = {
  title: 'Shipping Policy',
  description: 'Shipping and delivery information for Dentaa\'s Heritage Boutique.',
};

const sections = [
  {
    heading: 'Domestic Shipping (Ghana)',
    body: [
      `Orders within Ghana are dispatched from ${contact.address}. Standard delivery typically takes 3–7 business days depending on your location.`,
      'You will receive a confirmation once your order is shipped.',
    ],
  },
  {
    heading: 'International Shipping',
    body: [
      'We ship abroad to Nigeria, the United States, the United Kingdom, South Africa, and other destinations. International delivery typically takes 10–21 business days.',
      'Customs duties and import taxes may apply and are the responsibility of the recipient.',
    ],
  },
  {
    heading: 'Shipping Costs',
    body: [
      'Shipping fees are calculated at checkout based on your destination and order weight. Made-to-order and bespoke pieces may require additional lead time before dispatch.',
    ],
  },
  {
    heading: 'Order Tracking',
    body: [
      `Registered customers can view order status in their account. For assistance, contact us on WhatsApp at ${contact.phone}.`,
    ],
  },
];

export default function ShippingPage() {
  return <LegalPage title="Shipping Policy" subtitle="Delivery & Dispatch" sections={sections} />;
}
