const admin = require('firebase-admin');
const fs = require('fs');

// Read from .env (no quotes issues)
const envContent = fs.readFileSync('.env', 'utf8');
const match = envContent.match(/FIREBASE_PRIVATE_KEY_BASE64=(.+)/);
if (!match) {
  console.log('Key not found in .env');
  process.exit(1);
}

let b64 = match[1].trim();
const pem = Buffer.from(b64, 'base64').toString('utf8');

admin.initializeApp({
  credential: admin.credential.cert({
    projectId: 'boutique-f2fcb',
    clientEmail: 'firebase-adminsdk-fbsvc@boutique-f2fcb.iam.gserviceaccount.com',
    privateKey: pem,
  }),
});

const db = admin.firestore();
db.listCollections()
  .then((cols) => {
    console.log('SUCCESS - Collections count:', cols.length);
    if (cols.length > 0) cols.forEach((c) => console.log(' -', c.id));
    else console.log('No collections found (database empty)');
  })
  .catch((err) => {
    console.error('Error:', err.message);
    console.error('Code:', err.code);
  })
  .finally(() => process.exit(0));
