'use client';

import { useRef, useState, useEffect } from 'react';
import { motion, useInView, useScroll, useTransform } from 'framer-motion';
import { staggerContainer, fadeInUp, slideInLeft, slideInRight } from '@/lib/animations';
import KenteSwatch from './KenteSwatch';
import Image from 'next/image';
import { useSiteConfig } from '@/lib/siteConfig';

// Animated count-up hook
function useCountUp(target, isActive, duration = 1800) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!isActive) return;
    const isNum = typeof target === 'number';
    if (!isNum) return;
    let start = 0;
    const step = target / (duration / 16);
    const timer = setInterval(() => {
      start = Math.min(start + step, target);
      setCount(Math.floor(start));
      if (start >= target) clearInterval(timer);
    }, 16);
    return () => clearInterval(timer);
  }, [isActive, target, duration]);
  return count;
}

const stats = [
  { value: 300, display: '300+', label: 'Years of Heritage' },
  { value: 47, display: '47', label: 'Master Weavers' },
  { value: 12, display: '12+', label: 'Royal Regalia' },
  { value: 1, display: '1:1', label: 'Artisan Partnership' },
];

const motifs = [
  { name: 'Sankofa', meaning: 'Return and get it — wisdom in learning from the past' },
  { name: 'Gye Nyame', meaning: 'Except for God — supremacy of the divine' },
  { name: 'Adinkrahene', meaning: 'Chief of the Adinkra symbols — greatness & leadership' },
  { name: 'Duafe', meaning: 'Wooden comb — femininity & care' },
];

function AnimatedStat({ stat, isActive }) {
  const count = useCountUp(stat.value, isActive);
  const suffix = stat.display.replace(/^\d+/, ''); // e.g. '+' or ':'
  const displayVal = typeof stat.value === 'number' && stat.value > 1
    ? `${count}${suffix}`
    : stat.display;
  return (
    <span className="block font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-gold-metallic mb-2">
      {displayVal}
    </span>
  );
}

export default function HeritageStory() {
  const { config } = useSiteConfig();
  const hs = config.homepage.heritageStory;
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-80px' });

  // Parallax for background layers
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const bgY = useTransform(scrollYProgress, [0, 1], ['0%', '-18%']);
  const glowY = useTransform(scrollYProgress, [0, 1], ['0%', '-28%']);

  return (
    <section
      id="heritage"
      ref={ref}
      className="relative py-28 sm:py-36 px-6 lg:px-12 overflow-hidden"
    >
      {/* Animated Kente thread background — parallax */}
      <motion.div
        style={{ y: bgY }}
        className="absolute inset-[-20%] overflow-hidden pointer-events-none"
        aria-hidden="true"
      >
        <svg className="absolute inset-0 w-full h-full opacity-[0.04]">
          <defs>
            <pattern id="kente-diamond" x="0" y="0" width="120" height="120" patternUnits="userSpaceOnUse">
              <polygon points="60,0 120,60 60,120 0,60" fill="none" stroke="#D4AF37" strokeWidth="1" />
              <polygon points="60,15 105,60 60,105 15,60" fill="none" stroke="#D4AF37" strokeWidth="0.5" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#kente-diamond)" />
        </svg>
      </motion.div>

      {/* Parallax glow orbs */}
      <motion.div style={{ y: glowY }} className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
        <motion.div
          className="absolute -top-20 -left-20 w-96 h-96 rounded-full border border-gold/5"
          animate={{
            scale: [1, 1.2, 1],
            rotate: [0, 45, 0],
            opacity: [0.3, 0.6, 0.3],
          }}
          transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
        />
        <motion.div
          className="absolute -bottom-32 -right-32 w-[500px] h-[500px] rounded-full border border-gold/5"
          animate={{
            scale: [1.2, 1, 1.2],
            rotate: [45, 0, 45],
            opacity: [0.2, 0.5, 0.2],
          }}
          transition={{ duration: 25, repeat: Infinity, ease: 'linear' }}
        />
      </motion.div>

      <div className="max-w-7xl mx-auto relative z-10">
        <motion.div
          initial="hidden"
          animate={isInView ? 'visible' : 'hidden'}
          variants={staggerContainer}
          className="text-center mb-20"
        >
          <motion.span
            variants={fadeInUp}
            className="inline-block text-[10px] tracking-[0.3em] uppercase text-gold/70 mb-4"
          >
            {hs.label}
          </motion.span>
          <motion.h2
            variants={fadeInUp}
            className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold text-white mb-4"
          >
            {hs.heading}
          </motion.h2>
          <motion.p
            variants={fadeInUp}
            className="max-w-2xl mx-auto text-white/60 text-sm sm:text-base font-light leading-relaxed"
          >
            {hs.tagline}
          </motion.p>
        </motion.div>

        <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center mb-24">
          <motion.div
            initial="hidden"
            animate={isInView ? 'visible' : 'hidden'}
            variants={slideInLeft}
            className="relative"
          >
              <div className="neumorph-lg rounded-2xl overflow-hidden aspect-[4/3] relative">
              <div className="absolute inset-0">
                <Image
                  src="/kente_royal.png"
                  alt="                {`Kente weave — ${hs.location}`}"
                  fill
                  className="object-cover"
                  sizes="(max-width:1024px) 100vw, 50vw"
                />
              </div>
              <div className="absolute inset-0 bg-gradient-to-tr from-onyx/60 via-transparent to-onyx/30" />
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center">
                  <div className="w-16 h-16 rounded-full bg-gold-metallic mx-auto mb-3 flex items-center justify-center">
                    <span className="text-onyx font-serif text-2xl font-bold">K</span>
                  </div>
                  <p className="text-white/60 text-xs tracking-[0.3em] uppercase">
                    {hs.location}
                  </p>
                </div>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial="hidden"
            animate={isInView ? 'visible' : 'hidden'}
            variants={slideInRight}
            className="space-y-6"
          >
            <h3 className="font-serif text-3xl sm:text-4xl font-bold text-white leading-tight">
              {hs.loomHeading}
            </h3>
            <div className="space-y-5">
              {(hs.motifs || []).map((motif) => (
                <div key={motif.name} className="flex items-start gap-4">
                  <div className="w-8 h-8 rounded-lg bg-gold-subtle border border-gold/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-gold text-xs font-bold font-serif">
                      {motif.name[0]}
                    </span>
                  </div>
                  <div>
                    <span className="font-serif text-sm font-semibold text-gold">
                      {motif.name}
                    </span>
                    <p className="text-white/60 text-sm font-light leading-relaxed">
                      {motif.meaning}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        <motion.div
          initial="hidden"
          animate={isInView ? 'visible' : 'hidden'}
          variants={{
            visible: {
              transition: { staggerChildren: 0.15, delayChildren: 0.4 },
            },
          }}
          className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6"
        >
          {(hs.stats || []).map((stat) => (
            <motion.div
              key={stat.label}
              variants={{
                hidden: { opacity: 0, y: 30 },
                visible: {
                  opacity: 1,
                  y: 0,
                  transition: { duration: 0.6, ease: [0.25, 0.4, 0.25, 1] },
                },
              }}
              className="neumorph rounded-2xl p-6 sm:p-8 text-center"
            >
              <AnimatedStat stat={stat} isActive={isInView} />
              <span className="text-white/60 text-xs sm:text-sm font-light tracking-wide">
                {stat.label}
              </span>
            </motion.div>
          ))}
        </motion.div>

        {/* Meet the Weavers */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ delay: 0.7, duration: 0.8 }}
          className="mt-20 sm:mt-28"
        >
          <div className="text-center mb-12">
            <span className="inline-block text-[10px] tracking-[0.3em] uppercase text-gold/70 mb-3">
              {hs.artisanSection.label}
            </span>
            <h3 className="font-serif text-3xl sm:text-4xl font-bold text-white">
              {hs.artisanSection.heading}
            </h3>
            <p className="text-white/60 text-sm font-light mt-3 max-w-lg mx-auto">
              {hs.artisanSection.tagline}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {((config._weavers || hs.weavers || [])).map((weaver) => (
              <div
                key={weaver.name}
                className="neumorph rounded-2xl p-6 flex flex-col items-center text-center group hover:border-gold/20 border border-transparent transition-all duration-300"
              >
                {/* Avatar ring */}
                <div className="relative mb-5">
                  <div
                    className="w-20 h-20 rounded-full flex items-center justify-center text-2xl font-serif font-bold text-white"
                    style={{ background: `linear-gradient(135deg, ${weaver.accent}60, ${weaver.accent}20)`, border: `2px solid ${weaver.accent}40` }}
                  >
                    {weaver.initials}
                  </div>
                  <div
                    className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full border-2 border-onyx flex items-center justify-center"
                    style={{ backgroundColor: weaver.accent }}
                  >
                    <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  </div>
                </div>

                <h4 className="font-serif text-lg font-bold text-white mb-1">{weaver.name}</h4>
                <p className="text-[10px] tracking-[0.2em] uppercase text-gold/60 mb-3">{weaver.region}</p>

                <div className="flex items-center gap-3 mb-4">
                  <div className="text-center">
                    <span className="block font-serif text-xl font-bold text-gold">{weaver.years}</span>
                    <span className="text-[9px] text-white/40 uppercase tracking-wider">Years</span>
                  </div>
                  <div className="w-px h-8 bg-white/[0.08]" />
                  <div className="text-center">
                    <span className="block text-[10px] text-white/60 font-light leading-snug max-w-[110px]">{weaver.specialty}</span>
                  </div>
                </div>

                <div className="w-full h-px bg-white/[0.05] mb-4" />
                <p className="text-[9px] tracking-[0.2em] uppercase text-gold/50">Certified Master Weaver</p>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
