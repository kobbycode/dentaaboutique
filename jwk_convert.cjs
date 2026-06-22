const fs = require('fs');
const crypto = require('crypto');

// Read the PEM
const pem = fs.readFileSync('new_key.pem', 'utf8');
const parts = pem.split('-----');
const b64 = parts[2].split('\n').filter(l=>l.trim()).join('');
const der = Buffer.from(b64, 'base64');

// Extract OCTET STRING (PKCS#1 content)
let off = 0;
off++; // SEQUENCE tag (0x30)
let len = der[off++];
if (len & 0x80) {
  const n = len & 0x7F;
  len = 0;
  for (let i = 0; i < n; i++) len = (len << 8) | der[off++];
}
const seqEnd = off + len;
off += 2 + der[off+1]; // Skip version INTEGER

// Skip AlgorithmIdentifier SEQUENCE (simpler approach: find OCTET STRING)
while (off < seqEnd - 3) {
  if (der[off] === 0x04 && der[off+1] === 0x82) {
    const oLen = (der[off+2] << 8) | der[off+3];
    const pkcs1 = der.slice(off + 4, off + 4 + oLen);
    
    // Now read the PKCS#1 RSA private key components
    function readTag(buf, position) {
      if (position >= buf.length) return null;
      const tag = buf[position++];
      let len = buf[position++];
      if (len & 0x80) {
        const n = len & 0x7F;
        len = 0;
        for (let i = 0; i < n; i++) len = (len << 8) | buf[position++];
      }
      return { tag, len, start: position, end: position + len };
    }
    
    let pos = 0;
    const root = readTag(pkcs1, pos);
    if (!root || root.tag !== 0x30) {
      console.log('Not a SEQUENCE at start of PKCS#1');
      process.exit(1);
    }
    pos = root.start;
    
    // Read each INTEGER
    const ints = [];
    while (pos < root.end) {
      const t = readTag(pkcs1, pos);
      if (!t || t.tag !== 0x02) {
        console.log('Non-INTEGER at pos', pos, 'tag:', t ? t.tag : 'null');
        break;
      }
      const val = pkcs1.slice(t.start, t.end);
      ints.push(val);
      pos = t.end;
    }
    
    console.log('Found', ints.length, 'INTEGER components');
    if (ints.length >= 9) {
      // PKCS#1: version, modulus, publicExponent, privateExponent, prime1, prime2, exponent1, exponent2, coefficient
      const [ver, n, e, d, p, q, dp, dq, qi] = ints;
      
      // Convert to base64url for JWK
      function toBase64URL(buf) {
        // Strip leading zero if present (JWK doesn't want it)
        if (buf.length > 1 && buf[0] === 0x00) buf = buf.slice(1);
        return buf.toString('base64url');
      }
      
      const jwk = {
        kty: 'RSA',
        n: toBase64URL(n),
        e: toBase64URL(e),
        d: toBase64URL(d),
        p: toBase64URL(p),
        q: toBase64URL(q),
        dp: toBase64URL(dp),
        dq: toBase64URL(dq),
        qi: toBase64URL(qi),
      };
      
      console.log('JWK constructed:');
      console.log('  n length:', jwk.n.length);
      console.log('  e:', jwk.e);
      
      // Try importing as JWK
      try {
        const key = crypto.createPrivateKey({ key: jwk, format: 'jwk' });
        console.log('JWK IMPORT SUCCESS! Type:', key.asymmetricKeyType);
        
        // Export back to PEM to verify
        const exportedPem = key.export({ type: 'pkcs8', format: 'pem' });
        console.log('Exported PEM starts:', exportedPem.substring(0, 40));
        fs.writeFileSync('jwk_exported_key.pem', exportedPem);
        console.log('Wrote jwk_exported_key.pem');
      } catch (e) {
        console.log('JWK import failed:', e.message);
      }
    }
    break;
  }
  off++;
}
