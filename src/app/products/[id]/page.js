import { notFound } from 'next/navigation';
import ProductDetailClient from './ProductDetailClient';
import { getCmsProductsServer, formatOgProductPrice } from '@/lib/cmsServer';

// Generate static params for all CMS product slugs
export async function generateStaticParams() {
  const cmsProds = await getCmsProductsServer();
  return cmsProds.map((p) => ({ id: p.slug }));
}

// Dynamic per-product SEO metadata
export async function generateMetadata({ params }) {
  const cmsProds = await getCmsProductsServer();
  const product = resolveProduct(cmsProds, params.id);
  if (!product) return { title: 'Product Not Found' };

  const priceStr = formatOgProductPrice(product);
  const ogDescription = priceStr ? `${priceStr} \u2014 ${product.description}` : product.description;

  return {
    title: product.name,
    description: ogDescription,
    openGraph: {
      title: `${product.name} | Dentaa's Heritage Boutique`,
      description: ogDescription,
      images: product.image ? [{ url: product.image, width: 1000, height: 1250, alt: product.name }] : [],
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: product.name,
      description: ogDescription,
      images: product.image ? [product.image] : [],
    },
  };
}

function resolveProduct(products, param) {
  return products.find((p) => p.slug === param || String(p.id) === String(param));
}

// Server component — resolves product by slug from CMS, then passes to client
export default async function ProductPage({ params }) {
  const cmsProds = await getCmsProductsServer();
  const product = resolveProduct(cmsProds, params.id);
  if (!product) notFound();
  return <ProductDetailClient product={product} />;
}
