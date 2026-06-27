import 'server-only'
import { cert, getApp, getApps, initializeApp, type App } from 'firebase-admin/app'
import { getFirestore } from 'firebase-admin/firestore'

/**
 * Admin SDK — só roda no servidor (server components, route handlers, scripts).
 * Em App Hosting a credencial vem do ambiente (Application Default Credentials).
 * Em dev, defina FIREBASE_SERVICE_ACCOUNT (JSON da service account) no .env.local.
 */
function initAdmin(): App {
  if (getApps().length) return getApp()

  const raw = process.env.FIREBASE_SERVICE_ACCOUNT
  if (raw) {
    const sa = JSON.parse(raw)
    return initializeApp({ credential: cert(sa) })
  }
  // App Hosting / ambiente com ADC
  return initializeApp()
}

const adminApp = initAdmin()
export const adminDb = getFirestore(adminApp)
adminDb.settings({ ignoreUndefinedProperties: true })
