'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import Image from 'next/image';
import { useParams } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { collection, getDocs, query, where, orderBy } from 'firebase/firestore';
import { getFirebaseDb } from '@/lib/firebaseClient';
import journalPosts from '@/data/journalPosts';

export default function JournalPostPage() {
  const params = useParams();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const staticPost = journalPosts.find(p => p.slug === params.slug);
      try {
        const db = getFirebaseDb();
        const q = query(
          collection(db, 'journal_posts'),
          where('slug', '==', params.slug),
          orderBy('createdAt', 'desc')
        );
        const snap = await getDocs(q);
        const active = snap.docs.filter(d => !d.data()._deleted);
        if (active.length > 0) {
          setPost({ id: active[0].id, ...active[0].data() });
        } else if (staticPost) {
          setPost(staticPost);
        }
      } catch (e) {
        console.error('Error loading journal post:', e);
        if (staticPost) setPost(staticPost);
      }
      setLoading(false);
    }
    load();
  }, [params.slug]);

  if (loading) {
    return (
      <motion.main initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <Navbar />
        <section className="pt-28 sm:pt-36 pb-20 px-4 sm:px-6 lg:px-12 min-h-screen">
          <div className="max-w-3xl mx-auto flex items-center justify-center h-64">
            <div className="flex flex-col items-center gap-3">
              <div className="w-8 h-8 border-2 border-gold border-t-transparent rounded-full animate-spin" />
              <p className="text-xs text-white/30">Loading post...</p>
            </div>
          </div>
        </section>
        <Footer />
      </motion.main>
    );
  }

  if (!post) {
    return (
      <motion.main initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <Navbar />
        <section className="pt-28 sm:pt-36 pb-20 px-4 sm:px-6 lg:px-12 min-h-screen">
          <div className="max-w-3xl mx-auto text-center py-24">
            <div className="w-16 h-16 mx-auto mb-6 rounded-2xl bg-gold/10 border border-gold/20 flex items-center justify-center">
              <svg className="w-8 h-8 text-gold/60" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" />
              </svg>
            </div>
            <h1 className="font-serif text-2xl font-bold text-white mb-2">Post Not Found</h1>
            <p className="text-white/40 text-sm mb-6">The journal post you are looking for does not exist.</p>
            <Link href="/journal" className="btn-gold px-6 py-2.5 rounded-xl text-xs tracking-[0.2em] inline-block">
              Back to Journal
            </Link>
          </div>
        </section>
        <Footer />
      </motion.main>
    );
  }

  return (
    <motion.main initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <Navbar />

      <article className="pt-28 sm:pt-36 pb-20 px-4 sm:px-6 lg:px-12 min-h-screen">
        <div className="max-w-3xl mx-auto">
          <nav className="flex items-center gap-2 text-xs text-white/30 mb-8">
            <Link href="/" className="hover:text-gold transition-colors">Home</Link>
            <span>/</span>
            <Link href="/journal" className="hover:text-gold transition-colors">Journal</Link>
            <span>/</span>
            <span className="text-white/50 truncate max-w-[200px]">{post.title}</span>
          </nav>

          {post.image && (
            <div className="aspect-[16/9] relative rounded-2xl overflow-hidden mb-10 bg-gradient-to-br from-gold/10 via-onyx to-onyx">
              <Image src={post.image} alt={post.title} fill className="object-cover" sizes="(max-width: 768px) 100vw, 768px" priority />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
            </div>
          )}

          <div className="flex items-center gap-3 text-xs text-white/40 mb-4">
            <span className="px-2.5 py-0.5 rounded-full text-[9px] font-semibold bg-gold/15 text-gold border border-gold/25 uppercase tracking-wider">
              {post.category}
            </span>
            <span>{post.date}</span>
            <span className="w-1 h-1 rounded-full bg-white/20" />
            <span>{post.readTime}</span>
          </div>

          <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-6 leading-tight">
            {post.title}
          </h1>

          <div className="text-white/70 text-base leading-relaxed space-y-5 font-light whitespace-pre-wrap">
            {post.content || post.excerpt}
          </div>

          <div className="mt-12 pt-8 border-t border-white/[0.06] flex items-center justify-between">
            <div className="flex items-center gap-3 text-sm text-white/30">
              <span>Written by: {post.author || "Dentaa's Heritage"}</span>
            </div>
            <Link
              href="/journal"
              className="text-[10px] tracking-wider uppercase text-gold/50 hover:text-gold transition-colors inline-flex items-center gap-1.5"
            >
              <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              Back to Journal
            </Link>
          </div>
        </div>
      </article>

      <Footer />
    </motion.main>
  );
}
