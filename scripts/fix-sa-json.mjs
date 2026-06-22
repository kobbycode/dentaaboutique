import { readFileSync, writeFileSync } from 'fs';

const path = 'service-account-fixed.json';
let raw = readFileSync(path, 'utf8');

// The private_key contains literal newlines which breaks JSON.parse.
// Read the actual key value, re-encode it with proper JSON escaping.
const parsed = JSON.parse(raw, (key, value) => {
  if (key === 'private_key') {
    // Keep as-is, JSON.parse will handle it since the value has literal newlines
    // Actually, JSON.parse can handle literal newlines within a string value
  }
  return value;
});

// Re-stringify with proper escaping
const fixed = JSON.stringify(parsed, null, 2);
writeFileSync(path, fixed, 'utf8');
console.log('Fixed:', path);
console.log('Valid JSON. Project:', parsed.project_id);
