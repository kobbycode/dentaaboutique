const fs = require('fs');
const crypto = require('crypto');

const pem = fs.readFileSync('key_from_env.pem', 'utf8');
console.log('Original PEM length:', pem.length);

// Extract base64 content, fix base64url -> base64
const parts = pem.split('-----');
const b64 = parts[2]
  .replace(/\n/g, '').replace(/\r/g, '')
  .replace(/-/g, '+')    // base64url -> standard base64
  .replace(/_/g, '/');   // base64url -> standard base64

console.log('Original B64 length:', parts[2].replace(/\n/g, '').replace(/\r/g, '').length);
console.log('Fixed B64 length:', b64.length);

const der = Buffer.from(b64, 'base64');
console.log('DER length:', der.length);
console.log('DER hex start:', der.slice(0, 8).toString('hex').toUpperCase());

// Now reconstruct PEM with standard base64
const fixedB64 = der.toString('base64');
let fixedPem = '-----BEGIN PRIVATE KEY-----\n';
for (let i = 0; i < fixedB64.length; i += 64) {
  fixedPem += fixedB64.slice(i, i + 64) + '\n';
}
fixedPem += '-----END PRIVATE KEY-----\n';
console.log('Fixed PEM length:', fixedPem.length);

fs.writeFileSync('key_fixed.pem', fixedPem);

try {
  const k = crypto.createPrivateKey({ key: fixedPem, format: 'pem' });
  console.log('SUCCESS:', k.asymmetricKeyType);
} catch (e) {
  console.log('FAIL:', e.message.substring(0, 200));
}
