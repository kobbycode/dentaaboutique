const fs = require('fs');
const sa = JSON.parse(fs.readFileSync('boutique-f2fcb-firebase-adminsdk-fbsvc-eeb1ca4994.json', 'utf8'));

// Read current .env
let env = fs.readFileSync('.env', 'utf8');

// Update FIREBASE_PRIVATE_KEY_BASE64
const b64Key = Buffer.from(sa.private_key, 'utf8').toString('base64');
const lines = env.split('\n');
let found = false;
for (let i = 0; i < lines.length; i++) {
  if (lines[i].startsWith('FIREBASE_PRIVATE_KEY_BASE64=')) {
    lines[i] = 'FIREBASE_PRIVATE_KEY_BASE64=' + b64Key;
    found = true;
    break;
  }
}
if (!found) {
  lines.push('FIREBASE_PRIVATE_KEY_BASE64=' + b64Key);
}

// Also update FIREBASE_CLIENT_EMAIL if needed
for (let i = 0; i < lines.length; i++) {
  if (lines[i].startsWith('FIREBASE_CLIENT_EMAIL=')) {
    lines[i] = 'FIREBASE_CLIENT_EMAIL=' + sa.client_email;
    break;
  }
}

fs.writeFileSync('.env', lines.join('\n'));
console.log('Updated .env with new key');

// Also update .env.local and .env.production
['.env.local', '.env.production'].forEach(f => {
  if (fs.existsSync(f)) {
    let content = fs.readFileSync(f, 'utf8');
    content = content.replace(/FIREBASE_PRIVATE_KEY_BASE64=.*/g, 'FIREBASE_PRIVATE_KEY_BASE64=' + b64Key);
    content = content.replace(/FIREBASE_CLIENT_EMAIL=.*/g, 'FIREBASE_CLIENT_EMAIL=' + sa.client_email);
    fs.writeFileSync(f, content);
    console.log('Updated ' + f);
  }
});
