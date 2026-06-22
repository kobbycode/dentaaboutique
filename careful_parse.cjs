const fs = require('fs');
const crypto = require('crypto');

const pem = fs.readFileSync('new_key.pem', 'utf8');
const parts = pem.split('-----');
const b64 = parts[2].split('\n').filter(l=>l.trim()).join('');
const der = Buffer.from(b64, 'base64');

function readDER(buf, offset) {
  if (offset >= buf.length) return null;
  const tag = buf[offset++];
  let len = buf[offset++];
  if (len & 0x80) {
    const n = len & 0x7F;
    len = 0;
    for (let i = 0; i < n; i++) len = (len << 8) | buf[offset++];
  }
  return { tag, length: len, value: buf.slice(offset, offset + len), nextOffset: offset + len };
}

// Find OCTET STRING containing PKCS#1
let i = 0;
while (i < der.length) {
  const el = readDER(der, i);
  if (!el) break;
  if (el.tag === 0x04 && el.length > 1000) {
    const pkcs1 = el.value;
    console.log('Found PKCS#1 content, length:', pkcs1.length);
    
    // Parse SEQUENCE
    const seq = readDER(pkcs1, 0);
    if (!seq || seq.tag !== 0x30) {
      console.log('Not a SEQUENCE');
      break;
    }
    
    // Read INTEGERs
    let pos = seq.value - pkcs1 + 2; // skip to after SEQUENCE header
    pos = seq.value - pkcs1; // actual start of SEQUENCE content
    // Actually compute the header size properly
    let hdrSize = 2;
    if (pkcs1[1] & 0x80) hdrSize += pkcs1[1] & 0x7F;
    pos = hdrSize;
    
    const comps = [];
    while (pos < pkcs1.length && comps.length < 9) {
      const intEl = readDER(pkcs1, pos);
      if (!intEl || intEl.tag !== 0x02) {
        console.log('Stop at pos', pos, '- tag:', intEl ? '0x' + intEl.tag.toString(16) : 'end');
        break;
      }
      comps.push(intEl.value);
      console.log('  Comp ' + (comps.length) + ': len=' + intEl.value.length + ' prefix=' + intEl.value.slice(0, Math.min(4, intEl.value.length)).toString('hex').toUpperCase());
      pos = intEl.nextOffset;
    }
    
    console.log('Total components:', comps.length);
    
    if (comps.length >= 9) {
      const [ver, n, e, d, p, q, dp, dq, qi] = comps;
      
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
        qi: toB64URL(qi),
      };
      
      console.log('\nAttempting JWK import...');
      try {
        const key = crypto.createPrivateKey({ key: jwk, format: 'jwk' });
        console.log('JWK IMPORT SUCCESS! Type:', key.asymmetricKeyType, 'Size:', key.asymmetricKeySize);
        
        const exportedPem = key.export({ type: 'pkcs8', format: 'pem' });
        fs.writeFileSync('working_key.pem', exportedPem);
        console.log('Saved working_key.pem');
      } catch (e) {
        console.log('JWK import failed:', e.message.substring(0, 200));
        console.log('Full error:', e.message);
      }
    }
    break;
  }
  i = el.nextOffset;
}
