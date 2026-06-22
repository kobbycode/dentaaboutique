import dotenv from 'dotenv';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: resolve(__dirname, '../.env.local') });
dotenv.config({ path: resolve(__dirname, '../.env') });

import { cert, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';

function getPrivateKey() {
  const b64 = process.env.FIREBASE_PRIVATE_KEY_BASE64;
  if (b64) return Buffer.from(b64, 'base64').toString('utf8');
  const key = process.env.FIREBASE_PRIVATE_KEY;
  if (!key) return undefined;
  return key.replace(/\\n/g, '\n');
}

const app = initializeApp({
  credential: cert({
    projectId: process.env.FIREBASE_PROJECT_ID,
    clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
    privateKey: getPrivateKey(),
  }),
});

const auth = getAuth(app);
const databaseId = process.env.FIREBASE_DATABASE_ID || '(default)';
const db = getFirestore(app, databaseId);

const email = 'admin@dentaahboutique.com';
const password = 'Dentaa@2024';

async function main() {
  console.log(`Setting up admin user: ${email}`);
  
  let userRecord;
  try {
    userRecord = await auth.getUserByEmail(email);
    console.log(`User already exists with UID: ${userRecord.uid}. Updating password...`);
    await auth.updateUser(userRecord.uid, {
      password: password,
      displayName: 'Admin',
    });
    console.log('Password updated successfully.');
  } catch (error) {
    if (error.code === 'auth/user-not-found') {
      console.log('User does not exist. Creating new user...');
      userRecord = await auth.createUser({
        email: email,
        password: password,
        displayName: 'Admin',
        emailVerified: true,
      });
      console.log(`User created successfully with UID: ${userRecord.uid}`);
    } else {
      throw error;
    }
  }

  // Now create/update the document in Firestore 'users' collection
  const userDocRef = db.collection('users').doc(userRecord.uid);
  await userDocRef.set({
    uid: userRecord.uid,
    name: 'Admin',
    email: email,
    role: 'super_admin', // matches isAdmin (admin or super_admin) check in frontend
    createdAt: new Date().toISOString(),
  }, { merge: true });

  console.log(`Firestore document updated with role 'super_admin' for UID: ${userRecord.uid}`);
  console.log('Admin setup complete!');
}

main().catch(err => {
  console.error('Error setting up admin user:', err);
  process.exit(1);
});
