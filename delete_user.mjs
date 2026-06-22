import { cert, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { readFileSync } from 'fs';

const envContent = readFileSync('.env', 'utf8');
const match = envContent.match(/FIREBASE_PRIVATE_KEY="([^]*?)"/);
let privateKey = match ? match[1] : null;
if (!privateKey) throw new Error('Could not extract private key');
privateKey = privateKey.replace(/\\n/g, '\n');

if (!getApps().length) {
  initializeApp({
    credential: cert({
      projectId: 'boutique-f2fcb',
      clientEmail: 'firebase-adminsdk-fbsvc@boutique-f2fcb.iam.gserviceaccount.com',
      privateKey,
    }),
  });
}

try {
  const user = await getAuth().getUserByEmail('info@dentaahheritageboutique.com');
  console.log('Found user:', user.uid);
  await getAuth().deleteUser(user.uid);
  console.log('User deleted successfully');
} catch (e) {
  console.error('Error:', e.message);
}
