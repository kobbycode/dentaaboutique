const crypto = require('crypto');
const fs = require('fs');

const sa = JSON.parse(fs.readFileSync('service-account-new.json', 'utf8'));
const b64 = sa.private_key.split('-----')[2].split('\n').filter(l=>l.trim()).join('');
const der = Buffer.from(b64, 'base64');

// Find PKCS#1
let pkcs1;
for (let i = 0; i < der.length - 4; i++) {
  if (der[i] === 0x04 && der[i+1] === 0x82) {
    const l = (der[i+2] << 8) | der[i+3];
    if (l > 1000 && l < 2000) { pkcs1 = der.slice(i+4, i+4+l); break; }
  }
}

// Parse components by exact offsets
function parseINTEGER(buf, offset) {
  if (buf[offset] !== 0x02) return null;
  let len = buf[offset+1];
  let valStart = offset + 2;
  if (len & 0x80) {
    const n = len & 0x7F;
    len = 0;
    valStart += n;
    for (let i = 0; i < n; i++) len = (len << 8) | buf[offset + 2 + i];
  }
  return { value: buf.slice(valStart, valStart + len), next: valStart + len };
}

let off = 0;
let seqLen = pkcs1[1];
if (seqLen & 0x80) {
  const n = seqLen & 0x7F;
  seqLen = 0;
  for (let i = 0; i < n; i++) seqLen = (seqLen << 8) | pkcs1[2 + i];
  off = 2 + n;
} else {
  off = 2;
}

const comps = [];
while (off < pkcs1.length && comps.length < 9) {
  const r = parseINTEGER(pkcs1, off);
  if (!r) break;
  comps.push(r.value);
  off = r.next;
}

if (comps.length < 5) { console.log('Not enough components'); process.exit(1); }

const [, n, e, d, p] = comps;

// Convert BigInt from buffers
function toBigInt(buf) {
  // Remove leading zero if present
  let start = 0;
  if (buf.length > 1 && buf[0] === 0x00) start = 1;
  return BigInt('0x' + buf.slice(start).toString('hex'));
}

const nBI = toBigInt(n);
const eBI = 65537n;
const dBI = toBigInt(d);
const pBI = toBigInt(p);

console.log('n bits:', nBI.toString(16).length * 4);
console.log('d bits:', dBI.toString(16).length * 4);
console.log('p bits:', pBI.toString(16).length * 4);

// Compute q = n / p
if (nBI % pBI !== 0n) {
  console.log('ERROR: n is not divisible by p! The key is corrupted.');
  process.exit(1);
}
const qBI = nBI / pBI;
console.log('q computed, bits:', qBI.toString(16).length * 4);

// Compute CRT parameters
const dpBI = dBI % (pBI - 1n);
const dqBI = dBI % (qBI - 1n);
// qInv = q^(-1) mod p
function modInverse(a, m) {
  let [old_r, r] = [a, m];
  let [old_s, s] = [1n, 0n];
  let [old_t, t] = [0n, 1n];
  while (r !== 0n) {
    const quotient = old_r / r;
    [old_r, r] = [r, old_r - quotient * r];
    [old_s, s] = [s, old_s - quotient * s];
    [old_t, t] = [t, old_t - quotient * t];
  }
  return old_s < 0n ? old_s + m : old_s;
}
const qiBI = modInverse(qBI, pBI);

console.log('dp, dq, qi computed');

// Convert to base64url JWK format with proper DER leading zeros
function toJWKBuf(bn, expectedBytes) {
  let hex = bn.toString(16);
  if (hex.length % 2) hex = '0' + hex; // pad to even
  let buf = Buffer.from(hex, 'hex');
  if (buf.length > 1 && buf[0] & 0x80) {
    // Need leading zero for DER positive
    buf = Buffer.concat([Buffer.from([0x00]), buf]);
  }
  // Trim if longer than expected
  while (buf.length > expectedBytes && buf[0] === 0x00) buf = buf.slice(1);
  // Pad to expectedBytes if needed
  if (buf.length < expectedBytes) {
    buf = Buffer.concat([Buffer.alloc(expectedBytes - buf.length, 0), buf]);
  }
  // Remove leading zero for JWK (base64url doesn't need it)
  if (buf.length > 1 && buf[0] === 0x00 && !(buf[1] & 0x80)) buf = buf.slice(1);
  return buf.toString('base64url');
}

const expectedNBytes = 256; // 2048 bits
const expectedPBytes = 128; // 1024 bits

const jwk = {
  kty: 'RSA',
  n: toJWKBuf(nBI, expectedNBytes),
  e: toJWKBuf(eBI, 3),
  d: toJWKBuf(dBI, expectedNBytes),
  p: toJWKBuf(pBI, expectedPBytes),
  q: toJWKBuf(qBI, expectedPBytes),
  dp: toJWKBuf(dpBI, expectedPBytes),
  dq: toJWKBuf(dqBI, expectedPBytes),
  qi: toJWKBuf(qiBI, expectedPBytes),
};

console.log('\nJWK sizes:');
Object.entries(jwk).forEach(([k,v]) => console.log(`  ${k}: ${v.length}`));

// Try to import
try {
  const key = crypto.createPrivateKey({ key: jwk, format: 'jwk' });
  console.log('\nRSA KEY SUCCESS! Type:', key.asymmetricKeyType, 'Size:', key.asymmetricKeySize);
  
  // Export to PEM so we can use it in the deploy script
  const exportedPem = key.export({ type: 'pkcs8', format: 'pem' });
  fs.writeFileSync('working_key.pem', exportedPem);
  console.log('Saved working_key.pem (' + exportedPem.length + ' bytes)');
  
  // Update service-account-fixed.json
  sa.private_key = exportedPem;
  fs.writeFileSync('service-account-fixed.json', JSON.stringify(sa, null, 2));
  console.log('Updated service-account-fixed.json');
} catch (e) {
  console.log('FAIL:', e.message);
}
