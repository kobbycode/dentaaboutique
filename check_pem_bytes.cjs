const fs = require('fs');

// Compare the new key with a freshly generated key
const newPem = fs.readFileSync('new_key.pem', 'utf8');
const newLines = newPem.split('\n');
console.log('New key PEM lines:');
newLines.forEach((l, i) => {
  if (l.startsWith('-----')) {
    console.log(`${i}: ${l}`);
  } else {
    console.log(`${i}: [${l.length} chars] ${l.substring(0, 20)}...${l.substring(l.length-10)}`);
  }
});

// Check line ending bytes
const raw = fs.readFileSync('new_key.pem');
const crCount = raw.filter(b => b === 0x0D).length;
const lfCount = raw.filter(b => b === 0x0A).length;
console.log('\nCR (0x0D) count:', crCount);
console.log('LF (0x0A) count:', lfCount);

// Check if there are any unexpected characters
const pemContent = newPem.split('-----')[2];
const b64 = pemContent.replace(/[\r\n]/g, '');
const invalid = b64.replace(/[A-Za-z0-9+/=]/g, '');
if (invalid) {
  console.log('\nInvalid base64 chars found:', [...new Set(invalid)].join(','));
  console.log('At positions:', [...b64].map((c,i) => invalid.includes(c) ? `${i}:${c}` : '').filter(Boolean).join(', '));
} else {
  console.log('\nAll base64 chars valid');
}

// Compare first few base64 chars with generated key
const { generateKeyPairSync } = require('crypto');
const pair = generateKeyPairSync('rsa', { modulusLength: 2048 });
const genPem = pair.privateKey.export({ type: 'pkcs8', format: 'pem' });
const genB64 = genPem.split('-----')[2].replace(/[\r\n]/g, '');
console.log('\nNew key B64 prefix:', b64.substring(0, 30));
console.log('Gen key B64 prefix:', genB64.substring(0, 30));
console.log('Prefix match:', b64.substring(0, 30) === genB64.substring(0, 30));

// The PKCS#8 wrapper is identical for all RSA-2048 keys
// So the first 28 base64 chars should be identical
// Difference starts at the OCTET STRING content
