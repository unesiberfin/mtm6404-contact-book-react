import { initializeApp } from 'firebase/app'
import { getFirestore } from 'firebase/firestore'
import { getAuth, signInAnonymously } from 'firebase/auth'

// Test mode exercises the browser preview without touching the live database.
const env = import.meta.env.MODE === 'test' ? {} : import.meta.env
const config = {
  apiKey: env.VITE_FIREBASE_API_KEY,
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: env.VITE_FIREBASE_APP_ID,
}
const required = ['apiKey', 'authDomain', 'projectId', 'appId']
export const hasFirebaseConfig = required.every((key) => Boolean(config[key]))
export const hasPartialConfig =
  Object.values(config).some(Boolean) && !hasFirebaseConfig
const app = hasFirebaseConfig ? initializeApp(config) : null
const db = app ? getFirestore(app) : null

// Enable the Anonymous provider in Firebase Authentication for cloud mode.
export async function authenticate() {
  if (!app) throw new Error('Firebase configuration is missing.')
  const auth = getAuth(app)
  await auth.authStateReady()
  if (!auth.currentUser) await signInAnonymously(auth)
}
export default db
