'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import Image from 'next/image';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { fadeInUp, staggerContainer } from '@/lib/animations';
import { collection, getDocs } from 'firebase/firestore';
import { getFirebaseDb } from '@/lib/firebaseClient';
import journalPosts from '@/data/journalPosts';

const staticPosts = journalPosts;

export default function JournalPage() {
  const [posts, setPosts] = useState([]);
  const [activePost, setActivePost] = useState(null);

  useEffect(() => {
    async function load() {
      try {
        const db = getFirebaseDb();
        const snap = await getDocs(collection(db, 'journal_posts'));
        if (snap.docs.length > 0) {
          const items = snap.docs.map(d => ({ id: d.id, ...d.data() })).filter(d => !d._deleted);
          items.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
          setPosts(items);
        } else {
          setPosts(staticPosts);
        }
      } catch (e) {
        console.error('Error loading journal posts:', e);
        setPosts(staticPosts);
      }
    }
    load();
  }, []);

  return (
    <motion.main initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <Navbar />

      <section className="pt-28 sm:pt-36 pb-20 px-4 sm:px-6 lg:px-12 min-h-screen">
        <div className="max-w-6xl mx-auto">
          <motion.div initial="hidden" animate="visible" variants={staggerContainer} className="mb-12">
            <motion.span variants={fadeInUp} className="text-[10px] tracking-[0.3em] uppercase text-gold/60 mb-4 block">
              The Journal
            </motion.span>
            <motion.h1 variants={fadeInUp} className="font-serif text-4xl sm:text-5xl font-bold text-white mb-4">
              Stories Woven in <span className="text-gold-metallic">Gold</span>
            </motion.h1>
            <motion.p variants={fadeInUp} className="text-white/40 text-sm font-light max-w-xl">
              Heritage, craftsmanship, collector stories — and the threads that connect them all.
            </motion.p>
          </motion.div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {posts.map((post, i) => (
              <motion.article
                key={post.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.5, delay: i * 0.08 }}
                className="group cursor-pointer"
                onClick={() => setActivePost(post)}
              >
                <div className="glass rounded-2xl overflow-hidden h-full border border-white/[0.06] transition-all duration-300 group-hover:border-gold/20 group-hover:shadow-[0_0_30px_rgba(212,175,55,0.06)] flex flex-col justify-between">
                  <div>
                    <div className="aspect-[16/10] relative overflow-hidden bg-gradient-to-br from-gold/10 via-onyx to-onyx flex items-center justify-center">
                      {post.image ? (
                        <Image src={post.image} alt={post.title} fill className="object-cover transition-transform duration-500 group-hover:scale-105" sizes="(max-width: 640px) 100vw, 30vw" />
                      ) : (
                        <svg className="w-12 h-12 text-gold/20" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={0.8} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" />
                        </svg>
                      )}
                      <div className="absolute top-3 left-3">
                        <span className="px-2.5 py-1 rounded-full text-[9px] tracking-wider uppercase bg-white/[0.08] backdrop-blur-md border border-white/10 text-gold">
                          {post.category}
                        </span>
                      </div>
                    </div>

                    <div className="p-5">
                      <div className="flex items-center gap-3 text-[10px] text-white/30 mb-3">
                        <span>{post.date}</span>
                        <span className="w-1 h-1 rounded-full bg-white/20" />
                        <span>{post.readTime}</span>
                      </div>

                      <h2 className="font-serif text-base font-semibold text-white group-hover:text-gold transition-colors mb-2 line-clamp-2 leading-snug">
                        {post.title}
                      </h2>

                      <p className="text-white/40 text-sm font-light leading-relaxed line-clamp-2 mb-4">
                        {post.excerpt}
                      </p>
                    </div>
                  </div>

                  <div className="px-5 pb-5">
                    <span className="text-[10px] tracking-wider uppercase text-gold/50 group-hover:text-gold transition-colors inline-flex items-center gap-1.5">
                      Read More
                      <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                      </svg>
                    </span>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      <AnimatePresence>
        {activePost && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4"
            onClick={() => setActivePost(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="glass-strong rounded-3xl border border-white/[0.1] w-full max-w-2xl max-h-[90vh] overflow-y-auto"
            >
              {activePost.image && (
                <div className="aspect-[16/8] relative w-full bg-onyx">
                  <Image src={activePost.image} alt={activePost.title} fill className="object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
                </div>
              )}
              <div className="p-6 sm:p-8">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3 text-xs text-white/40">
                    <span className="px-2.5 py-0.5 rounded-full text-[9px] font-semibold bg-gold/15 text-gold border border-gold/25 uppercase tracking-wider">
                      {activePost.category}
                    </span>
                    <span>{activePost.date}</span>
                    <span>·</span>
                    <span>{activePost.readTime}</span>
                  </div>
                  <button onClick={() => setActivePost(null)} className="text-white/30 hover:text-white/60 transition-colors">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>

                <h2 className="font-serif text-2xl sm:text-3xl font-bold text-white mb-4 leading-tight">{activePost.title}</h2>
                
                <div className="border-t border-white/[0.06] pt-4 mt-4 text-white/70 text-sm leading-relaxed space-y-4 whitespace-pre-wrap font-light">
                  {activePost.content || activePost.excerpt}
                </div>

                <div className="mt-8 pt-4 border-t border-white/[0.06] flex items-center gap-3 text-xs text-white/30">
                  <span>Written by: {activePost.author || "Dentaa's Heritage"}</span>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <Footer />
    </motion.main>
  );
}
