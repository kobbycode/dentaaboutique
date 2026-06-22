const fs = require('fs');
const crypto = require('crypto');

const pem = fs.readFileSync('key_from_env.pem', 'utf8');
const parts = pem.split('-----');
const b64 = parts[2].replace(/\n/g, '').replace(/\r/g, '')
  .replace(/-/g, '+').replace(/_/g, '/');
const der = Buffer.from(b64, 'base64');

// Fix the SEQUENCE length
const content = der.slice(4);
let fixedDer = Buffer.alloc(4 + content.length);
fixedDer[0] = 0x30;
fixedDer[1] = 0x82;
fixedDer[2] = (content.length >> 8) & 0xFF;
fixedDer[3] = content.length & 0xFF;
content.copy(fixedDer, 4);

console.log('Fixed DER length:', fixedDer.length);
console.log('Content (bytes 4-end):', content.length, 'bytes');

// Try to find the PKCS#8 structure manually
// PKCS#8 starts with: 02 01 00 (INTEGER version 0)
// Then: 30 ... (SEQUENCE AlgorithmIdentifier)
// Then: 04 ... (OCTET STRING containing RSAPrivateKey)

// Look for 02 01 00 in the content
let positions = [];
for (let i = 0; i < content.length - 2; i++) {
  if (content[i] === 0x02 && content[i+1] === 0x01 && content[i+2] === 0x00) {
    positions.push(i);
  }
}
console.log('Found 02 01 00 (PKCS#8 version marker) at positions:', positions);

// Look for 30 82 (SEQUENCE with 2-byte length)
let seqPositions = [];
for (let i = 0; i < content.length - 3; i++) {
  if (content[i] === 0x30 && content[i+1] === 0x82) {
    const seqLen = (content[i+2] << 8) | content[i+3];
    if (seqLen <= content.length - i - 4) {
      seqPositions.push({offset: i, length: seqLen, type: 'SEQUENCE'});
    }
  }
}
console.log('SEQUENCE(0x30 0x82) positions:', seqPositions.length);
seqPositions.slice(0, 5).forEach(p => console.log(`  offset=${p.offset} len=${p.length} end=${p.offset+4+p.length}`));

// Look for 02 82 (INTEGER with 2-byte length)
let intPositions = [];
for (let i = 0; i < content.length - 3; i++) {
  if (content[i] === 0x02 && content[i+1] === 0x82) {
    const intLen = (content[i+2] << 8) | content[i+3];
    intPositions.push({offset: i, length: intLen});
  }
}
console.log('INTEGER(0x02 0x82) positions:', intPositions.length);
intPositions.forEach(p => console.log(`  offset=${p.offset} len=${p.length}`));

// Try parsing as raw RSA private key (PKCS#1 format)
// PKCS#1 starts with 30 82 (SEQUENCE) then contains INTEGERs for version, modulus, publicExponent, etc.
// Try to find the start of a PKCS#1 RSAPrivateKey structure
let pkcs1Candidates = [];
for (let i = 0; i < content.length - 4; i++) {
  if (content[i] === 0x30 && content[i+1] === 0x82) {
    const len = (content[i+2] << 8) | content[i+3];
    // Check if this could be a PKCS#1 key (should contain 02 01 00 for version)
    if (i+4 < content.length && content[i+4] === 0x02 && content[i+1] === 0x01 && content[i+6] === 0x00) {
      pkcs1Candidates.push({offset: i, length: len});
    }
  }
}
if (pkcs1Candidates.length === 0) {
  console.log('No PKCS#1 structure found directly.');
  // Try with original (wrong) length
  console.log('\nTrying with original DER and scanning for valid sub-structures...');
  const origDer = Buffer.from(b64, 'base64');
  for (let i = 0; i < origDer.length - 4; i++) {
    if (origDer[i] === 0x02 && origDer[i+1] === 0x01 && origDer[i+2] === 0x00) {
      // Found version marker, try to parse from here
      const remaining = origDer.slice(i);
      if (remaining.length > 10) {
        console.log('  Possible PKCS#8 at offset', i, 'with', remaining.length, 'bytes remaining');
        try {
          const algId = (remaining[3] === 0x30) ? 'SEQUENCE detected' : 'first byte: 0x' + remaining[3].toString(16);
          console.log('    After version:', algId);
        } catch(e) {}
      }
    }
  }
}

// Also try with the key as a raw RSA key (some tools accept raw modulus+exponent)
// Extract what might be the modulus (first big integer after version)
console.log('\nContent hex (first 60 bytes):');
console.log(content.slice(0, 60).toString('hex'));
console.log('\nContent hex (bytes 32-92):');
console.log(content.slice(32, 92).toString('hex'));
