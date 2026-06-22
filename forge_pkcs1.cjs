const forge = require('node-forge');
const fs = require('fs');
const crypto = require('crypto');

const sa = JSON.parse(fs.readFileSync('service-account-new.json', 'utf8'));
const pk = sa.private_key;
const b64 = pk.split('-----')[2].split('\n').filter(l=>l.trim()).join('');
const fullDer = Buffer.from(b64, 'base64');

// Find OCTET STRING
let octetLen;
for (let i = 0; i < fullDer.length - 4; i++) {
  if (fullDer[i] === 0x04 && fullDer[i+1] === 0x82) {
    octetLen = (fullDer[i+2] << 8) | fullDer[i+3];
    if (octetLen > 1000 && octetLen < 2000) {
      const pkcs1Der = fullDer.slice(i+4, i+4+octetLen);
      
      // Convert to PKCS#1 PEM
      const b64pkcs1 = pkcs1Der.toString('base64');
      let pkcs1Pem = '-----BEGIN RSA PRIVATE KEY-----\n';
      for (let j = 0; j < b64pkcs1.length; j += 64) {
        pkcs1Pem += b64pkcs1.slice(j, j+64) + '\n';
      }
      pkcs1Pem += '-----END RSA PRIVATE KEY-----\n';
      
      console.log('PKCS#1 PEM length:', pkcs1Pem.length);
      fs.writeFileSync('pkcs1_extracted.pem', pkcs1Pem);
      
      // Try to parse as PKCS#1 (not PKCS#8)
      try {
        const key = crypto.createPrivateKey({ key: pkcs1Pem, format: 'pem' });
        console.log('Node.js crypto parsed PKCS#1 OK:', key.asymmetricKeyType);
      } catch (e) {
        console.log('Node.js crypto PKCS#1 FAIL:', e.message.substring(0, 150));
      }
      
      // Try forge with PKCS#1
      try {
        const forKey = forge.pki.privateKeyFromPem(pkcs1Pem);
        console.log('Forge parsed PKCS#1 OK!');
        
        // Now sign a JWT assertion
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
        
        const md = forge.md.sha256.create();
        md.update(message, 'utf8');
        const sig = forKey.sign(md);
        const sigB64 = Buffer.from(sig, 'binary').toString('base64url');
        
        const jwt = headerB64 + '.' + payloadB64 + '.' + sigB64;
        console.log('JWT length:', jwt.length);
        
        // Exchange for access token
        const https = require('https');
        const postData = new URLSearchParams({
          grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
          assertion: jwt
        }).toString();
        
        const req = https.request({
          hostname: 'oauth2.googleapis.com',
          path: '/token',
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
        }, (res) => {
          let body = '';
          res.on('data', c => body += c);
          res.on('end', () => {
            try {
              const token = JSON.parse(body);
              if (token.access_token) {
                console.log('ACCESS TOKEN OBTAINED!');
                fs.writeFileSync('access_token.json', JSON.stringify(token, null, 2));
                console.log('Saved to access_token.json');
              } else {
                console.log('Token error:', JSON.stringify(token));
              }
            } catch(e) {
              console.log('Parse error:', body.substring(0, 200));
            }
          });
        });
        req.on('error', e => console.log('Request error:', e.message));
        req.write(postData);
        req.end();
      } catch (e) {
        console.log('Forge PKCS#1 FAIL:', e.message);
      }
      break;
    }
  }
}
