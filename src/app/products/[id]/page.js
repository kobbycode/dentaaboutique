import { notFound } from 'next/navigation';
import { getProductBySlug, getProductById, products } from '@/data/products';
import ProductDetailClient from './ProductDetailClient';

function field(v, fallback = '') {
  if (!v) return fallback;
  const t = Object.keys(v)[0];
  if (t === 'numberValue' || t === 'integerValue') return Number(v[t]);
  if (t === 'booleanValue') return v[t] === 'true' || v[t] === true;
  if (t === 'arrayValue') return (v[t]?.values || []).map(item => field(item));
  if (t === 'mapValue') return mapFields(v[t]?.fields || {});
  return String(v[t] ?? fallback);
}
function mapFields(fields) {
  const out = {};
  for (const [k, v] of Object.entries(fields || {})) out[k] = field(v);
  return out;
}

async function getCmsProducts() {
  try {
    const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
    const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || 'boutique-f2fcb';
    if (!apiKey) return [];

    const dbId = process.env.NEXT_PUBLIC_FIREBASE_DATABASE_ID || '(default)';
    const url = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/${dbId}/documents/cms_products?key=${apiKey}`;
    const res = await fetch(url);
    if (!res.ok) { console.error('CMS fetch failed:', res.status); return []; }

    const data = await res.json();
    const docs = data.documents || [];

    return docs.map(d => {
      const f = mapFields(d.fields || {});
      return {
        id: `cms_${d.name.split('/').pop()}`,
        _cms: true,
        name: f.name || '',
        slug: (f.slug || f.name?.toLowerCase().replace(/\s+/g, '-') || '').replace(/'/g, ''),
        price: Number(f.price) || 0,
        priceType: f.priceType || 'fixed',
        priceMin: f.priceMin ? Number(f.priceMin) : undefined,
        priceMax: f.priceMax ? Number(f.priceMax) : undefined,
        category: f.category || '',
        description: f.description || '',
        inStock: f.inStock ?? true,
        featured: f.featured ?? false,
        image: f.image || null,
        images: f.images || [],
        details: f.details || ['100% hand-spun premium craftsmanship', 'Traditional strip-weave construction', 'Includes certificate of authenticity'],
        palette: f.palette || ['#C0392B', '#D4AF37', '#1A1A2E'],
        rating: Number(f.rating) || 5,
        reviews: Number(f.reviews) || 0,
        weavePattern: f.weavePattern || 'Traditional',
        origin: f.origin || 'West Africa',
        estimatedDelivery: f.estimatedDelivery || '14–21 business days',
      };
    });
  } catch (e) {
    console.error('Error fetching CMS products:', e);
    return [];
  }
}

// Generate static params for all product slugs
export async function generateStaticParams() {
  const staticPaths = products.map((p) => ({ id: p.slug }));
  const cmsProds = await getCmsProducts();
  const cmsPaths = cmsProds.map((p) => ({ id: p.slug }));
  return [...staticPaths, ...cmsPaths];
}

// Dynamic per-product SEO metadata
export async function generateMetadata({ params }) {
  let product = getProductBySlug(params.id) ?? getProductById(params.id);
  if (!product) {
    const cmsProds = await getCmsProducts();
    product = cmsProds.find((p) => p.slug === params.id || String(p.id) === String(params.id));
  }
  if (!product) return { title: 'Product Not Found' };

  return {
    title: product.name,
    description: product.description,
    openGraph: {
      title: `${product.name} | Dentaa's Heritage Boutique`,
      description: product.description,
      images: product.image ? [{ url: product.image, width: 1000, height: 1250, alt: product.name }] : [],
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: product.name,
      description: product.description,
      images: product.image ? [product.image] : [],
    },
  };
}

// Server component — resolves product by slug OR numeric id, then passes to client
export default async function ProductPage({ params }) {
  let product = getProductBySlug(params.id) ?? getProductById(params.id);
  if (!product) {
    const cmsProds = await getCmsProducts();
    product = cmsProds.find((p) => p.slug === params.id || String(p.id) === String(params.id));
  }
  if (!product) notFound();
  return <ProductDetailClient product={product} />;
}
