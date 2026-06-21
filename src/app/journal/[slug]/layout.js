import journalPosts from '@/data/journalPosts';

export async function generateStaticParams() {
  return journalPosts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }) {
  const post = journalPosts.find((p) => p.slug === params.slug);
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
