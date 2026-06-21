import { readFileSync } from 'fs'
import { createPrivateKey } from 'crypto'

const raw = readFileSync('service-account.json', 'utf-8')
const sa = JSON.parse(raw)
const pk = sa.private_key

// Try different parse approaches
console.log('=== Approach 1: direct PEM ===')
try {
  const k = createPrivateKey(pk)
  console.log('OK:', k.asymmetricKeyType)
} catch(e) {
  console.log('FAIL:', e.message.split('\n')[0])
}

console.log('\n=== Approach 2: PEM with \\r\\n removal ===')
try {
  const cleaned = pk.replace(/\r\n/g, '\n')
  const k = createPrivateKey(cleaned)
  console.log('OK:', k.asymmetricKeyType)
} catch(e) {
  console.log('FAIL:', e.message.split('\n')[0])
}

console.log('\n=== Approach 3: DER from base64 ===')
// Get base64 content
let b64 = pk.replace('-----BEGIN PRIVATE KEY-----\n', '').replace('\n-----END PRIVATE KEY-----\n', '').replace('\n-----END PRIVATE KEY-----', '')
b64 = b64.replace(/\n/g, '').replace(/\r/g, '')
console.log('Base64 length:', b64.length)
try {
  const der = Buffer.from(b64, 'base64')
  console.log('DER length:', der.length)
  // Try PKCS#8 DER
  const k = createPrivateKey({ key: der, format: 'der', type: 'pkcs8' })
  console.log('OK:', k.asymmetricKeyType)
} catch(e) {
  console.log('FAIL:', e.message.split('\n')[0])
}

console.log('\n=== Approach 4: Check PEM markers ===')
const lines = pk.split('\n')
console.log('Line count:', lines.length)
console.log('First line:', lines[0])
console.log('Last non-empty:', lines.filter(l => l.trim())[lines.filter(l => l.trim()).length - 1])
console.log('All lines start with valid PEM:', lines[0] === '-----BEGIN PRIVATE KEY-----')
console.log('All lines end with valid PEM:', lines.filter(l => l.trim()).pop() === '-----END PRIVATE KEY-----')
