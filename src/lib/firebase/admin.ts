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

export const adminApp = initAdmin()
export const adminDb = getFirestore(adminApp)
// settings() só pode ser chamado uma vez por instância de Firestore; em builds
// o módulo pode ser avaliado mais de uma vez (chunks distintos), então é idempotente.
try {
  adminDb.settings({ ignoreUndefinedProperties: true })
} catch {
  // já configurado em outra avaliação do módulo
}

// NOTA: este módulo NÃO usa `firebase-admin/auth` de propósito — aquele pacote
// arrasta jwks-rsa→jose (ESM) e quebra no runtime serverless do Vercel
// (ERR_REQUIRE_ESM). A verificação de ID token (rota de upload) é feita em
// `./verify-id-token` com a `jose` importada diretamente como ESM.
