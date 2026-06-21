# Dentaa's Heritage Boutique — Agent Guide

## Commands
- `npm run dev` — Start dev server
- `npm run build` — Build for production (static export)
- `npm run lint` — Run ESLint
- `npm test` — Run Node.js tests

## Architecture
- Next.js 14 App Router with `output: 'export'` (static export)
- Firebase (Auth, Firestore, Storage) for backend
- Paystack (react-paystack) for payments
- Tailwind CSS + Framer Motion for styling/animations
- Gold/onyx/kente-print visual theme

## Key Conventions
- All pages under `src/app/` — server components by default, add `'use client'` for interactivity
- Metadata in server layout.js files, client components in separate files (e.g. `/products/[id]/page.js` server → `ProductDetailClient.js`)
- Firebase client in `src/lib/firebaseClient.js`, admin SDK (build-time only) in `src/lib/firebaseAdmin.js`
- Product data in `src/data/products.js` with Firestore overrides via `cms_products` and `product_overrides` collections
- Context providers: Auth, Cart, Wishlist, Notification (in `src/context/`)
- Utility libs in `src/lib/` — currency, catalog, cart, animations, mergeProducts
- New components in `src/components/`

## Features Implemented
- Newsletter signup (Footer → Firestore `newsletter` collection)
- Review submission (ProductDetailClient → Firestore `reviews` collection)
- Size selector on product detail page
- Social link fallbacks (empty env vars → no icons shown)
- Shipping cost calculation (checkout page, country-based)
- journal/[slug] dedicated post page
- Internal app notifications (bell in admin sidebar, triggers from orders/contact/bespoke)
- Admin loading.js and error.js
- PWA manifest + service worker (public/)
- Google Analytics (NEXT_PUBLIC_GA_ID env var)
- Admin search on bespoke and coupons pages
- Inventory tracking (quantity field in admin products)
- Firebase Cloud Messaging SW (update config keys in public/firebase-messaging-sw.js)
