import { cert, getApps, initializeApp } from 'firebase-admin/app'
import { getAuth } from 'firebase-admin/auth'
import { getFirestore } from 'firebase-admin/firestore'

function getPrivateKey() {
  // Support base64-encoded key (no newline/escaping issues)
  const b64 = process.env.FIREBASE_PRIVATE_KEY_BASE64
  if (b64) return Buffer.from(b64, 'base64').toString('utf8')
  const key = process.env.FIREBASE_PRIVATE_KEY
  if (!key) return undefined
  return key.replace(/\\n/g, '\n')
}

export function isFirebaseAdminConfigured() {
  return Boolean(
    process.env.FIREBASE_PROJECT_ID &&
    process.env.FIREBASE_CLIENT_EMAIL &&
    getPrivateKey()
  )
}

export function getFirebaseAdminApp() {
  if (!isFirebaseAdminConfigured()) {
    throw new Error('Firebase Admin SDK credentials are not configured')
  }
  if (!getApps().length) {
    initializeApp({
      credential: cert({
        projectId: process.env.FIREBASE_PROJECT_ID,
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
        privateKey: getPrivateKey(),
      }),
    })
  }
  return getApps()[0]
}

export function getFirebaseAdminAuth() {
  return getAuth(getFirebaseAdminApp())
}

export function getFirebaseAdminDb() {
  const databaseId = process.env.FIREBASE_DATABASE_ID || '(default)'
  return getFirestore(getFirebaseAdminApp(), databaseId)
}
