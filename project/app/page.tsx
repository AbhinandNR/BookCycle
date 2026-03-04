'use client';

import { motion } from 'framer-motion';
import Header from '@/components/navigation/Header';
import Hero from '@/components/home/Hero';
import FeaturedBooks from '@/components/home/FeaturedBooks';
import GenreCards from '@/components/home/GenreCards';
import WhyBookCycle from '@/components/home/WhyBookCycle';
import Footer from '@/components/Footer';

export default function Home() {
  return (
    <motion.main
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="min-h-screen"
    >
      <Header />
      <Hero />
      <FeaturedBooks />
      <GenreCards />
      <WhyBookCycle />
      <Footer />
    </motion.main>
  );
}