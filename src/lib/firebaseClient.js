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

const DATABASE_ID = process.env.NEXT_PUBLIC_FIREBASE_DATABASE_ID || '(default)'

export function isFirebaseConfigured() {
  return Boolean(
    firebaseConfig.apiKey &&
      firebaseConfig.authDomain &&
      firebaseConfig.projectId &&
      firebaseConfig.appId
  )
}

export function getFirebaseClientApp() {
  if (!isFirebaseConfigured()) {
    throw new Error('Firebase client is not configured')
  }
  if (!getApps().length) initializeApp(firebaseConfig)
  return getApps()[0]
}

export function getFirebaseAuth() {
  return getAuth(getFirebaseClientApp())
}

export function getFirebaseDb() {
  return getFirestore(getFirebaseClientApp(), DATABASE_ID)
}

export function getFirebaseStorage() {
  return getStorage(getFirebaseClientApp())
}
