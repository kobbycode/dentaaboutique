import { notFound } from 'next/navigation';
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

function makeSlug(name, docId, seen) {
  const base = (name || '').toLowerCase().replace(/\s+/g, '-').replace(/'/g, '') || 'product';
  if (!seen.has(base)) return base;
  const suffixed = base + '-' + docId.slice(-6);
  if (!seen.has(suffixed)) return suffixed;
  return base + '--' + docId.slice(-6);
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

    const seen = new Map();
    return docs.map(d => {
      const docId = d.name.split('/').pop();
      const f = mapFields(d.fields || {});
      const rawSlug = (f.slug || f.name || '').replace(/'/g, '').toLowerCase().replace(/\s+/g, '-');
      const slug = makeSlug(rawSlug || f.name, docId, seen);
      seen.set(slug, true);
      return {
        id: `cms_${docId}`,
        _cms: true,
        name: f.name || '',
        slug,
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

// Generate static params for all CMS product slugs
export async function generateStaticParams() {
  const cmsProds = await getCmsProducts();
  return cmsProds.map((p) => ({ id: p.slug }));
}

function ogPrice(product) {
  if (product.priceType === 'variable' && product.priceMin != null && product.priceMax != null)
    return `\u20B5${product.priceMin} \u2013 \u20B5${product.priceMax}`;
  if (product.price) return `\u20B5${product.price}`;
  return '';
}

// Dynamic per-product SEO metadata
export async function generateMetadata({ params }) {
  const cmsProds = await getCmsProducts();
  const product = resolveProduct(cmsProds, params.id);
  if (!product) return { title: 'Product Not Found' };

  const priceStr = ogPrice(product);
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
  const cmsProds = await getCmsProducts();
  const product = resolveProduct(cmsProds, params.id);
  if (!product) notFound();
  return <ProductDetailClient product={product} />;
}
