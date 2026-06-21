import { collection, getDocs, query, limit, where } from 'firebase/firestore';
import { getFirebaseDb } from '@/lib/firebaseClient';
import { buildProductCatalog } from '@/lib/mergeProducts';
import { REVIEW_STATUS_APPROVED } from '@/lib/status';

const catalogCache = new Map();
const CACHE_TTL = 120_000;
const CATALOG_KEY = '__catalog__';

export async function loadCatalogClient() {
  const cached = catalogCache.get(CATALOG_KEY);
  if (cached && Date.now() - cached.ts < CACHE_TTL) return cached.data;

  const db = getFirebaseDb();
  const [cmsSnap, overrideSnap] = await Promise.all([
    getDocs(query(collection(db, 'cms_products'), limit(200))),
    getDocs(query(collection(db, 'product_overrides'), limit(200))),
  ]);

  const cmsProducts = cmsSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
  const overrides = {};
  overrideSnap.docs.forEach((d) => {
    overrides[d.id] = d.data();
  });

  const data = buildProductCatalog({ overrides, cmsProducts });
  catalogCache.set(CATALOG_KEY, { data, ts: Date.now() });
  return data;
}

/* Invalidate cache (call after CMS update in admin) */
export function invalidateCatalogCache() {
  catalogCache.delete(CATALOG_KEY);
}

/* Approximate total review count — uses an aggregation-aware limit */
let reviewStatsCache = null;
let reviewStatsTs = 0;

export async function loadApprovedReviewStats() {
  if (reviewStatsCache && Date.now() - reviewStatsTs < CACHE_TTL) return reviewStatsCache;

  const db = getFirebaseDb();
  /* Use a composite query: only approved reviews, capped at 1000 */
  const q = query(
    collection(db, 'reviews'),
    where('status', '==', REVIEW_STATUS_APPROVED),
    limit(1000)
  );
  const snap = await getDocs(q);
  const stats = {};

  snap.docs.forEach((docSnap) => {
    const data = docSnap.data();
    if (data._deleted) return;
    const productId = String(data.productId || '');
    if (!productId) return;

    if (!stats[productId]) {
      stats[productId] = { total: 0, count: 0 };
    }

    stats[productId].total += Number(data.rating || 0);
    stats[productId].count += 1;
  });

  const result = Object.fromEntries(
    Object.entries(stats).map(([productId, value]) => [
      productId,
      {
        rating: value.count ? Math.round(value.total / value.count) : 0,
        reviews: value.count,
      },
    ])
  );

  reviewStatsCache = result;
  reviewStatsTs = Date.now();
  return result;
}

export function invalidateReviewStatsCache() {
  reviewStatsCache = null;
  reviewStatsTs = 0;
}

export function applyReviewStats(products, statsMap = {}) {
  if (!products) return [];
  return products.map((product) => {
    const s = statsMap[String(product.id)];
    if (!s) return { ...product, rating: 0, reviews: 0 };
    return { ...product, rating: s.rating, reviews: s.reviews };
  });
}
