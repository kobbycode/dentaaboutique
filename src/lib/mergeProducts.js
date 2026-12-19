/**
 * Build the storefront product catalog from CMS products stored in Firestore.
 * Generates collision-free URL slugs and sorts newest items first.
 */
export function buildProductCatalog({ cmsProducts = [] } = {}) {
  const seen = new Map();
  return cmsProducts
    .filter((p) => !p._deleted)
    .map((p) => {
      const docId = String(p.id);
      const base =
        (p.slug || p.name || '')
          .replace(/'/g, '')
          .toLowerCase()
          .replace(/\s+/g, '-') || 'product';
      let slug = base;
      if (seen.has(slug)) {
        slug = `${base}-${docId.slice(-6)}`;
        if (seen.has(slug)) slug = `${base}--${docId.slice(-6)}`;
      }
      seen.set(slug, true);
      const images = p.images && p.images.length > 0 ? p.images : p.image ? [p.image] : [];
      return {
        ...p,
        id: `cms_${p.id}`,
        _cms: true,
        slug,
        image: p.image || images[0] || null,
        images,
      };
    })
    .sort((a, b) => {
      const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      return dateB - dateA;
    });
}
