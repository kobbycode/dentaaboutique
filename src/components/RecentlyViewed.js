'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { getRecentlyViewed } from '@/lib/recentlyViewed';
import { loadCatalogClient } from '@/lib/catalogClient';
import EmptyState from './EmptyState';
import { formatCurrency } from '@/lib/currency';

export default function RecentlyViewed() {
  const [items, setItems] = useState([]);

  useEffect(() => {
    async function load() {
      const recent = getRecentlyViewed();
      if (recent.length === 0) return;
      try {
        const catalog = await loadCatalogClient();
        const catalogIds = new Set(catalog.map(p => String(p.id)));
        setItems(recent.filter(i => catalogIds.has(String(i.id))));
      } catch {
        setItems(recent);
      }
    }
    load();
  }, []);

  if (items.length === 0) return null;

  return (
    <section className="mt-16 mb-8">
      <h3 className="font-serif text-lg font-bold text-white mb-4">
        Recently <span className="text-gold-metallic">Viewed</span>
      </h3>
      <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-none">
        {items.map((item) => (
          <Link key={item.id} href={`/products/${item.slug}`} className="shrink-0 w-28 group">
            <motion.div
              whileHover={{ y: -4 }}
              className="neumorph rounded-xl overflow-hidden mb-2"
            >
              <div className="aspect-[3/4] relative">
                {item.image ? (
                  <Image src={item.image} alt={item.name} fill className="object-cover" sizes="112px" />
                ) : (
                  <EmptyState message="No image" />
                )}
              </div>
            </motion.div>
            <p className="text-[10px] text-white/70 truncate group-hover:text-gold transition-colors">{item.name}</p>
            <p className="text-[9px] text-gold-metallic font-medium">
              {item.priceType === 'range' && item.priceMin && item.priceMax
                ? `${formatCurrency(item.priceMin)} – ${formatCurrency(item.priceMax)}`
                : formatCurrency(item.price)}
            </p>
          </Link>
        ))}
      </div>
    </section>
  );
}
