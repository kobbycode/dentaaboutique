// Attempt OAuth2 device flow using the Firebase CLI's known client ID
// This outputs a URL for the user to visit, then waits for them to paste the verification code back

const https = require('https');
const readline = require('readline');

const CLIENT_ID = '563584335869-fgrhgmd47bqnekij5i8b5pr03ho849e6.apps.googleusercontent.com';
const SCOPE = 'openid https://www.googleapis.com/auth/cloud-platform https://www.googleapis.com/auth/firebase';

function httpsPost(hostname, path, data) {
  return new Promise((resolve, reject) => {
    const postData = JSON.stringify(data);
    const options = {
      hostname, path, method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData)
      }
    };
    const req = https.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => body += chunk);
      res.on('end', () => {
        try { resolve(JSON.parse(body)); }
        catch(e) { reject(new Error('Parse error: ' + body.substring(0, 200))); }
      });
    });
    req.on('error', reject);
    req.write(postData);
    req.end();
  });
}

async function main() {
  console.log('1. Requesting device code...');
  const deviceCode = await httpsPost('oauth2.googleapis.com', '/device/code', {
    client_id: CLIENT_ID,
    scope: SCOPE
  });
  
  console.log('\n========================================');
  console.log('2. OPEN THIS URL IN YOUR BROWSER:');
  console.log(deviceCode.verification_url);
  console.log('\n   And enter this code:');
  console.log('   ' + deviceCode.user_code);
  console.log('========================================\n');
  
  // Poll for token
  console.log('3. Waiting for you to authenticate (polling every 5s)...');
  const interval = deviceCode.interval * 1000 || 5000;
  
  for (let i = 0; i < 120; i++) { // Poll up to 10 minutes
    await new Promise(r => setTimeout(r, interval));
    try {
      const token = await httpsPost('oauth2.googleapis.com', '/token', {
        client_id: CLIENT_ID,
        device_code: deviceCode.device_code,
        grant_type: 'urn:ietf:params:oauth:grant-type:device_code'
      });
      if (token.access_token) {
        console.log('SUCCESS! Got access token!');
        console.log('Access token (first 50):', token.access_token.substring(0, 50) + '...');
        if (token.refresh_token) {
          console.log('Got refresh token too!');
          const fs = require('fs');
          fs.writeFileSync('firebase_token.json', JSON.stringify(token, null, 2));
          console.log('Saved to firebase_token.json');
        }
        // Set environment variable
        process.env.FIREBASE_TOKEN = token.access_token;
        console.log('\nFIREBASE_TOKEN env var set. Now deploying...');
        return token;
      }
    } catch (e) {
      const msg = e.message || '';
      if (msg.includes('authorization_pending')) {
        // Normal - keep polling
      } else if (msg.includes('slow_down')) {
        // Wait longer
        console.log('  (slowing down...)');
        await new Promise(r => setTimeout(r, 5000));
      } else if (msg.includes('access_denied')) {
        console.log('Access denied by user.');
        return null;
      } else if (msg.includes('expired_token')) {
        console.log('Device code expired. Restart.');
        return null;
      } else {
        console.log('  Poll response:', msg.substring(0, 100));
      }
    }
  }
  console.log('Timed out waiting for authentication.');
  return null;
}

main().catch(e => console.error('Error:', e.message));
