const fs = require('fs');
const crypto = require('crypto');

const env = fs.readFileSync('.env', 'utf8');
const lines = env.split('\n');
let b64 = '';
for (const line of lines) {
  if (line.startsWith('FIREBASE_PRIVATE_KEY_BASE64=')) {
    b64 = line.split('=')[1].trim();
    // Remove surrounding quotes if present
    if (b64.startsWith('"') && b64.endsWith('"')) {
      b64 = b64.slice(1, -1);
    }
    break;
  }
}
console.log('B64 length from .env:', b64.length);
const pem = Buffer.from(b64, 'base64').toString('utf8');
console.log('PEM decoded length:', pem.length);
fs.writeFileSync('key_from_env.pem', pem);
console.log('Wrote key_from_env.pem');

try {
  const k = crypto.createPrivateKey({ key: pem, format: 'pem' });
  console.log('SUCCESS: key type =', k.asymmetricKeyType);
} catch (e) {
  console.log('FAIL:', e.message.substring(0, 200));
}
