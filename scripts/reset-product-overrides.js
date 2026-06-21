import { readFileSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';
import { config } from 'dotenv';

const __dirname = dirname(fileURLToPath(import.meta.url));
config({ path: resolve(__dirname, '..', '.env') });

import { initializeApp, cert, getApps } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { products } from '../src/data/products.js';
import { productToOverridePayload } from '../src/lib/mergeProducts.js';

function initAdmin() {
  if (getApps().length) return getFirestore();

  const projectId = process.env.FIREBASE_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  let privateKey = process.env.FIREBASE_PRIVATE_KEY;

  if (!projectId || !clientEmail || !privateKey) {
    throw new Error('Missing FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, or FIREBASE_PRIVATE_KEY in .env');
  }

  privateKey = privateKey.replace(/\\n/g, '\n');

  initializeApp({
    credential: cert({ projectId, clientEmail, privateKey }),
  });

  return getFirestore();
}

async function run() {
  const db = initAdmin();
  const batch = db.batch();

  for (const product of products) {
    const id = String(product.id);
    const ref = db.collection('product_overrides').doc(id);
    batch.set(ref, productToOverridePayload(product), { merge: false });
  }

  await batch.commit();
  process.stdout.write(`Reset ${products.length} product overrides from catalog defaults.\n`);
}

run().catch((e) => {
  process.stderr.write(`${e?.message || e}\n`);
  process.exit(1);
});
