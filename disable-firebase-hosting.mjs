// disable-firebase-hosting.mjs
// Deletes the Firebase Hosting site using the service account credentials

import fs from 'fs';
import https from 'https';
import crypto from 'crypto';

const sa = JSON.parse(fs.readFileSync('service-account.json', 'utf8'));

function base64url(buf) {
  return buf.toString('base64').replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
}

function httpsPost(hostname, path, headers, body) {
  return new Promise((resolve, reject) => {
    const req = https.request({ hostname, path, method: 'POST', headers }, (res) => {
      let data = '';
      res.on('data', c => data += c);
      res.on('end', () => resolve({ status: res.statusCode, body: data }));
    });
    req.on('error', reject);
    req.write(body);
    req.end();
  });
}

function httpsDelete(hostname, path, headers) {
  return new Promise((resolve, reject) => {
    const req = https.request({ hostname, path, method: 'DELETE', headers }, (res) => {
      let data = '';
      res.on('data', c => data += c);
      res.on('end', () => resolve({ status: res.statusCode, body: data }));
    });
    req.on('error', reject);
    req.end();
  });
}

async function run() {
  // 1. Build JWT
  const now = Math.floor(Date.now() / 1000);
  const header = base64url(Buffer.from(JSON.stringify({ alg: 'RS256', typ: 'JWT' })));
  const payload = base64url(Buffer.from(JSON.stringify({
    iss: sa.client_email,
    sub: sa.client_email,
    aud: 'https://oauth2.googleapis.com/token',
    iat: now,
    exp: now + 3600,
    scope: 'https://www.googleapis.com/auth/firebase https://www.googleapis.com/auth/cloud-platform'
  })));

  const toSign = `${header}.${payload}`;
  const sign = crypto.createSign('RSA-SHA256');
  sign.write(toSign);
  sign.end();
  const sig = base64url(sign.sign(sa.private_key));
  const jwt = `${toSign}.${sig}`;

  // 2. Exchange JWT for access token
  console.log('🔑 Getting access token...');
  const tokenBody = `grant_type=urn%3Aietf%3Aparams%3Aoauth%3Agrant-type%3Ajwt-bearer&assertion=${jwt}`;
  const tokenRes = await httpsPost('oauth2.googleapis.com', '/token', {
    'Content-Type': 'application/x-www-form-urlencoded',
    'Content-Length': Buffer.byteLength(tokenBody)
  }, tokenBody);

  const tokenJson = JSON.parse(tokenRes.body);
  if (!tokenJson.access_token) {
    console.error('❌ Failed to get access token:', tokenRes.body);
    process.exit(1);
  }
  console.log('✅ Access token obtained');

  const accessToken = tokenJson.access_token;
  const projectId = sa.project_id;
  const siteId = projectId; // default site ID matches project ID

  // 3. Delete the Firebase Hosting site
  console.log(`🗑️  Deleting Firebase Hosting site: ${siteId}...`);
  const deleteRes = await httpsDelete('firebasehosting.googleapis.com',
    `/v1beta1/projects/${projectId}/sites/${siteId}`,
    {
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json'
    }
  );

  console.log(`Response status: ${deleteRes.status}`);
  if (deleteRes.status === 200 || deleteRes.status === 204) {
    console.log('✅ Firebase Hosting site deleted successfully!');
    console.log(`   dentaahs-heritage.web.app is now offline.`);
  } else if (deleteRes.status === 403) {
    console.error('❌ Permission denied. The service account may not have hosting.sites.delete permission.');
    console.error(deleteRes.body);
  } else if (deleteRes.status === 404) {
    console.log('ℹ️  Site not found — it may already be deleted.');
  } else {
    console.error('❌ Unexpected response:', deleteRes.status, deleteRes.body);
  }
}

run().catch(console.error);
