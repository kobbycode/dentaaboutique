export const categories = [
  { id: 'all', label: 'All', slug: 'all' },
  { id: 'men-smock', label: "Men's Smock", slug: 'men-smock' },
  { id: 'women-smock', label: "Women's Smock", slug: 'women-smock' },
  { id: 'kids-smock', label: "Kid's Smock", slug: 'kids-smock' },
  { id: 'bonwire-kente', label: 'Bonwire Kente', slug: 'bonwire-kente' },
  { id: 'northern-kente', label: 'Northern Kente', slug: 'northern-kente' },
];

export const sizes = ['S (5 yards)', 'M (6 yards)', 'L (8 yards)', 'XL (10 yards)', 'Custom'];

export const products = [
  {
    id: 1,
    name: 'Asante Royal Stole',
    slug: 'asante-royal-stole',
    price: 4800,
    compareAt: 5600,
    category: 'bonwire-kente',
    image: '/products/asante-royal-stole.png?v=3',
    description:
      'Hand-loomed with pure silk and gold-wrapped thread. Worn by paramount chiefs during coronations and the highest state ceremonies. Each thread is blessed by the chief weaver.',
    details: [
      '100% hand-spun silk with 24k gold-wrapped thread accents',
      'Approximately 6 yards (5.5m) by 9 inches (23cm)',
      'Each piece signed and numbered by the master weaver',
      'Includes certificate of authenticity and provenance',
      'Presentation box in mahogany with silk lining',
    ],
    palette: ['#C0392B', '#D4AF37', '#1A1A2E'],
    inStock: true,
    featured: true,
    weavePattern: 'Adwinasa',
    origin: 'Bonwire, Ashanti Region',
    estimatedDelivery: '14–21 business days',
  },
  {
    id: 2,
    name: 'Adwinasa Premium',
    slug: 'adwinasa-premium',
    price: 6200,
    compareAt: null,
    category: 'northern-kente',
    image: '/products/adwinasa-premium.png?v=3',
    description:
      'The most intricate Kente weave — dense, deliberate, and deeply symbolic. Adwinasa means "the pattern is complete," representing the fullness of life and achievement.',
    details: [
      'Premium cotton and silk blend',
      'Approximately 6 yards (5.5m) by 9 inches (23cm)',
      'Full Adwinasa pattern covering the entire length',
      'More than 30 distinct symbolic motifs woven throughout',
      'Hand-delivered in a custom kente-lined chest',
    ],
    palette: ['#C0392B', '#D4AF37', '#2980B9'],
    inStock: true,
    featured: true,
    weavePattern: 'Adwinasa',
    origin: 'Agbozume, Volta Region',
    estimatedDelivery: '21–28 business days',
  },
  {
    id: 3,
    name: 'Modernist Dzenkese',
    slug: 'modernist-dzenkese',
    price: 2900,
    compareAt: 3500,
    category: 'bonwire-kente',
    image: '/products/modernist-dzenkese.png?v=3',
    description:
      'A fusion of ancient weaving technique with clean, modern silhouettes. Designed for the diaspora professional who carries tradition into boardrooms and galas.',
    details: [
      'Fine Egyptian cotton with silk highlights',
      'Approximately 5 yards (4.6m) by 7 inches (18cm) — tailored width',
      'Minimalist geometric motifs with gold accent wefts',
      'Reversible design — wear two looks in one',
      'Machine-washable silk-care blend',
    ],
    palette: ['#2980B9', '#D4AF37', '#F1C40F'],
    inStock: true,
    featured: true,
    weavePattern: 'Dzenkese',
    origin: 'Bonwire, Ashanti Region',
    estimatedDelivery: '10–14 business days',
  },
  {
    id: 4,
    name: 'Bridal Oyeeman',
    slug: 'bridal-oyeeman',
    price: 7500,
    compareAt: null,
    category: 'women-smock',
    image: '/products/bridal-oyeeman.png?v=3',
    description:
      'Couture wedding stole woven with 24k gold-wrapped threads. Oyeeman means "he is fitting for a wife," a pattern that celebrates the dignity of marriage and partnership.',
    details: [
      'Pure silk with real 24k gold-wrapped thread throughout',
      'Approximately 7 yards (6.4m) by 12 inches (30cm) — regal width',
      'Hand-embroidered with the couple\'s names in gold thread',
      'Comes with matching kente cufflinks and pocket square',
      'Heirloom preservation case with humidity control',
    ],
    palette: ['#F1C40F', '#D4AF37', '#FFF8E1'],
    inStock: true,
    featured: true,
    weavePattern: 'Oyeeman',
    origin: 'Bonwire, Ashanti Region',
    estimatedDelivery: '28–45 business days',
  },
  {
    id: 5,
    name: 'Fathia Fathia Strip',
    slug: 'fathia-fathia-strip',
    price: 3500,
    compareAt: 4200,
    category: 'northern-kente',
    image: '/products/fathia-fathia-strip.png?v=3',
    description:
      'Named after the iconic Egyptian-Ghanaian first lady Fathia Nkrumah. This pattern in green and gold represents the enduring bond between nations and the elegance of pan-African leadership.',
    details: [
      'Premium mercerized cotton with silk weft',
      'Approximately 6 yards (5.5m) by 9 inches (23cm)',
      'Traditional strip-weave construction — 24 strips joined',
      'Green symbolizes growth and spiritual renewal',
      'Gold symbolizes royalty, wealth, and eternal life',
    ],
    palette: ['#D4AF37', '#27AE60', '#C0392B'],
    inStock: true,
    featured: true,
    weavePattern: 'Fathia',
    origin: 'Agbozume, Volta Region',
    estimatedDelivery: '10–14 business days',
  },
  {
    id: 6,
    name: 'Ebenezer Regal',
    slug: 'ebenezer-regal',
    price: 5400,
    compareAt: null,
    category: 'bonwire-kente',
    image: '/products/ebenezer-regal.png?v=3',
    description:
      'Deep crimson and gold — reserved for the highest royal occasions. The Ebenezer pattern marks moments of gratitude and divine intervention, often worn at state dedications.',
    details: [
      'Hand-spun silk with metallic gold thread',
      'Approximately 6 yards (5.5m) by 9 inches (23cm)',
      'Crimson dyed with traditional bark and mineral pigments',
      'Features the "Gye Nyame" motif repeated 48 times',
      'Previously owned by Ghanaian royal household (provenance included)',
    ],
    palette: ['#C0392B', '#D4AF37', '#2980B9'],
    inStock: true,
    featured: true,
    weavePattern: 'Ebenezer',
    origin: 'Bonwire, Ashanti Region',
    estimatedDelivery: '14–21 business days',
  },
  {
    id: 7,
    name: 'Sika Futuro',
    slug: 'sika-futuro',
    price: 2100,
    compareAt: null,
    category: 'men-smock',
    image: '/products/sika-futuro.png?v=3',
    description:
      '"Gold Dust" — a lighter, everyday kente for the modern wardrobe. Sika Futuro brings the essence of kente into accessible luxury ready-to-wear.',
    details: [
      'Fine cotton blend with subtle gold lurex threading',
      'Approximately 4 yards (3.7m) by 6 inches (15cm) — scarf width',
      'Fringe-tassel detailing on both ends',
      'Can be worn as a stole, scarf, or headwrap',
      'Packaged in a branded cotton dust bag',
    ],
    palette: ['#D4AF37', '#FFE55C', '#FFF8E1'],
    inStock: true,
    featured: false,
    weavePattern: 'Sika',
    origin: 'Accra, Greater Accra',
    estimatedDelivery: '7–10 business days',
  },
  {
    id: 8,
    name: 'Mpre Hwe Kente',
    slug: 'mpre-hwe-kente',
    price: 4100,
    compareAt: 4900,
    category: 'bonwire-kente',
    image: '/products/mpre-hwe-kente.png?v=3',
    description:
      '"The things that have not yet happened" — a prophetic pattern worn by spiritual leaders and elders. Each strip tells a story of patience and divine timing.',
    details: [
      'Hand-loomed cotton and silk blend',
      'Approximately 6 yards (5.5m) by 9 inches (23cm)',
      'Intricate ituma (weft float) patterns',
      'Seven distinct Adinkra symbols woven into the design',
      'Blessed by the Asantehene\'s spiritual adviser',
    ],
    palette: ['#27AE60', '#D4AF37', '#1A1A2E'],
    inStock: true,
    featured: false,
    weavePattern: 'Mpre Hwe',
    origin: 'Bonwire, Ashanti Region',
    estimatedDelivery: '14–21 business days',
  },
  {
    id: 9,
    name: 'Nkosuo Stole',
    slug: 'nkosuo-stole',
    price: 3300,
    compareAt: null,
    category: 'northern-kente',
    image: '/products/nkosuo-stole.png?v=3',
    description:
      '"Development" or "Progress" — worn at graduations, promotions, and groundbreaking ceremonies. Nkosuo uses vibrant blue and gold to signal forward momentum.',
    details: [
      'Premium cotton with silk accent threads',
      'Approximately 5 yards (4.6m) by 8 inches (20cm)',
      'Blue symbolizes peace, love, and harmony',
      'Gold zigzag patterns represent the path of progress',
      'Popular among academia and corporate leaders',
    ],
    palette: ['#2980B9', '#D4AF37', '#F1C40F'],
    inStock: true,
    featured: false,
    weavePattern: 'Nkosuo',
    origin: 'Agbozume, Volta Region',
    estimatedDelivery: '10–14 business days',
  },
  {
    id: 10,
    name: 'Oyokoman Bridal Set',
    slug: 'oyokoman-bridal-set',
    price: 12000,
    compareAt: 15000,
    category: 'women-smock',
    image: '/products/oyokoman-bridal-set.png?v=3',
    description:
      'The complete bridal regalia — stole, headwrap, and sash for the groom. Oyokoman is the dynastic pattern of the Oyoko clan, from which the Asantehenes descend.',
    details: [
      'Set includes: 1 bridal stole, 1 headwrap (duku), 1 groom\'s sash',
      'All pieces in pure silk with real gold thread',
      'Custom woven with the couple\'s family symbols',
      'Beeswax-polished for a subtle sheen',
      'Includes consultation with the master weaver via video call',
    ],
    palette: ['#C0392B', '#D4AF37', '#F1C40F'],
    inStock: true,
    featured: false,
    weavePattern: 'Oyokoman',
    origin: 'Bonwire, Ashanti Region',
    estimatedDelivery: '45–60 business days',
  },
  {
    id: 11,
    name: 'Aban Royal',
    slug: 'aban-royal',
    price: 8900,
    compareAt: null,
    category: 'bonwire-kente',
    image: '/products/aban-royal.png?v=3',
    description:
      '"Castle" or "Palace" — the most exclusive Kente pattern, reserved for the Asantehene and his court. Aban represents the strength and permanence of the kingdom.',
    details: [
      'Pure silk with heavy gold-wrapped thread throughout',
      'Approximately 7 yards (6.4m) by 12 inches (30cm) — full royal width',
      '30+ symbolic motifs including the castle, sword, and stool',
      'Woven on a special wide loom — only 4 weavers qualified',
      'Includes hand-written history from the chief weaver',
    ],
    palette: ['#D4AF37', '#1A1A2E', '#C0392B'],
    inStock: true,
    featured: false,
    weavePattern: 'Aban',
    origin: 'Bonwire, Ashanti Region',
    estimatedDelivery: '60–90 business days',
  },
  {
    id: 12,
    name: 'Dentaah Heritage Scarf',
    slug: 'dentaah-heritage-scarf',
    price: 850,
    compareAt: null,
    category: 'kids-smock',
    image: '/products/dentaah-heritage-scarf.png?v=3',
    description:
      'The entry point to the world of Kente. A lightweight, versatile scarf handwoven in limited runs. Every purchase supports the preservation of traditional weaving villages.',
    details: [
      'Premium mercerized cotton with gold accent thread',
      'Approximately 3 yards (2.7m) by 5 inches (13cm)',
      'Signature Dentaah pattern — a modern take on classic motifs',
      'Fringed ends hand-twisted by village artisans',
      '5% of proceeds fund weaving scholarships in Bonwire',
    ],
    palette: ['#D4AF37', '#C0392B', '#27AE60'],
    inStock: true,
    featured: false,
    weavePattern: 'Dentaah Signature',
    origin: 'Bonwire, Ashanti Region',
    estimatedDelivery: '5–7 business days',
  },
];

export function getProductBySlug(slug) {
  return products.find((p) => p.slug === slug) || null;
}

export function getProductById(id) {
  return products.find((p) => p.id === Number(id)) || null;
}

export function getFeaturedProducts() {
  return products.filter((p) => p.featured);
}

export function getProductsByCategory(categorySlug) {
  if (!categorySlug || categorySlug === 'all') return products;
  return products.filter((p) => p.category === categorySlug);
}

export function getRelatedProducts(product, count = 3) {
  return products
    .filter((p) => p.id !== product.id && p.category === product.category)
    .slice(0, count);
}
