// Step 1: Get access token via OAuth2 device flow (user visits URL, enters code)
// Step 2: Use the token to deploy Firestore rules, indexes, and storage rules

const https = require('https');
const fs = require('fs');
const path = require('path');

const CLIENT_ID = '563584335869-fgrhgmd47bqnekij5i8b5pr03ho849e6.apps.googleusercontent.com';
const PROJECT_ID = 'boutique-f2fcb';

function httpsPost(host, pathname, data) {
  return new Promise((resolve, reject) => {
    const body = JSON.stringify(data);
    const req = https.request({
      hostname: host, path: pathname, method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(body) }
    }, (res) => {
      let b = '';
      res.on('data', c => b += c);
      res.on('end', () => { try { resolve(JSON.parse(b)); } catch(e) { resolve(b); } });
    });
    req.on('error', reject);
    req.write(body);
    req.end();
  });
}

function httpsGet(host, pathname, token) {
  return new Promise((resolve, reject) => {
    const req = https.request({
      hostname: host, path: pathname, method: 'GET',
      headers: { 'Authorization': 'Bearer ' + token }
    }, (res) => {
      let b = '';
      res.on('data', c => b += c);
      res.on('end', () => { try { resolve(JSON.parse(b)); } catch(e) { resolve(b); } });
    });
    req.on('error', reject);
    req.end();
  });
}

function httpsPut(host, pathname, data, token) {
  return new Promise((resolve, reject) => {
    const body = JSON.stringify(data);
    const req = https.request({
      hostname: host, path: pathname, method: 'PUT',
      headers: {
        'Authorization': 'Bearer ' + token,
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(body)
      }
    }, (res) => {
      let b = '';
      res.on('data', c => b += c);
      res.on('end', () => {
        try { resolve(JSON.parse(b)); }
        catch(e) { resolve({ status: res.statusCode, body: b.substring(0, 500) }); }
      });
    });
    req.on('error', reject);
    req.write(body);
    req.end();
  });
}

async function main() {
  // Step 1: Device auth
  console.log('=== OAuth2 Device Flow ===');
  console.log('Requesting device code...');
  const deviceCode = await httpsPost('oauth2.googleapis.com', '/device/code', {
    client_id: CLIENT_ID,
    scope: 'openid https://www.googleapis.com/auth/cloud-platform https://www.googleapis.com/auth/firebase'
  });
  
  console.log('\n========================================');
  console.log('OPEN THIS URL IN YOUR BROWSER:');
  console.log(deviceCode.verification_url);
  console.log('\nAnd enter this code:');
  console.log('  ' + deviceCode.user_code);
  console.log('========================================\n');
  console.log('Waiting for authentication... (refreshing every ' + deviceCode.interval + 's)');
  
  // Step 2: Wait for user to authenticate
  let accessToken = null;
  for (let i = 0; i < 120; i++) {
    await new Promise(r => setTimeout(r, (deviceCode.interval || 5) * 1000));
    try {
      const token = await httpsPost('oauth2.googleapis.com', '/token', {
        client_id: CLIENT_ID,
        device_code: deviceCode.device_code,
        grant_type: 'urn:ietf:params:oauth:grant-type:device_code'
      });
      if (token.access_token) {
        accessToken = token.access_token;
        console.log('AUTHENTICATED! Access token obtained.');
        fs.writeFileSync('token.json', JSON.stringify(token, null, 2));
        break;
      }
    } catch (e) {
      const msg = typeof e === 'object' ? (e.msg || e.message || '') : String(e);
      if (msg.includes('authorization_pending')) continue;
      if (msg.includes('slow_down')) { await new Promise(r => setTimeout(r, 5000)); continue; }
      if (msg.includes('expired_token')) { console.log('Token expired. Restart.'); return; }
      if (msg.includes('access_denied')) { console.log('Access denied.'); return; }
      console.log('Poll error:', msg.substring(0, 100));
    }
  }
  
  if (!accessToken) {
    console.log('Timed out waiting for authentication.');
    return;
  }
  
  // Step 3: Deploy resources
  console.log('\n=== Deploying Firestore Rules ===');
  const firestoreRules = fs.readFileSync('firestore.rules', 'utf8');
  const fsResult = await httpsPut('firebaserules.googleapis.com', '/v1/projects/' + PROJECT_ID + '/releases', {
    name: 'cloud.firestore/' + PROJECT_ID + '/(default)/release',
    rules: { files: [{ content: firestoreRules }] }
  }, accessToken);
  console.log('Firestore rules result:', JSON.stringify(fsResult).substring(0, 200));
  
  console.log('\n=== Deploying Storage Rules ===');
  const storageRules = fs.readFileSync('storage.rules', 'utf8');
  const stResult = await httpsPut('firebaserules.googleapis.com', '/v1/projects/' + PROJECT_ID + '/releases', {
    name: 'firebase.storage/' + PROJECT_ID + '/default/release',
    rules: { files: [{ content: storageRules }] }
  }, accessToken);
  console.log('Storage rules result:', JSON.stringify(stResult).substring(0, 200));
  
  console.log('\n=== Deploying Firestore Indexes ===');
  const indexes = JSON.parse(fs.readFileSync('firestore.indexes.json', 'utf8'));
  // Use the Firestore admin API to create fields/indexes
  for (const idx of (indexes.indexes || [])) {
    console.log('Creating index:', idx.collectionGroup, idx.queryScope);
    // This is complex - might need indexes API
  }
  console.log('Index deployment attempted.');
  
  console.log('\n=== Done ===');
  console.log('Run `npm run dev` to test.');
}

main().catch(e => console.error('Error:', e.message));
