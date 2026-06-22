const crypto = require('crypto');
const fs = require('fs');

const sa = JSON.parse(fs.readFileSync('service-account-new.json', 'utf8'));
const pk = sa.private_key;
const b64 = pk.split('-----')[2].split('\n').filter(l=>l.trim()).join('');
const der = Buffer.from(b64, 'base64');

// Find PKCS#1
let pkcs1;
for (let i = 0; i < der.length - 4; i++) {
  if (der[i] === 0x04 && der[i+1] === 0x82) {
    const l = (der[i+2] << 8) | der[i+3];
    if (l > 1000 && l < 2000) { pkcs1 = der.slice(i+4, i+4+l); break; }
  }
}
if (!pkcs1) process.exit(1);
console.log('PKCS#1 length:', pkcs1.length);
console.log('First 40 bytes hex:', pkcs1.slice(0, 40).toString('hex').toUpperCase());

// Hard-code offsets based on fixed SEQUENCE header sizes
// PKCS#1 RSAPrivateKey ::= SEQUENCE {
//   version INTEGER, modulus INTEGER, publicExponent INTEGER,
//   privateExponent INTEGER, prime1 INTEGER, prime2 INTEGER,
//   exponent1 INTEGER, exponent2 INTEGER, coefficient INTEGER }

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

// SEQUENCE header: 30 82 xx xx where xx xx = 1187 or whatever
let off = 0;
if (pkcs1[0] !== 0x30) { console.log('Not SEQUENCE'); process.exit(1); }
let seqLen = pkcs1[1];
if (seqLen & 0x80) {
  const n = seqLen & 0x7F;
  seqLen = 0;
  for (let i = 0; i < n; i++) seqLen = (seqLen << 8) | pkcs1[2 + i];
  off = 2 + n;
} else {
  off = 2;
}
console.log('SEQUENCE length header, skip to offset', off);
console.log('SEQUENCE declared content length:', seqLen);
console.log('Actual remaining:', pkcs1.length - off);

// Read INTEGERs until we run out of data  
const comps = [];
while (off < pkcs1.length && comps.length < 9) {
  const r = parseINTEGER(pkcs1, off);
  if (!r) {
    console.log('Parse failed at offset', off, 'byte=', '0x' + pkcs1[off].toString(16));
    break;
  }
  const names = ['version','n','e','d','p','q','dp','dq','qi'];
  console.log(`${names[comps.length]}: offset=${off}, length=${r.value.length}`);
  comps.push(r.value);
  off = r.next;
}
console.log('Got', comps.length, 'components');

if (comps.length >= 5) {
  // We have version(0), n, e, d, p
  // q and beyond are corrupted. Let's try with just n, e, d
  const [ver, n, e, d] = comps;
  
  function toB64URL(buf) {
    if (buf.length > 1 && buf[0] === 0x00) buf = buf.slice(1);
    return buf.toString('base64url');
  }
  
  // Try without CRT parameters (just n,e,d)
  const jwkMinimal = {
    kty: 'RSA',
    n: toB64URL(n),
    e: toB64URL(e),
    d: toB64URL(d),
  };
  
  console.log('\nTrying minimal JWK (n, e, d only)...');
  try {
    const key = crypto.createPrivateKey({ key: jwkMinimal, format: 'jwk' });
    console.log('MINIMAL JWK SUCCESS! Type:', key.asymmetricKeyType, 'Size:', key.asymmetricKeySize);
    
    const exported = key.export({ type: 'pkcs8', format: 'pem' });
    fs.writeFileSync('working_key.pem', exported);
    console.log('Saved working_key.pem');
  } catch (e) {
    console.log('Minimal JWK failed:', e.message);
  }
}
