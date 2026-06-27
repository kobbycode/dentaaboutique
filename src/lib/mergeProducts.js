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

export function buildProductCatalog({ overrides = {}, cmsProducts = [] } = {}) {
  // CMS products added via admin panel come FIRST, newest first
  const seen = new Map();
  const cms = cmsProducts
    .filter((p) => !p._deleted)
    .map((p) => {
      const docId = String(p.id);
      const base = (p.slug || p.name || '').replace(/'/g, '').toLowerCase().replace(/\s+/g, '-') || 'product';
      let slug = base;
      if (seen.has(slug)) {
        slug = base + '-' + docId.slice(-6);
        if (seen.has(slug)) slug = base + '--' + docId.slice(-6);
      }
      seen.set(slug, true);
      return {
        ...p,
        id: `cms_${p.id}`,
        _cms: true,
        slug,
        image: p.image || null,
        images: p.images || (p.image ? [p.image] : []),
      };
    })
    .sort((a, b) => {
      const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      return dateB - dateA;
    });

  return cms;
}
