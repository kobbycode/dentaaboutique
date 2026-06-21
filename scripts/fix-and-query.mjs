import fs from 'fs';

// Read original file
const raw = fs.readFileSync('service-account.json', 'utf8');

// Check if key has literal \n or actual newlines
const pkMatch = raw.match(/"private_key":\s*"([\s\S]+?)"(?=\s*[,}])/);
if (!pkMatch) {
  console.error('Could not parse private_key from file');
  process.exit(1);
}

const rawKeyValue = pkMatch[1];
console.log('Has literal \\n:', rawKeyValue.includes('\\n'));
console.log('Has actual newline:', rawKeyValue.includes('\n'));
console.log('Starts with:', JSON.stringify(rawKeyValue.substring(0, 60)));

// Fix: replace literal \n with actual newlines
const fixed = raw.replace(/"private_key":\s*"([\s\S]+?)"(?=\s*[,}])/, (match, key) => {
  const fixedKey = key.replace(/\\n/g, '\n');
  return `"private_key": "${fixedKey}"`;
});

fs.writeFileSync('service-account-fixed.json', fixed, 'utf8');

// Now try with the fixed file
const sa = JSON.parse(fs.readFileSync('service-account-fixed.json', 'utf8'));

import admin from 'firebase-admin';
admin.initializeApp({
  credential: admin.credential.cert(sa)
});

try {
  const list = await admin.firestore().collection('users').get();
  console.log('Total users:', list.size);
  if (list.size === 0) {
    console.log('No users found in Firestore.');
  }
  list.forEach(doc => {
    const d = doc.data();
    console.log({ uid: doc.id, email: d.email, name: d.name, role: d.role });
  });
} catch (e) {
  console.error('Error querying Firestore:', e.message);
}

await admin.app().delete();
