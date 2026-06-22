const fs = require('fs');
const pem = fs.readFileSync('new_key.pem', 'utf8');
const parts = pem.split('-----');
const b64 = parts[2].split('\n').filter(l=>l.trim()).join('');
const der = Buffer.from(b64, 'base64');

// Find OCTET STRING
let off = 0;
off++; // SEQUENCE tag
let len = der[off++];
if (len & 0x80) {
  const n = len & 0x7F;
  len = 0;
  for (let i = 0; i < n; i++) len = (len << 8) | der[off++];
}
const seqEnd = off + len;
off += 2 + der[off+1]; // skip version INTEGER

// Find OCTET STRING
while (off < seqEnd - 3) {
  if (der[off] === 0x04 && der[off+1] === 0x82) {
    const oLen = (der[off+2] << 8) | der[off+3];
    const pkcs1 = der.slice(off + 4, off + 4 + oLen);
    console.log('PKCS#1 starts at byte', off + 4, 'length', oLen);
    
    // Dump hex with offset markers
    for (let i = 0; i < pkcs1.length; i += 32) {
      const hex = pkcs1.slice(i, i+32).toString('hex').toUpperCase();
      let marker = '';
      if (i === 0) marker = ' <-- SEQUENCE';
      else if (pkcs1[i] === 0x02) marker = ' <-- INTEGER at ' + i;
      console.log(i.toString().padStart(4) + ': ' + hex + marker);
    }
    break;
  }
  off++;
}
