import { products as catalogProducts } from '@/data/products';

/** Fields stored in Firestore product_overrides */
export function productToOverridePayload(product) {
  return {
    name: product.name ?? null,
    slug: product.slug ?? null,
    priceType: product.priceType || 'fixed',
    price: product.price ?? null,
    priceMin: product.priceMin ?? null,
    priceMax: product.priceMax ?? null,
    compareAt: product.compareAt ?? null,
    category: product.category ?? null,
    image: product.image ?? null,
    description: product.description ?? null,
    inStock: product.inStock ?? true,
    featured: product.featured ?? false,
    weavePattern: product.weavePattern ?? null,
    origin: product.origin ?? null,
    estimatedDelivery: product.estimatedDelivery ?? null,
    details: product.details ?? null,
    palette: product.palette ?? null,
    rating: product.rating ?? null,
    reviews: product.reviews ?? null,
    discountPercent: product.discountPercent || 0,
  };
}

export function mergeProductWithOverride(product, override) {
  if (!override || override._deleted) return null;
  return { ...product, ...override };
}

export function buildProductCatalog({ overrides = {}, cmsProducts = [] } = {}) {
  // CMS products added via admin panel come FIRST, newest first
  const cms = cmsProducts
    .filter((p) => !p._deleted)
    .map((p) => ({
      ...p,
      id: `cms_${p.id}`,
      _cms: true,
      slug: (p.slug || p.name?.toLowerCase().replace(/\s+/g, '-') || '').replace(/'/g, ''),
      image: p.image || null,
      images: p.images || (p.image ? [p.image] : []),
    }))
    .sort((a, b) => {
      // Sort by createdAt descending so newest admin products appear first
      const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      return dateB - dateA;
    });

  // Hardcoded catalog products come after, merged with any admin overrides
  const legacy = catalogProducts
    .map((p) => mergeProductWithOverride(p, overrides[String(p.id)]))
    .filter(Boolean);

  return [...cms, ...legacy];
}
