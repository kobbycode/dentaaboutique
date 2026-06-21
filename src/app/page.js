'use client';

import { motion } from 'framer-motion';
import Navbar from '@/components/Navbar';
import HeroSection from '@/components/HeroSection';
import FeaturedCollection from '@/components/FeaturedCollection';
import Testimonials from '@/components/Testimonials';
import HeritageStory from '@/components/HeritageStory';
import MapSection from '@/components/MapSection';
import Footer from '@/components/Footer';

export default function Home() {
  return (
    <motion.main
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      <Navbar />
      <HeroSection />
      <FeaturedCollection />
      <Testimonials />
      <HeritageStory />
      <MapSection />
      <Footer />
    </motion.main>
  );
}

