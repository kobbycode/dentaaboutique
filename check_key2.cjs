const fs = require('fs');
const crypto = require('crypto');

// Check the service account files
[ 'service-account.json', 'service-account-fixed.json' ].forEach(f => {
  if (!fs.existsSync(f)) return;
  const sa = JSON.parse(fs.readFileSync(f, 'utf8'));
  const pk = sa.private_key;
  console.log(`=== ${f} ===`);
  console.log('PEM length:', pk.length);
  console.log('First line:', pk.split('\n')[0]);
  console.log('Last line:', pk.trim().split('\n').pop());
  const b64lines = pk.split('-----')[2].split('\n').filter(l => l.trim());
  console.log('Base64 lines:', b64lines.length);
  const b64 = b64lines.join('');
  console.log('B64 length:', b64.length);
  // Check for non-base64 characters
  const invalid = b64.replace(/[A-Za-z0-9+/=]/g, '');
  if (invalid) console.log('INVALID base64 chars:', [...new Set(invalid)].join(','));
  else console.log('All valid base64 chars');
  const der = Buffer.from(b64, 'base64');
  console.log('DER length:', der.length);
  console.log('DER hex start:', der.slice(0, 6).toString('hex').toUpperCase());
  console.log('DER hex end:', der.slice(-4).toString('hex').toUpperCase());
  try {
    const k = crypto.createPrivateKey({ key: pk, format: 'pem' });
    console.log('PARSES OK:', k.asymmetricKeyType);
  } catch (e) {
    console.log('FAIL:', e.message.substring(0, 150));
  }
  console.log('');
});

// Check the key_from_env.pem
if (fs.existsSync('key_from_env.pem')) {
  console.log('=== key_from_env.pem ===');
  const pem = fs.readFileSync('key_from_env.pem', 'utf8');
  console.log('PEM length:', pem.length);
  const b64lines = pem.split('-----')[2].split('\n').filter(l => l.trim());
  console.log('Base64 lines:', b64lines.length);
  const b64 = b64lines.join('');
  const invalid = b64.replace(/[A-Za-z0-9+/=]/g, '');
  if (invalid) console.log('INVALID base64 chars:', [...new Set(invalid)].join(','));
  else console.log('All valid base64 chars');
  const der = Buffer.from(b64, 'base64');
  console.log('DER length:', der.length);
  console.log('DER hex start:', der.slice(0, 6).toString('hex').toUpperCase());
  try {
    const k = crypto.createPrivateKey({ key: pem, format: 'pem' });
    console.log('PARSES OK:', k.asymmetricKeyType);
  } catch (e) {
    console.log('FAIL:', e.message.substring(0, 150));
  }
}

// Check if PEM lines are 64 chars (standard)
const pem = fs.readFileSync('key_from_env.pem', 'utf8');
const lines = pem.split('\n').filter(l => l && !l.startsWith('-----'));
lines.forEach((l, i) => {
  if (l.length !== 64 && i < lines.length - 1) {
    console.log('Line', i, 'length:', l.length, '->', l.substring(0, 20));
  }
});
if (lines.length > 0) {
  console.log('Last base64 line length:', lines[lines.length-1].length);
}
