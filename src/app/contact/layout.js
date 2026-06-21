import { DEFAULTS } from '@/lib/siteConfigDefaults';
const contact = DEFAULTS.contact;
const siteName = DEFAULTS.siteName;

export const metadata = {
  title: 'Contact Us',
  description:
    `Get in touch with ${siteName}. Visit our store at ${contact.address}, WhatsApp us, or send a message through our contact form.`,
  openGraph: {
    title: `Contact Us | ${siteName}`,
    description: `Visit us at ${contact.address} or reach out via WhatsApp, email, or our contact form.`,
    type: 'website',
    url: '/contact',
  },
};

export default function ContactLayout({ children }) {
  return children;
}
