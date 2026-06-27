async function getJournalPosts() {
  try {
    const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
    const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || 'boutique-f2fcb';
    if (!apiKey) return [];

    const dbId = process.env.NEXT_PUBLIC_FIREBASE_DATABASE_ID || '(default)';
    const url = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/${dbId}/documents/journal_posts?key=${apiKey}`;
    const res = await fetch(url);
    if (!res.ok) { console.error('Journal fetch failed:', res.status); return []; }

    const data = await res.json();
    const docs = data.documents || [];

    return docs
      .map(d => {
        const f = (d.fields || {});
        const field = (name, fallback = '') => {
          const v = f[name];
          if (!v) return fallback;
          const t = Object.keys(v)[0];
          if (t === 'stringValue' || t === 'string') return v[t] ?? fallback;
          if (t === 'timestampValue') return v[t] ?? fallback;
          return String(v[t] ?? fallback);
        };
        return {
          slug: field('slug') || d.name.split('/').pop(),
          title: field('title'),
          excerpt: field('excerpt'),
          content: field('content'),
          date: field('date'),
          author: field('author', "Dentaa's Heritage"),
          category: field('category'),
          readTime: field('readTime'),
          image: field('image', null),
          _deleted: field('_deleted') === 'true',
        };
      })
      .filter(p => !p._deleted);
  } catch (e) {
    console.error('Error fetching journal posts:', e);
    return [];
  }
}

export async function generateStaticParams() {
  const posts = await getJournalPosts();
  return posts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }) {
  const posts = await getJournalPosts();
  const post = posts.find((p) => p.slug === params.slug);
  if (!post) {
    return { title: 'Post Not Found' };
  }
  return {
    title: post.title,
    description: post.excerpt,
    openGraph: {
      title: `${post.title} | Dentaa's Heritage Boutique`,
      description: post.excerpt,
    },
  };
}

export default function JournalPostLayout({ children }) {
  return children;
}
