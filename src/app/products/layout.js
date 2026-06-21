// Route-level metadata for /products (page.js is a client component so metadata lives here)
export const metadata = {
  title: 'Shop Our Collection',
  description:
    'Browse our collection of premium African fashion — Men\'s smock, Women\'s smock, Kid\'s smock, Bonwire Kente, and Northern Kente.',
  openGraph: {
    title: "Shop Our Collection | Dentaa's Heritage Boutique",
    description: 'Premium African fashion — smocks and handwoven Kente from Ghana.',
    type: 'website',
  },
};

export default function ProductsLayout({ children }) {
  return children;
}
