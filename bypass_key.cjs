const crypto = require('crypto');
const fs = require('fs');
const pem = fs.readFileSync('new_key.pem', 'utf8');
const parts = pem.split('-----');
const b64 = parts[2].split('\n').filter(l=>l.trim()).join('');
const der = Buffer.from(b64, 'base64');

// Remove the PKCS#8 wrapper to get just the PKCS#1 RSA private key
// PKCS#8: SEQUENCE { INTEGER(0), AlgorithmIdentifier, OCTET STRING { PKCS#1 } }
// The OCTET STRING starts at byte 22 and has length 1191

console.log('Total DER:', der.length);
// Read the OCTET STRING content starting at offset 22
// OCTET STRING tag (0x04) at offset 4+... wait, let me re-derive the offsets
// From the dump:
// SEQUENCE len=1213 starts at 0
//   INTEGER len=1 at offset 4 (tag+len = 2 bytes + 1 byte value + 1 byte...)
//     value = 0, occupies bytes 6
//   SEQUENCE len=13 at offset 7
//     OID len=9 at offset 9, content up to 20
//     NULL len=0 at offset 21 (tag + len = 2 bytes)
//   OCTET STRING len=1191 at offset 24

// Actually let me parse it programmatically
function findOctetString(buf) {
  // Find the outer SEQUENCE content
  let off = 0;
  if (buf[off] !== 0x30) return null;
  off++; // skip SEQUENCE tag
  let len = buf[off++];
  if (len & 0x80) {
    const n = len & 0x7F;
    len = 0;
    for (let i = 0; i < n; i++) len = (len << 8) | buf[off++];
  }
  const seqEnd = off + len;
  // Skip version INTEGER
  if (buf[off] !== 0x02) return null;
  off += 2 + buf[off+1]; // skip INTEGER tag, length, and value
  // Skip AlgorithmIdentifier SEQUENCE
  if (buf[off] !== 0x30) return null;
  const algLen = buf[off+1];
  const algLenBytes = (algLen & 0x80) ? (algLen & 0x7F) : 1;
  // Skip the SEQUENCE
  off += 2 + (algLenBytes > 1 ? algLenBytes : 1);
  // But wait, for long-form, need to calculate properly
  // Let's just scan for 04 82 (OCTET STRING with 2-byte length)
  while (off < seqEnd - 3) {
    if (buf[off] === 0x04 && buf[off+1] === 0x82) {
      const oLen = (buf[off+2] << 8) | buf[off+3];
      console.log('Found OCTET STRING at offset', off, 'length', oLen);
      return buf.slice(off + 4, off + 4 + oLen);
    }
    off++;
  }
  return null;
}

const pkcs1Der = findOctetString(der);
if (pkcs1Der) {
  console.log('PKCS#1 DER length:', pkcs1Der.length);
  console.log('PKCS#1 hex start:', pkcs1Der.slice(0, 6).toString('hex').toUpperCase());
  
  // Convert PKCS#1 DER to PEM
  const pkcs1B64 = pkcs1Der.toString('base64');
  let pkcs1Pem = '-----BEGIN RSA PRIVATE KEY-----\n';
  for (let i = 0; i < pkcs1B64.length; i += 64) {
    pkcs1Pem += pkcs1B64.slice(i, i + 64) + '\n';
  }
  pkcs1Pem += '-----END RSA PRIVATE KEY-----\n';
  fs.writeFileSync('new_key_pkcs1.pem', pkcs1Pem);
  console.log('Wrote PKCS#1 PEM file');
  
  // Try parsing as PKCS#1 (old format)
  try {
    const k = crypto.createPrivateKey({ key: pkcs1Pem, format: 'pem' });
    console.log('PKCS#1 SUCCESS! Key type:', k.asymmetricKeyType);
  } catch (e) {
    console.log('PKCS#1 also failed:', e.message.substring(0, 200));
  }
  
  // Try using crypto.createPrivateKey with DER directly
  try {
    const k = crypto.createPrivateKey({ key: pkcs1Der, format: 'der', type: 'pkcs1' });
    console.log('PKCS#1 DER SUCCESS! Key type:', k.asymmetricKeyType);
  } catch (e) {
    console.log('PKCS#1 DER failed:', e.message.substring(0, 200));
  }
  
  // Try using jose library
  try {
    const jose = require('jose');
    async function testJose() {
      const pk = await jose.importPKCS8(pem, 'RS256');
      console.log('jose SUCCESS');
    }
    testJose().catch(e => console.log('jose failed:', e.message.substring(0, 200)));
  } catch(e) {
    console.log('jose not available or failed:', e.message.substring(0, 100));
  }
  
  // Try a different approach - directly sign using Node.js crypto
  // Maybe createSign without parsing first?
  try {
    const sign = crypto.createSign('RSA-SHA256');
    sign.update('test');
    // Try with the raw PEM
    const sig = sign.sign({key: pem, padding: crypto.constants.RSA_PKCS1_PADDING});
    console.log('Direct sign SUCCESS! Signature length:', sig.length);
  } catch (e) {
    console.log('Direct sign failed:', e.message.substring(0, 200));
  }
}
