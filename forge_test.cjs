const forge = require('node-forge');
const fs = require('fs');

const sa = JSON.parse(fs.readFileSync('service-account-new.json', 'utf8'));
const pk = sa.private_key;

// Try to parse with node-forge
try {
  const pki = forge.pki;
  const privateKey = pki.privateKeyFromPem(pk);
  console.log('Forge parsed OK!');
  
  // Sign a test JWT
  // JWT header
  const header = { alg: 'RS256', typ: 'JWT' };
  const now = Math.floor(Date.now() / 1000);
  const payload = {
    iss: sa.client_email,
    sub: sa.client_email,
    aud: 'https://oauth2.googleapis.com/token',
    iat: now,
    exp: now + 3600,
    scope: 'https://www.googleapis.com/auth/cloud-platform https://www.googleapis.com/auth/firebase'
  };
  
  const headerB64 = Buffer.from(JSON.stringify(header)).toString('base64url');
  const payloadB64 = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const message = headerB64 + '.' + payloadB64;
  
  // Sign with RSA-SHA256
  const md = forge.md.sha256.create();
  md.update(message, 'utf8');
  const signature = privateKey.sign(md);
  const sigB64 = Buffer.from(signature, 'binary').toString('base64url');
  
  const jwt = headerB64 + '.' + payloadB64 + '.' + sigB64;
  console.log('JWT generated, length:', jwt.length);
  console.log('JWT (first 50):', jwt.substring(0, 50) + '...');
  
  // Now exchange the JWT for an access token
  const https = require('https');
  const postData = new URLSearchParams({
    grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
    assertion: jwt
  }).toString();
  
  const options = {
    hostname: 'oauth2.googleapis.com',
    path: '/token',
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      'Content-Length': Buffer.byteLength(postData)
    }
  };
  
  const req = https.request(options, (res) => {
    let body = '';
    res.on('data', (chunk) => body += chunk);
    res.on('end', () => {
      try {
        const token = JSON.parse(body);
        if (token.access_token) {
          console.log('ACCESS TOKEN OBTAINED!');
          console.log('Token (first 50):', token.access_token.substring(0, 50) + '...');
          console.log('Expires in:', token.expires_in);
          fs.writeFileSync('access_token.json', JSON.stringify(token, null, 2));
          console.log('Saved to access_token.json');
        } else {
          console.log('Error getting token:', JSON.stringify(token));
        }
      } catch(e) {
        console.log('Parse error:', body.substring(0, 200));
      }
    });
  });
  req.on('error', (e) => console.log('Request error:', e.message));
  req.write(postData);
  req.end();
  
} catch (e) {
  console.log('Forge failed:', e.message);
}
