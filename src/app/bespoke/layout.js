// Route-level metadata for /bespoke (page.js is a client component so metadata lives here)
export const metadata = {
  title: 'Commission a Bespoke Piece',
  description:
    'Work directly with our master artisans to commission a one-of-a-kind piece. Choose your style, material, and occasion — fully personalised.',
  openGraph: {
    title: "Commission a Bespoke Piece | Dentaa's Heritage Boutique",
    description: 'Commission a one-of-a-kind piece from our master artisans.',
    type: 'website',
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function BespokeLayout({ children }) {
  return children;
}
