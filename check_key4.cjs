const fs = require('fs');
const crypto = require('crypto');

const pem = fs.readFileSync('key_from_env.pem', 'utf8');
const parts = pem.split('-----');
const rawB64 = parts[2];

// Show ALL lines and look for non-standard chars
const lines = rawB64.split('\n').filter(l => l.trim());
console.log('Total base64 lines:', lines.length);
let fullB64 = '';
let totalInvalid = 0;
const invalidPositions = [];

for (let li = 0; li < lines.length; li++) {
  const line = lines[li].trim();
  if (!line) continue;
  for (let ci = 0; ci < line.length; ci++) {
    const ch = line[ci];
    if (!/[A-Za-z0-9+/=]/.test(ch)) {
      totalInvalid++;
      if (totalInvalid <= 10) {
        console.log(`  Invalid char '${ch}' at line ${li}, pos ${ci} (overall pos ${fullB64.length + ci})`);
      }
    }
  }
  fullB64 += line;
}

console.log('Total invalid chars:', totalInvalid);
console.log('Full base64 length:', fullB64.length);

// Now convert from base64url -> base64
const fixedB64 = fullB64.replace(/-/g, '+').replace(/_/g, '/');
const invalidAfter = fixedB64.replace(/[A-Za-z0-9+/=]/g, '');
if (invalidAfter) {
  console.log('STILL invalid chars after fix:', [...new Set(invalidAfter)].join(','));
} else {
  console.log('All chars valid after base64url fix');
}

const der = Buffer.from(fixedB64, 'base64');
console.log('DER length:', der.length);
console.log('DER hex 0-30:', der.slice(0, 30).toString('hex').toUpperCase());

// Now fix SEQUENCE length
const content = der.slice(4);
let newDer = Buffer.alloc(4 + content.length);
newDer[0] = 0x30;
// Write length
const len = content.length;
if (len < 128) {
  newDer[1] = len;
} else if (len < 256) {
  newDer[1] = 0x81;
  newDer[2] = len;
} else {
  newDer[1] = 0x82;
  newDer[2] = (len >> 8) & 0xFF;
  newDer[3] = len & 0xFF;
}
// Copy content starting after length header
let contentOffset = len < 128 ? 2 : (len < 256 ? 3 : 4);
content.copy(newDer, contentOffset);
console.log('Fixed DER length:', newDer.length);
console.log('Fixed DER hex 0-30:', newDer.slice(0, 30).toString('hex').toUpperCase());

// Try to parse fixed DER
try {
  const k = crypto.createPrivateKey({ key: newDer, format: 'der', type: 'pkcs8' });
  console.log('SUCCESS:', k.asymmetricKeyType);
} catch (e) {
  console.log('FAIL:', e.message.substring(0, 200));
}
