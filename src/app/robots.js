const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://dentaahs-heritage.vercel.app').replace(/\/$/, '');

export default function robots() {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/admin', '/api/'],
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
