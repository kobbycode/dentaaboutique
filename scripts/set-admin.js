import { readFileSync } from 'fs'
import { fileURLToPath } from 'url'
import { dirname, resolve } from 'path'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

const email = process.argv[2]
const role = process.argv[3] || 'admin'

if (!email) {
  process.stderr.write('Usage: node scripts/set-admin.js <email> [role]\n')
  process.stderr.write('  role: "admin" (default) or "super_admin"\n')
  process.exit(1)
}

if (!['admin', 'super_admin'].includes(role)) {
  process.stderr.write(`Invalid role "${role}". Use "admin" or "super_admin".\n`)
  process.exit(1)
}

async function run() {
  // Try method 1: google-auth-library with service account file
  const saPath = resolve(__dirname, '..', 'service-account.json')
  try {
    const sa = JSON.parse(readFileSync(saPath, 'utf-8'))
    
    const { GoogleAuth } = await import('google-auth-library')
    const auth = new GoogleAuth({
      credentials: sa,
      scopes: ['https://www.googleapis.com/auth/cloud-platform', 'https://www.googleapis.com/auth/datastore'],
    })
    const client = await auth.getClient()
    
    const projectId = sa.project_id
    
    // List all users in Firestore
    const listUrl = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/users?pageSize=1000`
    const listResp = await client.request({ url: listUrl, method: 'GET' })
    const docs = listResp.data.documents || []
    
    let uid = null
    for (const doc of docs) {
      const docEmail = doc.fields?.email?.stringValue
      if (docEmail === email) {
        uid = doc.name.split('/').pop()
        break
      }
    }
    
    if (!uid) {
      throw new Error(`User "${email}" not found in Firestore. Register first via /register, then re-run.`)
    }
    
    // Update role
    const updateUrl = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/users/${uid}?updateMask.fieldPaths=role`
    await client.request({
      url: updateUrl,
      method: 'PATCH',
      data: { fields: { role: { stringValue: role } } },
    })
    
    process.stdout.write(`Set "${role}" role for ${email} (UID: ${uid})\n`)
    return
  } catch (e) {
    if (e.message && e.message.includes('not found in Firestore')) {
      throw e
    }
    process.stderr.write(`Method 1 failed: ${e.message}\nTrying method 2...\n`)
  }

  // Method 2: Firebase Auth REST API to sign in admin, then update
  // This requires knowing an admin password, so just guide the user
  process.stderr.write('\nBoth methods failed. Please set the role manually:\n')
  process.stderr.write(`1. Go to https://console.firebase.google.com/project/dentaahs-heritage/firestore/data\n`)
  process.stderr.write(`2. Find the user document for ${email}\n`)
  process.stderr.write(`3. Set field role = "${role}" (string value)\n`)
  process.exit(1)
}

run().catch((e) => {
  process.stderr.write(String(e?.message || e) + '\n')
  process.exit(1)
})