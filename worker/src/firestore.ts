import { initializeApp, getApps, type App } from 'firebase-admin/app'
import { getFirestore, FieldValue } from 'firebase-admin/firestore'
import type { Asset } from './schema.ts'
import type { PuckData } from './puck.ts'

/** firebase-admin via ADC — SEM chave. Cloud Run: SA anexada; local: GOOGLE_APPLICATION_CREDENTIALS. */
const app: App = getApps().length ? getApps()[0]! : initializeApp()
const db = getFirestore(app)
try {
  db.settings({ ignoreUndefinedProperties: true })
} catch {
  /* já configurado */
}

export type Lancamento = {
  status: 'processing' | 'ready' | 'failed'
  step?: string
  error?: string
  pdfKey: string
  slug?: string
  published?: boolean
  galleryAssets?: Asset[]
  pageData?: PuckData
  meta?: Record<string, unknown>
}

const ref = (id: string) => db.doc(`lancamentos/${id}`)

export async function getLancamento(id: string): Promise<Lancamento | null> {
  const snap = await ref(id).get()
  return snap.exists ? (snap.data() as Lancamento) : null
}

export async function setStep(id: string, step: string): Promise<void> {
  await ref(id).set({ step, updatedAt: FieldValue.serverTimestamp() }, { merge: true })
}

export async function setReady(
  id: string,
  data: { pageData: PuckData; galleryAssets: Asset[]; meta: Record<string, unknown> },
): Promise<void> {
  await ref(id).set(
    { status: 'ready', step: FieldValue.delete(), error: FieldValue.delete(), ...data, updatedAt: FieldValue.serverTimestamp() },
    { merge: true },
  )
}

export async function setFailed(id: string, error: string): Promise<void> {
  await ref(id).set(
    { status: 'failed', error, step: FieldValue.delete(), updatedAt: FieldValue.serverTimestamp() },
    { merge: true },
  )
}
