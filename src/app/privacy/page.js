import LegalPage from '@/components/LegalPage';
import { DEFAULTS } from '@/lib/siteConfigDefaults';
const contact = DEFAULTS.contact;

export const metadata = {
  title: 'Privacy Policy',
  description: 'How Dentaa\'s Heritage Boutique collects, uses, and protects your personal information.',
};

const sections = [
  {
    heading: 'Information We Collect',
    body: [
      'We collect information you provide when creating an account, placing an order, subscribing to our newsletter, or contacting us. This may include your name, email address, phone number, shipping address, and payment reference details.',
      'We also collect usage data such as pages visited and products viewed to improve your shopping experience.',
    ],
  },
  {
    heading: 'How We Use Your Information',
    body: [
      'Your information is used to process orders, respond to enquiries, send order updates, manage your account, and improve our services.',
      'We do not sell your personal data to third parties.',
    ],
  },
  {
    heading: 'Payment Security',
    body: [
      'Payments are processed securely through Paystack. We do not store your full card details on our servers.',
    ],
  },
  {
    heading: 'Contact',
    body: [
      `For privacy-related questions, contact us at ${contact.email} or via WhatsApp at ${contact.phone}.`,
    ],
  },
];

export default function PrivacyPage() {
  return <LegalPage title="Privacy Policy" subtitle="Your Data, Protected" sections={sections} />;
}
