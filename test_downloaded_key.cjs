const crypto = require('crypto');
const fs = require('fs');

const sa = JSON.parse(fs.readFileSync('boutique-f2fcb-firebase-adminsdk-fbsvc-eeb1ca4994.json', 'utf8'));
const pk = sa.private_key;
console.log('Key length:', pk.length);

try {
  const k = crypto.createPrivateKey({ key: pk, format: 'pem' });
  console.log('SUCCESS! Key type:', k.asymmetricKeyType, 'Size:', k.asymmetricKeySize);
  
  // Test actual signing
  const sign = crypto.createSign('RSA-SHA256');
  sign.update('test');
  const sig = sign.sign(k);
  console.log('Signing test OK, signature length:', sig.length);
  
  const verify = crypto.createVerify('RSA-SHA256');
  verify.update('test');
  const pub = crypto.createPublicKey(k);
  console.log('Verification OK:', verify.verify(pub, sig));
  
  // Save as service-account-fixed.json
  fs.writeFileSync('service-account-fixed.json', JSON.stringify(sa, null, 2));
  console.log('Copied to service-account-fixed.json');
} catch (e) {
  console.log('FAIL:', e.message.substring(0, 200));
}
