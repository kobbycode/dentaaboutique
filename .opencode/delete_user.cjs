const fs = require('fs');
const envContent = fs.readFileSync('.env', 'utf8');
const match = envContent.match(/FIREBASE_PRIVATE_KEY="([^]*?)"/);
let pk = match ? match[1] : null;
console.log('Raw key starts with:', pk ? pk.substring(0, 50) : 'null');
console.log('Has \\n:', pk ? pk.includes('\\n') : 'n/a');
console.log('Has actual newline:', pk ? pk.includes('\n') : 'n/a');
pk = pk.replace(/\\n/g, '\n');
console.log('After replace, key starts with:', pk ? pk.substring(0, 50) : 'null');
console.log('Has actual newline now:', pk ? pk.includes('\n') : 'n/a');
const { cert, getApps, initializeApp } = require('firebase-admin/app');
const { getAuth } = require('firebase-admin/auth');
if (!getApps().length) {
  initializeApp({ credential: cert({ projectId: 'dentaahs-heritage', clientEmail: 'firebase-adminsdk-fbsvc@dentaahs-heritage.iam.gserviceaccount.com', privateKey: pk }) });
}
getAuth().getUserByEmail('info@dentaahheritageboutique.com').then(u => { console.log('Found:', u.uid); return getAuth().deleteUser(u.uid); }).then(() => console.log('Deleted')).catch(e => console.error(e.message));
