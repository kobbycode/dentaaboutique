const fs = require('fs');
const crypto = require('crypto');

const sa = JSON.parse(fs.readFileSync('service-account-new.json', 'utf8'));
const pk = sa.private_key;
console.log('PEM length:', pk.length);
console.log('PEM starts with:', pk.substring(0, 30));

// Try createPrivateKey
try {
  const key = crypto.createPrivateKey({ key: pk, format: 'pem' });
  console.log('SUCCESS! Key type:', key.asymmetricKeyType, 'Size:', key.asymmetricKeySize);
} catch (e) {
  console.log('FAIL:', e.message.substring(0, 200));
  
  // Try extracting the PKCS#1 and doing JWK
  const b64 = pk.split('-----')[2].split('\n').filter(l=>l.trim()).join('');
  const der = Buffer.from(b64, 'base64');
  
  // Find OCTET STRING
  for (let i = 0; i < der.length - 4; i++) {
    if (der[i] === 0x04 && der[i+1] === 0x82) {
      const oLen = (der[i+2] << 8) | der[i+3];
      if (oLen > 1000 && oLen < 2000) {
        const pkcs1 = der.slice(i+4, i+4+oLen);
        console.log('PKCS#1 length:', pkcs1.length);
        
        // Now let's try to manually construct a valid JWK by carefully extracting each component
        // The issue seems to be that the PKCS#1 inner structure is corrupted
        // Let me just try the jose library
        try {
          const jose = require('jose');
          jose.importPKCS8(pk, 'RS256').then(k => {
            console.log('jose import SUCCESS');
          }).catch(e => console.log('jose failed:', e.message.substring(0, 200)));
        } catch(e2) {
          console.log('jose not available');
        }
        break;
      }
    }
  }
}
