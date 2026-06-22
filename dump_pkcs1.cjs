const fs = require('fs');
const pem = fs.readFileSync('new_key.pem', 'utf8');
const parts = pem.split('-----');
const b64 = parts[2].split('\n').filter(l=>l.trim()).join('');
const der = Buffer.from(b64, 'base64');

// Extract OCTET STRING (PKCS#1 content)
let off = 0;
off++; // skip SEQUENCE tag (0x30)
let len = der[off++];
if (len & 0x80) {
  const n = len & 0x7F;
  len = 0;
  for (let i = 0; i < n; i++) len = (len << 8) | der[off++];
}
const seqEnd = off + len;

// Skip version INTEGER
off += 2 + der[off+1];
// Skip AlgorithmIdentifier SEQUENCE
const algSeqLen = der[off+1];
off += 2 + (algSeqLen < 128 ? algSeqLen : ((algSeqLen & 0x7F)));
// Actually, let's use a simpler approach
while (off < seqEnd - 3) {
  if (der[off] === 0x04 && der[off+1] === 0x82) {
    const oLen = (der[off+2] << 8) | der[off+3];
    const pkcs1 = der.slice(off + 4, off + 4 + oLen);
    console.log('PKCS#1 content length:', pkcs1.length);
    
    // Parse PKCS#1
    function parseSeq(buf, position, depth) {
      if (position >= buf.length) return position;
      const ind = '  '.repeat(depth);
      const tag = buf[position++];
      let len = buf[position++];
      if (len & 0x80) {
        const n = len & 0x7F;
        len = 0;
        for (let i = 0; i < n; i++) len = (len << 8) | buf[position++];
      }
      
      const tagStr = tag === 0x30 ? 'SEQUENCE' : tag === 0x02 ? 'INTEGER' : tag === 0x04 ? 'OCTET STRING' : tag === 0x06 ? 'OID' : tag === 0x05 ? 'NULL' : 'TAG:'+tag;
      console.log(ind + tagStr + ' len=' + len);
      
      if (tag === 0x02 && len <= 500) {
        let val = buf[position];
        const actualLen = len;
        // Show first few bytes
        const prefix = buf.slice(position, Math.min(position + 8, position + len)).toString('hex').toUpperCase();
        const extra = len > 8 ? '...' : '';
        console.log(ind + '  Hex(' + actualLen + '): ' + prefix + extra);
        // Check if it's negative (high bit of first byte is 1)
        if (buf[position] & 0x80) {
          console.log(ind + '  WARNING: negative INTEGER (high bit set) - may need leading 0x00');
        }
      }
      if (tag === 0x05) {
        console.log(ind + '  NULL');
      }
      if (tag === 0x30) {
        let p = position;
        while (p < position + len) {
          p = parseSeq(buf, p, depth + 1);
        }
        return position + len;
      }
      if (tag === 0x02) {
        // Check for negative value
        if (buf[position] & 0x80) {
          console.log(ind + '  -> NEGATIVE! Need leading zero');
        }
      }
      return position + len;
    }
    
    console.log('=== PKCS#1 Structure ===');
    parseSeq(pkcs1, 0, 0);
    break;
  }
  off++;
}
