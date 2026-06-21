import crypto from 'crypto';
import fs from 'fs';

const sa = JSON.parse(fs.readFileSync('service-account.json', 'utf8'));

function base64url(str) {
  return Buffer.from(str).toString('base64')
    .replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
}

const header = { alg: 'RS256', typ: 'JWT' };
const now = Math.floor(Date.now() / 1000);
const payload = {
  iss: sa.client_email,
  sub: sa.client_email,
  aud: 'https://oauth2.googleapis.com/token',
  iat: now,
  exp: now + 3600,
  scope: 'https://www.googleapis.com/auth/datastore https://www.googleapis.com/auth/cloud-platform'
};

const message = base64url(JSON.stringify(header)) + '.' + base64url(JSON.stringify(payload));

const sign = crypto.createSign('RSA-SHA256');
sign.update(message);
sign.end();

let sig;
try {
  sig = sign.sign(sa.private_key, 'base64');
} catch (e) {
  console.error('Signing error:', e.message);
  process.exit(1);
}

const jwt = message + '.' + base64url(Buffer.from(sig, 'base64'));
console.log('JWT created, exchanging for token...');

const resp = await fetch('https://oauth2.googleapis.com/token', {
  method: 'POST',
  headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
  body: new URLSearchParams({
    grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
    assertion: jwt
  })
});

const tokenData = await resp.json();
if (tokenData.error) {
  console.error('Token error:', tokenData.error, tokenData.error_description);
  process.exit(1);
}

const accessToken = tokenData.access_token;
console.log('Got access token! Querying Firestore...');

const firestoreResp = await fetch(
  'https://firestore.googleapis.com/v1/projects/dentaahs-heritage/databases/(default)/documents/users?pageSize=1000',
  { headers: { Authorization: `Bearer ${accessToken}` } }
);

const data = await firestoreResp.json();
const docs = data.documents || [];

if (docs.length === 0) {
  console.log('No users found in Firestore.');
  process.exit(0);
}

console.log(`Found ${docs.length} user(s):`);
for (const doc of docs) {
  const fields = doc.fields || {};
  const uid = doc.name.split('/').pop();
  const email = fields.email?.stringValue || 'N/A';
  const role = fields.role?.stringValue || 'N/A';
  const name = fields.name?.stringValue || 'N/A';
  console.log(`  - ${email} | name: ${name} | role: ${role} | uid: ${uid}`);
}
