import { cert, getApps, initializeApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { readFileSync } from 'fs';

// Load base64 private key from .env.local
const envContent = readFileSync('.env.local', 'utf8');
const match = envContent.match(/FIREBASE_PRIVATE_KEY_BASE64="([^]*?)"/);
let base64Key = match ? match[1] : null;
if (!base64Key) throw new Error('Could not extract private key base64');
const privateKey = Buffer.from(base64Key, 'base64').toString('utf8');

if (!getApps().length) {
  initializeApp({
    credential: cert({
      projectId: 'dentaahs-heritage',
      clientEmail: 'firebase-adminsdk-fbsvc@dentaahs-heritage.iam.gserviceaccount.com',
      privateKey,
    }),
  });
}

const db = getFirestore();

console.log('--- CMS PRODUCTS (range only) ---');
const cmsSnap = await db.collection('cms_products').get();
cmsSnap.forEach(doc => {
  const data = doc.data();
  if (data.priceType === 'range' || data.priceMin !== undefined || data.priceMax !== undefined) {
    console.log(doc.id, '=> price:', data.price, 'priceMin:', data.priceMin, 'priceMax:', data.priceMax, 'priceType:', data.priceType);
  }
});

console.log('\n--- PRODUCT OVERRIDES (range only) ---');
const overrideSnap = await db.collection('product_overrides').get();
overrideSnap.forEach(doc => {
  const data = doc.data();
  if (data.priceType === 'range' || data.priceMin !== undefined || data.priceMax !== undefined) {
    console.log(doc.id, '=> price:', data.price, 'priceMin:', data.priceMin, 'priceMax:', data.priceMax, 'priceType:', data.priceType);
  }
});
