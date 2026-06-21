import fs from 'fs';
const raw = fs.readFileSync('service-account.json', 'utf8');
const sa = JSON.parse(raw);
const key = sa.private_key;

const firstLine = key.split('\n')[0];
console.log('Header:', firstLine);
console.log('Has RSA indicator:', key.includes('RSA'));

// check raw file for literal backslash-n vs actual newlines
const pkMatch = raw.match(/"private_key":\s*"([^"]+)"/);
if (pkMatch) {
  const rawKey = pkMatch[1];
  console.log('Raw key preview:', JSON.stringify(rawKey.substring(0, 80)));
  console.log('Has literal \\n:', rawKey.includes('\\n'));
  console.log('Has actual newlines:', rawKey.includes('\n'));
  console.log('Actual newline count:', (rawKey.match(/\n/g) || []).length);
}
