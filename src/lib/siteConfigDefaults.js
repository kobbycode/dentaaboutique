
function deepMerge(defaults, overrides) {
  const result = { ...defaults };
  for (const key of Object.keys(overrides)) {
    if (overrides[key] !== undefined) {
      if (
        typeof defaults[key] === 'object' && !Array.isArray(defaults[key]) && defaults[key] !== null &&
        typeof overrides[key] === 'object' && !Array.isArray(overrides[key]) && overrides[key] !== null
      ) {
        result[key] = deepMerge(defaults[key], overrides[key]);
      } else {
        result[key] = overrides[key];
      }
    }
  }
  return result;
}

export function mergeDefaults(data) {
  return deepMerge(DEFAULTS, data);
}

export const DEFAULTS = {
  siteName: "Dentaa's Heritage Boutique",
  tagline: 'Premium African Fashion',
  foundedYear: 2024,
  hero: {
    headline: 'Woven Royalty',
    subtitle: 'Quality and Affordable',
    cta: 'Explore Collections',
  },
  about: {
    mission: 'Preserving the Art of Kente Weaving',
    description: 'For centuries, the Kente cloth has been more than fabric — it is a language woven in silk and cotton, a chronicle of kings, a map of proverbs.',
    heroLabel: 'Our Story',
    heroHeading: 'Where Heritage Becomes Wearable',
    heroTagline: "Dentaa's Heritage Boutique was born from a single belief: that the threads connecting us to our ancestors should be woven into the fabric of our daily lives.",
    quote: '"Kente is not woven with the hands alone — it is woven with the soul of the ancestors."',
    quoteAttribution: '— Master Weaver, Bonwire',
    missionLabel: 'Our Mission',
    valuesLabel: 'Our Values',
    valuesHeading: 'Woven with Purpose',
    values: [
      {
        title: 'Authenticity',
        desc: 'Every piece is hand-loomed in Ghana by master weavers. No machines, no shortcuts, no imitations.',
        icon: 'M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z',
      },
      {
        title: 'Heritage',
        desc: 'We preserve the ancient art of Kente weaving by connecting contemporary collectors with living tradition.',
        icon: 'M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4',
      },
      {
        title: 'Community',
        desc: 'Fair wages for weavers, scholarships for apprentices. Your purchase funds the next generation of artisans.',
        icon: 'M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z',
      },
    ],
    ctaLabel: 'Experience the Heritage',
    ctaTagline: 'Every piece tells a story. Find the one that speaks to you.',
    ctaPrimary: 'Explore Collection',
    ctaSecondary: 'Commission Bespoke',
  },
  contact: {
    phone: '+233 24 577 9175',
    whatsapp: 'https://wa.me/233245779175',
    email: 'hello@dentaahs.com',
    address: 'Accra-Ofankor Barrier',
  },
  shippingRates: {
    Ghana: 0,
    Nigeria: 150,
    'United States': 350,
    'United Kingdom': 300,
    'South Africa': 200,
    Other: 250,
  },
  bespoke: {
    patterns: [
      { id: 'adwinasa', label: 'Adwinasa Premium', subLabel: 'Full Pattern · Silk & Cotton', multiplier: 1.4 },
      { id: 'dzenkese', label: 'Modernist Dzenkese', subLabel: 'Geometric · Cotton-Silk Blend', multiplier: 1.0 },
      { id: 'oyeeman', label: 'Bridal Oyeeman', subLabel: 'Wedding Stole · 24k Gold Thread', multiplier: 1.6 },
      { id: 'fathia', label: 'Fathia Fathia Strip', subLabel: 'Pan-African · Strip Weave', multiplier: 1.1 },
      { id: 'sika', label: 'Sika Futuro', subLabel: 'Gold Dust · Everyday Kente', multiplier: 0.9 },
      { id: 'aban', label: 'Aban Royal', subLabel: 'Palace Grade · Pure Silk', multiplier: 1.8 },
      { id: 'nkosuo', label: 'Nkosuo Stole', subLabel: 'Development · Blue & Gold', multiplier: 1.3 },
      { id: 'mpre-hwe', label: 'Mpre Hwe Kente', subLabel: 'Prophetic · Silk & Cotton', multiplier: 1.2 },
    ],
    materials: [
      { id: 'cotton', label: 'Premium Cotton', subLabel: 'Breathable, everyday', pricePerYard: 350 },
      { id: 'silk', label: 'Hand-Spun Silk', subLabel: 'Lustrous, ceremonial', pricePerYard: 650 },
      { id: 'silk-gold', label: 'Silk + 24k Gold Thread', subLabel: 'Royal occasions only', pricePerYard: 1200 },
    ],
    occasions: ['Wedding', 'Coronation', 'Graduation', 'Corporate Event', 'Festival', 'Religious Ceremony', 'Everyday Luxury', 'Other'],
  },
  navLinks: [
    { label: 'Shop', href: '/products' },
    { label: 'Collections', href: '/#collections' },
    { label: 'Our Story', href: '/about' },
    { label: 'Bespoke', href: '/bespoke' },
    { label: 'Journal', href: '/journal' },
    { label: 'Contact', href: '/contact' },
  ],
  socialProof: {
    rating: '4.9',
    collectors: '500+',
    shipsAbroad: true,
  },
  homepage: {
    featuredCollection: {
      label: 'Curated Collection',
      heading: 'The Regal Edit',
      tagline: 'Each piece is a numbered edition, hand-signed by the master weaver who created it.',
      cta: 'View Full Collection',
    },
    testimonials: {
      label: 'Collector Stories',
      heading: 'Voices of the Kingdom',
      tagline: 'From Kumasi to London, from Lagos to Washington — the threads connect us all.',
    },
    heritageStory: {
      label: 'The Legacy',
      heading: 'Woven Through Generations',
      tagline: 'Kente is not merely fabric. It is a woven language — each pattern a proverb, each color a virtue. From the looms of Bonwire to the palaces of Accra, these threads carry the soul of a people.',
      loomHeading: 'The Language of the Loom',
      location: 'Bonwire, Ashanti Region',
      stats: [
        { value: 300, display: '300+', label: 'Years of Heritage' },
        { value: 47, display: '47', label: 'Master Weavers' },
        { value: 12, display: '12+', label: 'Royal Regalia' },
        { value: 1, display: '1:1', label: 'Artisan Partnership' },
      ],
      motifs: [
        { name: 'Sankofa', meaning: 'Return and get it — wisdom in learning from the past' },
        { name: 'Gye Nyame', meaning: 'Except for God — supremacy of the divine' },
        { name: 'Adinkrahene', meaning: 'Chief of the Adinkra symbols — greatness & leadership' },
        { name: 'Duafe', meaning: 'Wooden comb — femininity & care' },
      ],
      artisanSection: {
        label: 'Artisan Partnership',
        heading: 'Meet the Weavers',
        tagline: 'Every Dentaah piece is hand-signed by the master who created it. Here are some of the custodians of this living craft.',
      },
    },
    mapSection: {
      badge: 'Visit Our Store',
      heading: 'Find Us in Accra',
      tagline: 'Accra-Ofankor Barrier — come experience our collection in person',
    },
  },
  checkout: {
    orderPrefix: 'DK-',
    deliveryNote: 'What happens next? Our master weavers in Bonwire have been notified. Each piece is hand-loomed and typically takes 4–8 weeks. You will receive tracking updates in your account as the order moves through each stage.',
    steps: ['Processing', 'Confirmed', 'Weaving', 'Quality Check', 'Shipped'],
  },
  _weavers: [
    { name: 'Kwame Asante', region: 'Bonwire, Ashanti', years: 42, specialty: 'Adwinasa & Royal Patterns', initials: 'KA', accent: '#C0392B' },
    { name: 'Abena Oforiwaa', region: 'Kumasi, Ashanti', years: 31, specialty: 'Bridal & Ceremonial Weaves', initials: 'AO', accent: '#D4AF37' },
    { name: 'Kofi Mensah', region: 'Ntonso, Ashanti', years: 28, specialty: 'Contemporary Fusion', initials: 'KM', accent: '#2980B9' },
  ],
  footer: {
    newsletter: {
      label: 'The Kente Dispatch',
      heading: 'Stories Woven in Gold',
      tagline: 'New collections, weaver stories, and heritage insights — delivered monthly.',
      successMessage: 'Welcome to the inner circle. Watch your inbox.',
    },
    links: {
      collections: [
        { label: "Men's Smock", href: '/products?category=men-smock' },
        { label: "Women's Smock", href: '/products?category=women-smock' },
        { label: "Kid's Smock", href: '/products?category=kids-smock' },
        { label: 'Bonwire Kente', href: '/products?category=bonwire-kente' },
        { label: 'Northern Kente', href: '/products?category=northern-kente' },
      ],
      company: [
        { label: 'Our Story', href: '/about' },
        { label: 'Heritage', href: '/#heritage' },
        { label: 'Bespoke Commission', href: '/bespoke' },
        { label: 'Journal', href: '/journal' },
        { label: 'Careers', href: '/careers' },
      ],
      support: [
        { label: 'Contact Us', href: '/contact' },
        { label: 'Privacy Policy', href: '/privacy' },
        { label: 'Terms of Service', href: '/terms' },
        { label: 'Shipping Policy', href: '/shipping' },
      ],
    },
    brandTagline: 'Premium African fashion — authentic smocks and handwoven Kente from Ghana. Style meets heritage.',
    bottomTagline: 'Quality and Affordable.',
  },
};
