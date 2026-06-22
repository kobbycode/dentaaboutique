const fs = require('fs');

const pem = fs.readFileSync('key_from_env.pem', 'utf8');
const parts = pem.split('-----');
const b64Orig = parts[2].replace(/\n/g, '').replace(/\r/g, '');
const b64Fixed = b64Orig.replace(/-/g, '+').replace(/_/g, '/');

// Show the difference
const derOrig = Buffer.from(b64Orig, 'base64');
const derFixed = Buffer.from(b64Fixed, 'base64');

console.log('Original base64 first 50 chars:');
console.log(b64Orig.substring(0, 50));
console.log('Fixed base64 first 50 chars:');
console.log(b64Fixed.substring(0, 50));
console.log();

// Show where the '-' chars are
for (let i = 0; i < b64Orig.length; i++) {
  if (b64Orig[i] === '-') {
    console.log(`- at base64 position ${i} (affects DER bytes ${Math.floor(i*6/8)}-${Math.floor((i+1)*6/8)})`);
  }
}

// Compare DER hex at relevant positions
console.log();
console.log('DER hex orig (0-40):', derOrig.slice(0, 40).toString('hex').toUpperCase());
console.log('DER hex fixed (0-40):', derFixed.slice(0, 40).toString('hex').toUpperCase());
console.log();
console.log('DER hex orig (520-540):', derOrig.slice(520, 540).toString('hex').toUpperCase());
console.log('DER hex fixed (520-540):', derFixed.slice(520, 540).toString('hex').toUpperCase());

// Check if the fixed DER differs
let diffCount = 0;
for (let i = 0; i < Math.max(derOrig.length, derFixed.length); i++) {
  if (derOrig[i] !== derFixed[i]) {
    if (diffCount < 5) console.log(`Diff at DER byte ${i}: orig=0x${derOrig[i].toString(16)}, fixed=0x${derFixed[i].toString(16)}`);
    diffCount++;
  }
}
console.log(`Total differing bytes: ${diffCount}`);
