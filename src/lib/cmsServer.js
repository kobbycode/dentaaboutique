import { getEffectiveUnitPrice } from './pricing';

function field(v, fallback = '') {
  if (!v) return fallback;
  const t = Object.keys(v)[0];
  if (t === 'nullValue') return null;
  if (t === 'numberValue' || t === 'integerValue') return Number(v[t]);
  if (t === 'booleanValue') return v[t] === 'true' || v[t] === true;
  if (t === 'arrayValue') return (v[t]?.values || []).map((item) => field(item));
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

export async function getCmsProductsServer() {
  try {
    const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
    const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || 'boutique-f2fcb';
    if (!apiKey) return [];

    const dbId = process.env.NEXT_PUBLIC_FIREBASE_DATABASE_ID || '(default)';
    const baseUrl = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/${dbId}/documents/cms_products`;

    const allDocs = [];
    let pageToken = '';
    do {
      const url = `${baseUrl}?pageSize=200&key=${apiKey}${pageToken ? `&pageToken=${encodeURIComponent(pageToken)}` : ''}`;
      const res = await fetch(url);
      if (!res.ok) {
        console.error('CMS fetch failed:', res.status);
        break;
      }
      const data = await res.json();
      if (Array.isArray(data.documents)) {
        allDocs.push(...data.documents);
      }
      pageToken = data.nextPageToken || '';
    } while (pageToken);

    const seen = new Map();
    return allDocs
      .map((d) => {
        const docId = d.name.split('/').pop();
        const f = mapFields(d.fields || {});
        if (f._deleted) return null;
        const rawSlug = (f.slug || f.name || '').replace(/'/g, '').toLowerCase().replace(/\s+/g, '-');
        const slug = makeSlug(rawSlug || f.name, docId, seen);
        seen.set(slug, true);
        const images = Array.isArray(f.images) ? f.images.filter(Boolean) : [];
        const image = f.image || images[0] || null;
        return {
          id: `cms_${docId}`,
          _cms: true,
          name: f.name || '',
          slug,
          price: Number(f.price) || 0,
          priceType: f.priceType || 'fixed',
          priceMin: f.priceMin ? Number(f.priceMin) : undefined,
          priceMax: f.priceMax ? Number(f.priceMax) : undefined,
          compareAt: f.compareAt ? Number(f.compareAt) : null,
          discountPercent: f.discountPercent ? Number(f.discountPercent) : 0,
          quantity: f.quantity != null && f.quantity !== '' ? Number(f.quantity) : null,
          category: f.category || '',
          description: f.description || '',
          inStock: f.inStock ?? true,
          featured: f.featured ?? false,
          image,
          images,
          details:
            Array.isArray(f.details) && f.details.length > 0
              ? f.details
              : ['100% hand-spun premium craftsmanship', 'Traditional strip-weave construction', 'Includes certificate of authenticity'],
          palette: Array.isArray(f.palette) && f.palette.length > 0 ? f.palette : ['#C0392B', '#D4AF37', '#1A1A2E'],
          rating: Number(f.rating) || 5,
          reviews: Number(f.reviews) || 0,
          weavePattern: f.weavePattern || 'Traditional',
          origin: f.origin || 'West Africa',
          estimatedDelivery: f.estimatedDelivery || '14–21 business days',
        };
      })
      .filter(Boolean);
  } catch (e) {
    console.error('Error fetching CMS products:', e);
    return [];
  }
}

export function formatOgProductPrice(product) {
  if (product.priceType === 'range' && product.priceMin != null && product.priceMax != null) {
    return `\u20B5${product.priceMin} \u2013 \u20B5${product.priceMax}`;
  }
  const unitPrice = getEffectiveUnitPrice(product);
  if (unitPrice) return `\u20B5${unitPrice}`;
  return '';
}
