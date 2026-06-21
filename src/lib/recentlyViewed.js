const STORAGE_KEY = 'dentaah-recently-viewed';
const MAX_ITEMS = 8;

export function getRecentlyViewed() {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (e) { console.error('getRecentlyViewed error:', e); return []; }
}

export function addRecentlyViewed(product) {
  try {
    let items = getRecentlyViewed();
    items = items.filter(i => i.id !== product.id);
    items.unshift({
      id: product.id,
      slug: product.slug || product.id,
      name: product.name,
      price: product.price,
      image: product.image || null,
      category: product.category,
      palette: product.palette || ['#C0392B', '#D4AF37', '#1A1A2E'],
    });
    items = items.slice(0, MAX_ITEMS);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch (e) { console.error('addRecentlyViewed error:', e); }
}
