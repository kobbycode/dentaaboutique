const { generateKeyPairSync, createPrivateKey } = require('crypto');
const { publicKey, privateKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
const pk = privateKey.export({ type: 'pkcs8', format: 'pem' });
console.log('Generated RSA 2048 key OK, PEM starts:', pk.substring(0, 50));
const k = createPrivateKey(pk);
console.log('Re-imported OK:', k.asymmetricKeyType, k.asymmetricKeySize);
