const fs = require('fs');
const crypto = require('crypto');

const pem = fs.readFileSync('new_key.pem', 'utf8');
const b64 = pem.split('-----')[2].split('\n').filter(l=>l.trim()).join('');
const der = Buffer.from(b64, 'base64');

// Find OCTET STRING 04 82
let octetStart = -1, octetLen = -1;
for (let i = 0; i < der.length - 4; i++) {
  if (der[i] === 0x04 && der[i+1] === 0x82) {
    octetLen = (der[i+2] << 8) | der[i+3];
    if (octetLen > 1000 && octetLen < 2000) {
      octetStart = i + 4;
      break;
    }
  }
}
if (octetStart === -1) { console.log('No OCTET STRING found'); process.exit(1); }

const pkcs1 = der.slice(octetStart, octetStart + octetLen);
console.log('PKCS#1 length:', pkcs1.length);

// Helper to read SEQUENCE/INTEGER headers and return header size + value
function readEl(buf, offset) {
  if (offset >= buf.length) return null;
  const tag = buf[offset++];
  let len = buf[offset++];
  let hdrSize = 2;
  if (len & 0x80) {
    const n = len & 0x7F;
    hdrSize += n;
    len = 0;
    for (let i = 0; i < n; i++) len = (len << 8) | buf[offset++];
  }
  return { tag, length: len, hdrSize, value: buf.slice(offset, offset + len) };
}

// Start of SEQUENCE is at byte 0
const seq = readEl(pkcs1, 0);
if (!seq || seq.tag !== 0x30) { console.log('Expected SEQUENCE'); process.exit(1); }
console.log('SEQUENCE: length=' + seq.length + ', hdrSize=' + seq.hdrSize);

// Parse INTEGERs from the SEQUENCE VALUE (starts at seq.hdrSize)
let pos = seq.hdrSize;
const comps = [];
const names = ['version','n','e','d','p','q','dp','dq','qi'];

while (pos < pkcs1.length && comps.length < 9) {
  const el = readEl(pkcs1, pos);
  if (!el || el.tag !== 0x02) {
    console.log('  Stop at byte ' + pos + ': not INTEGER (tag=' + (el ? '0x' + el.tag.toString(16) : 'end') + ')');
    break;
  }
  const name = names[comps.length] || '?';
  console.log('  ' + name + ': len=' + el.length + ' firstByte=0x' + el.value[0].toString(16));
  comps.push(el.value);
  pos += el.hdrSize + el.length;
}

console.log('Got', comps.length, 'components');

if (comps.length >= 8) {
  const [ver, n, e, d, p, q, dp, dq] = comps;
  // coefficient might be at current pos
  let qi;
  const qiEl = readEl(pkcs1, pos);
  if (qiEl && qiEl.tag === 0x02) {
    qi = qiEl.value;
    console.log('  qi: len=' + qiEl.length);
  }
  if (!qi && comps.length >= 9) qi = comps[8];
  
  function toB64URL(buf) {
    if (buf.length > 1 && buf[0] === 0x00) buf = buf.slice(1);
    return buf.toString('base64url');
  }
  
  const jwk = {
    kty: 'RSA',
    n: toB64URL(n),
    e: toB64URL(e),
    d: toB64URL(d),
    p: toB64URL(p),
    q: toB64URL(q),
    dp: toB64URL(dp),
    dq: toB64URL(dq),
    qi: qi ? toB64URL(qi) : undefined,
  };
  
  console.log('\nJWK sizes: n=' + jwk.n.length + ' d=' + jwk.d.length + ' p=' + jwk.p.length + ' q=' + jwk.q.length);
  
  try {
    const key = crypto.createPrivateKey({ key: jwk, format: 'jwk' });
    console.log('JWK IMPORT SUCCESS! Type:', key.asymmetricKeyType, 'Size:', key.asymmetricKeySize);
    
    const exported = key.export({ type: 'pkcs8', format: 'pem' });
    fs.writeFileSync('working_key.pem', exported);
    console.log('Saved working_key.pem (' + exported.length + ' bytes)');
  } catch (e) {
    console.log('JWK import failed:', e.message.substring(0, 300));
    console.log('Full error:', e.message);
  }
} else {
  console.log('Not enough components. Dumping remaining bytes:');
  const rem = pkcs1.slice(pos, Math.min(pos+60, pkcs1.length));
  console.log('Hex:', rem.toString('hex').toUpperCase());
  console.log('At pos', pos, 'of', pkcs1.length);
}
