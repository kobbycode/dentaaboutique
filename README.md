# Dentaah's Kente Store

## Setup

```bash
npm install
npm run dev
```

## Environment Variables

Create a `.env.local` in the project root:

```bash
NEXT_PUBLIC_FIREBASE_API_KEY=
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
NEXT_PUBLIC_FIREBASE_PROJECT_ID=
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
NEXT_PUBLIC_FIREBASE_APP_ID=

FIREBASE_PROJECT_ID=
FIREBASE_CLIENT_EMAIL=
FIREBASE_PRIVATE_KEY=

NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY=
```

Optional social links for the footer:

```bash
NEXT_PUBLIC_SOCIAL_INSTAGRAM=
NEXT_PUBLIC_SOCIAL_YOUTUBE=
NEXT_PUBLIC_SOCIAL_PINTEREST=
NEXT_PUBLIC_SOCIAL_TWITTER=
```

To reset corrupted product data in Firestore:

```bash
node scripts/reset-product-overrides.js
```

`FIREBASE_PRIVATE_KEY` should be the service account private key with newlines escaped (use `\n`).

## Firebase Data Model

- `users/{uid}`
  - `name`: string
  - `email`: string
  - `role`: `customer` | `admin`
  - `createdAt`: ISO string
- `orders/{orderId}`
  - `userId`: uid
  - `email`: string
  - `items`: array
  - `total`: number
  - `status`: `processing` | `shipped` | `delivered`
  - `paystackReference`: string | null
  - `createdAt`: ISO string

## Admin Role

To promote a user to admin (server credentials required):

```bash
node scripts/set-admin.js user@example.com
```

## Deployment (Firebase Hosting)

- Initialize hosting in your Firebase project.
- Use the Firebase CLI "web frameworks" flow for Next.js so SSR routes work correctly.
- Set the environment variables in your deployment environment (Firebase or CI) instead of committing any `.env` files.

