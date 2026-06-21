import admin from 'firebase-admin';
import fs from 'fs';

const sa = JSON.parse(fs.readFileSync('service-account.json', 'utf8'));

admin.initializeApp({
  credential: admin.credential.cert(sa)
});

try {
  const list = await admin.firestore().collection('users').get();
  console.log('Total users:', list.size);
  if (list.size === 0) {
    console.log('No users found in Firestore.');
  }
  list.forEach(doc => {
    const d = doc.data();
    console.log({ uid: doc.id, email: d.email, name: d.name, role: d.role });
  });
} catch (e) {
  console.error('Error:', e.message);
}

await admin.app().delete();
