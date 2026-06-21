const fs = require('fs');
const env = fs.readFileSync('.env', 'utf8');
const m = env.match(/FIREBASE_PRIVATE_KEY="([^]*?)"/);
let pk = m ? m[1] : null;
pk = pk.replace(/\\n/g, '\n');
fs.writeFileSync('test_key.pem', pk);
console.log('Wrote test_key.pem');
try {
  const crypto = require('crypto');
  const keyObj = crypto.createPrivateKey(fs.readFileSync('test_key.pem'));
  console.log('Key type:', keyObj.asymmetricKeyType);
} catch(e) { console.error('Crypto error:', e.message); }
