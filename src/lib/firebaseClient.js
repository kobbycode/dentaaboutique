import { initializeApp, getApps } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'
import { getStorage } from 'firebase/storage'

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
}

// Check if all required environment variables are set (use static dot access so Next.js inlines NEXT_PUBLIC_* in client bundles)
export function validateEnvVars() {
  const required = [
    ['NEXT_PUBLIC_FIREBASE_API_KEY', process.env.NEXT_PUBLIC_FIREBASE_API_KEY],
    ['NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN', process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN],
    ['NEXT_PUBLIC_FIREBASE_PROJECT_ID', process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID],
    ['NEXT_PUBLIC_FIREBASE_APP_ID', process.env.NEXT_PUBLIC_FIREBASE_APP_ID],
  ]
  const missing = required.filter(([, value]) => !value).map(([key]) => key)
  if (missing.length > 0) {
    console.warn(
      `⚠️ Missing Firebase environment variables: ${missing.join(', ')}. ` +
      `Please add them to .env.local file.`
    )
    return false
  }
  return true
}

// Check for optional variables
export function checkOptionalEnvVars() {
  const optional = [
    ['NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID', process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID],
    ['NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET', process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET],
    ['NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID', process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID],
    ['NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY', process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY],
  ]
  const missing = optional.filter(([, value]) => !value).map(([key]) => key)
  if (missing.length > 0) {
    console.log(`ℹ️ Optional env vars not set: ${missing.join(', ')}`)
  }
}

// Initialize Firebase
export function isFirebaseConfigured() {
  return validateEnvVars() && Boolean(
    firebaseConfig.apiKey &&
      firebaseConfig.authDomain &&
      firebaseConfig.projectId &&
      firebaseConfig.appId
  )
}

export function getFirebaseClientApp() {
  if (!isFirebaseConfigured()) {
    throw new Error('Firebase client is not configured. Check .env.local')
  }
  if (!getApps().length) {
    // Warn about missing env vars in development
    if (process.env.NODE_ENV !== 'production') {
      validateEnvVars()
    }
    initializeApp(firebaseConfig)
  }
  return getApps()[0]
}

export function getFirebaseAuth() {
  return getAuth(getFirebaseClientApp())
}

export function getFirebaseDb() {
  const databaseId = process.env.NEXT_PUBLIC_FIREBASE_DATABASE_ID || '(default)'
  return getFirestore(getFirebaseClientApp(), databaseId)
}

export function getFirebaseStorage() {
  return getStorage(getFirebaseClientApp())
}