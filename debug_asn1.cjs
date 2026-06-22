const crypto = require('crypto');
const fs = require('fs');

// Read the new key from file  
const pem = fs.readFileSync('new_key.pem', 'utf8');
const parts = pem.split('-----');
const b64 = parts[2].replace(/\n/g, '').replace(/\r/g, '');
const der = Buffer.from(b64, 'base64');

console.log('DER length:', der.length);
console.log('Full DER hex:');
for (let i = 0; i < der.length; i += 64) {
  const hex = der.slice(i, Math.min(i+64, der.length)).toString('hex').toUpperCase();
  console.log(hex);
}

// Try a different approach - use Web Crypto API
async function webCryptoTest() {
  try {
    const pemStr = der.toString('base64'); // Hmm, this isn't right
    // Actually, Web Crypto API uses PKCS#8 format
    const keyData = der; // DER is already PKCS#8 format
    const imported = await crypto.subtle.importKey(
      'pkcs8',
      keyData,
      { name: 'RSA-PSS', hash: 'SHA-256' },
      true,
      ['sign']
    );
    console.log('Web Crypto SUCCESS');
  } catch (e) {
    console.log('Web Crypto FAIL:', e.message);
  }
}

webCryptoTest();
