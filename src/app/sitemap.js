import { getCmsProductsServer } from '@/lib/cmsServer';

const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://dentaahs-heritage.vercel.app').replace(/\/$/, '');

async function getJournalSlugs() {
  try {
    const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
    const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || 'boutique-f2fcb';
    if (!apiKey) return [];
    const dbId = process.env.NEXT_PUBLIC_FIREBASE_DATABASE_ID || '(default)';
    const url = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/${dbId}/documents/journal_posts?pageSize=200&key=${apiKey}`;
    const res = await fetch(url);
    if (!res.ok) return [];
    const data = await res.json();
    return (data.documents || [])
      .map((d) => {
        const f = d.fields || {};
        if (f._deleted?.booleanValue) return null;
        return f.slug?.stringValue || null;
      })
      .filter(Boolean);
  } catch {
    return [];
  }
}

export default async function sitemap() {
  const staticRoutes = [
    { path: '/', priority: 1.0 },
    { path: '/products', priority: 0.9 },
    { path: '/about', priority: 0.8 },
    { path: '/bespoke', priority: 0.8 },
    { path: '/journal', priority: 0.8 },
    { path: '/contact', priority: 0.7 },
    { path: '/faq', priority: 0.7 },
    { path: '/careers', priority: 0.5 },
    { path: '/privacy', priority: 0.5 },
    { path: '/shipping', priority: 0.5 },
    { path: '/terms', priority: 0.5 },
  ];

  const [products, journalSlugs] = await Promise.all([
    getCmsProductsServer(),
    getJournalSlugs(),
  ]);

  const productEntries = products.map((p) => ({
    url: `${siteUrl}/products/${p.slug}`,
    priority: 0.7,
  }));

  const journalEntries = journalSlugs.map((slug) => ({
    url: `${siteUrl}/journal/${slug}`,
    priority: 0.6,
  }));

  return [
    ...staticRoutes.map((r) => ({
      url: `${siteUrl}${r.path}`,
      priority: r.priority,
    })),
    ...productEntries,
    ...journalEntries,
  ];
}
