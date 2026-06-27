import { getApp, getApps, initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { initializeFirestore } from 'firebase/firestore'
import { getStorage } from 'firebase/storage'

/**
 * Inicialização do Firebase (SDK client).
 *
 * O site é export estático (`output: 'export'`), então não há servidor: tudo
 * roda no browser e a proteção dos dados vem das Security Rules do Firestore/
 * Storage — NÃO do segredo da config. Os valores abaixo são públicos por
 * natureza e ficam em `NEXT_PUBLIC_*` (inlined no build).
 *
 * ponytail: sem analytics/emulator aqui — adicionar quando precisar.
 */
const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
}

export const firebaseApp = getApps().length ? getApp() : initializeApp(firebaseConfig)
export const db = initializeFirestore(firebaseApp, { ignoreUndefinedProperties: true })
export const auth = getAuth(firebaseApp)
export const storage = getStorage(firebaseApp)
