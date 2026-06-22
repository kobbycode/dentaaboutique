const fs = require('fs');
const crypto = require('crypto');

const pem = fs.readFileSync('new_key.pem', 'utf8');
const b64 = pem.split('-----')[2].split('\n').filter(l=>l.trim()).join('');
const fullDer = Buffer.from(b64, 'base64');

// Extract PKCS#1
let octetStart = -1, octetLen = -1;
for (let i = 0; i < fullDer.length - 4; i++) {
  if (fullDer[i] === 0x04 && fullDer[i+1] === 0x82) {
    octetLen = (fullDer[i+2] << 8) | fullDer[i+3];
    if (octetLen > 1000 && octetLen < 2000) { octetStart = i + 4; break; }
  }
}
const pkcs1 = fullDer.slice(octetStart, octetStart + octetLen);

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

// Dump hex around each component boundary
const seq = readEl(pkcs1, 0);
let pos = seq.hdrSize;

for (let comp = 0; comp < 9; comp++) {
  if (pos >= pkcs1.length) { console.log('End of data at comp', comp); break; }
  console.log('\n--- Comp', comp, 'at byte', pos, '---');
  console.log('Context (16 bytes):', pkcs1.slice(pos, pos+16).toString('hex').toUpperCase());
  
  const el = readEl(pkcs1, pos);
  if (!el) { console.log('Cannot read element'); break; }
  
  if (el.tag !== 0x02) {
    console.log('NOT INTEGER! Tag=0x' + el.tag.toString(16) + ' (' + el.tag + 'd)');
    console.log('Tag bits: class=' + (el.tag>>6) + ' constructed=' + ((el.tag>>5)&1) + ' number=' + (el.tag&0x1F));
    // Try to see if it's actually an INTEGER but the tag byte is corrupted
    // Check if this could be a valid ASN.1 element
    console.log('Full hex around:', pkcs1.slice(Math.max(0,pos-4), Math.min(pkcs1.length, pos+20)).toString('hex').toUpperCase());
    break;
  }
  
  console.log('INTEGER len=' + el.length + ' hdrSize=' + el.hdrSize + ' firstByte=0x' + el.value[0].toString(16));
  pos += el.hdrSize + el.length;
}

console.log('\n=== Alternative: scan for all 02 XX patterns ===');
// Scan for 02 (INTEGER tag) followed by length byte
for (let i = 530; i < Math.min(pkcs1.length, 700); i++) {
  if (pkcs1[i] === 0x02 && (pkcs1[i+1] & 0x80 || pkcs1[i+1] < 0x82)) {
    // This looks like an INTEGER header
    let len = pkcs1[i+1];
    let hdr = 2;
    if (len & 0x80) {
      const n = len & 0x7F;
      hdr += n;
      len = 0;
      for (let j = 0; j < n; j++) len = (len << 8) | pkcs1[i + 2 + j];
    }
    if (len > 0 && len < 300 && i + hdr + len <= pkcs1.length) {
      console.log('INTEGER candidate at byte ' + i + ': len=' + len + ' leading=0x' + pkcs1[i+hdr].toString(16));
    }
  }
}
