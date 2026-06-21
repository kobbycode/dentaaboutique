import { readFileSync } from 'fs'
import { resolve, dirname } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const uid = process.argv[2]
const role = process.argv[3] || 'super_admin'

if (!uid) {
  console.error('Usage: node scripts/promote-by-uid.mjs <uid> [role]')
  process.exit(1)
}

const sa = JSON.parse(readFileSync(resolve(__dirname, '..', 'service-account.json'), 'utf-8'))

const { GoogleAuth } = await import('google-auth-library')
const auth = new GoogleAuth({
  credentials: sa,
  scopes: ['https://www.googleapis.com/auth/cloud-platform', 'https://www.googleapis.com/auth/datastore'],
})
const client = await auth.getClient()

const updateUrl = `https://firestore.googleapis.com/v1/projects/${sa.project_id}/databases/(default)/documents/users/${uid}?updateMask.fieldPaths=role`
await client.request({
  url: updateUrl,
  method: 'PATCH',
  data: { fields: { role: { stringValue: role } } },
})

console.log(`Set role "${role}" for UID: ${uid}`)
