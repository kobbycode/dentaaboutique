const fs = require('fs');
const sa = JSON.parse(fs.readFileSync('service-account-new.json', 'utf8'));
const pk = sa.private_key;
const b64 = pk.split('-----')[2].split('\n').filter(l=>l.trim()).join('');
const der = Buffer.from(b64, 'base64');

// Extract PKCS#1 DER manually, try to rebuild the key
// Let me manually reconstruct by reading each byte
function readDER(buf, offset) {
  if (offset >= buf.length) return null;
  const tag = buf[offset++];
  let len = buf[offset++];
  if (len & 0x80) {
    const n = len & 0x7F;
    len = 0;
    for (let i = 0; i < n; i++) len = (len << 8) | buf[offset++];
  }
  return { tag, length: len, value: buf.slice(offset, offset + len), endOffset: offset + len };
}

// Find PKCS#1 OCTET STRING
let pkcs1 = null;
for (let i = 0; i < der.length - 4; i++) {
  if (der[i] === 0x04 && der[i+1] === 0x82) {
    const l = (der[i+2] << 8) | der[i+3];
    if (l > 1000 && l < 2000) {
      pkcs1 = der.slice(i+4, i+4+l);
      break;
    }
  }
}
if (!pkcs1) { console.log('No PKCS#1 content found'); process.exit(1); }

// Parse the SEQUENCE
let pos = 0;
const seq = readDER(pkcs1, 0);
if (!seq || seq.tag !== 0x30) { console.log('Not SEQUENCE'); process.exit(1); }
pos = seq.value - pkcs1 + seq.value.length; // no... 
pos = 3; // After 30 82 xx xx + 02 01 00 = at pos 7
// Actually let me just scan for INTEGERs manually
const components = [];
pos = 0;
while (pos < pkcs1.length && components.length < 20) {
  const el = readDER(pkcs1, pos);
  if (!el || el.tag !== 0x02) break;
  components.push({ index: components.length, start: pos, len: el.length, hex: el.value.slice(0, Math.min(8, el.value.length)).toString('hex').toUpperCase() });
  pos = el.endOffset;
}
console.log('Found INTEGERs at:');
components.forEach(c => console.log(`  #${c.index}: byte=${c.start}, len=${c.len}, hex=${c.hex}`));

// Now extract the PKCS#1 data but fix the SEQUENCE length
// The actual content might be shorter than declared
console.log('\nPKCS#1 SEQUENCE declares length', seq.endOffset - 2);
console.log('Actual PKCS#1 data length:', pkcs1.length);

// Let me try: use the Web Crypto API
// First, I need to parse the JWK from what we CAN extract
async function tryWebCrypto() {
  const { subtle } = require('crypto');
  
  // Find components again more carefully
  const compValues = [];
  pos = 0;
  while (pos < pkcs1.length && compValues.length < 20) {
    const el = readDER(pkcs1, pos);
    if (!el || el.tag !== 0x02) break;
    compValues.push(el.value);
    pos = el.endOffset;
  }
  
  console.log('\nParsed', compValues.length, 'components:');
  compValues.forEach((v, i) => {
    console.log(`  [${i}] len=${v.length} bits=${v.length*8}`);
  });
  
  if (compValues.length >= 5) {
    // Build JWK - n, e, d are fine, but p, q, dp, dq, qi are corrupted
    // Skip p, q, dp, dq, qi and try to use only n, e, d
    // With n, e, d a RSA key is still usable for signing
    console.log('\nTrying to create key with only n, e, d...');
  }
}

tryWebCrypto();
