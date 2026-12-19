# Dentaa's Heritage Boutique — Agent Guide

## Commands
- `npm run dev` — Start dev server
- `npm run build` — Build for production (Next.js App Router on Vercel)
- `npm run lint` — Run ESLint
- `npm test` — Run Jest unit tests
- `node --test tests/*.test.js` — Run Node native tests

## Architecture
- Next.js 14 App Router hosted on Vercel (`https://dentaahs-heritage.vercel.app`)
- Firebase (Auth, Firestore, Storage) for backend; `src/lib/firebaseAdmin.js` for server-side API routes
- Pay on Delivery + WhatsApp inquiry (`src/lib/whatsapp.js`) for checkout and product inquiries
- Tailwind CSS + Framer Motion for styling/animations
- Gold/onyx/kente-print visual theme

## Key Conventions
- All pages under `src/app/` — server components by default, add `'use client'` for interactivity
- Metadata in server `layout.js` or `page.js` files, client components in separate files (e.g. `/products/[id]/page.js` server → `ProductDetailClient.js`)
- Firebase client in `src/lib/firebaseClient.js` (uses static `process.env.NEXT_PUBLIC_*` dot-access so Next.js inlines env vars in client bundles)
- Server catalog helper in `src/lib/cmsServer.js`, client catalog loader in `src/lib/catalogClient.js` (`cms_products` collection)
- Server-side order validation & stock decrement in `src/app/api/orders/route.js` (with fallback to Firestore client SDK when Admin credentials are unavailable) and optional Resend email alerts in `src/lib/orderEmail.js`
- Context providers: Auth, Cart, Wishlist, Notification (in `src/context/`)
- Utility libs in `src/lib/` — `currency`, `pricing`, `whatsapp`, `cart`, `catalogClient`, `mergeProducts`, `animations`, `siteConfig`
- Dynamic SEO routes: `src/app/robots.js` and `src/app/sitemap.js`

## Features Implemented
- Pay on Delivery checkout + pre-filled WhatsApp inquiry with product picture URLs
- Inventory quantity enforcement across product pages, cart reducer, and `/api/orders`
- Newsletter signup (Footer → Firestore `newsletter` collection)
- Review submission (ProductDetailClient → Firestore `reviews` collection)
- Size selector on product detail page
- Social link fallbacks (empty env vars → no icons shown)
- Shipping cost calculation (checkout page & `/api/orders`, country-based)
- `journal/[slug]` dedicated post page
- Internal app notifications (bell in admin sidebar, triggers from orders/contact/bespoke)
- Admin loading.js and error.js + modular product modal/card components (`src/components/admin/`)
- PWA manifest + service worker (`public/`)
- Google Analytics (`NEXT_PUBLIC_GA_ID` env var)
- Admin search on bespoke and coupons pages
- Firebase Cloud Messaging SW (update config keys in `public/firebase-messaging-sw.js`)
