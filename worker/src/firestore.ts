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

/** O lançamento é um `development`: o pipeline usa `landingStatus`/`landingStep`
 *  (o `status` do doc é o do CRM: draft/published…, controlado pelo corretor). */
export type Lancamento = {
  landingStatus?: 'processing' | 'ready' | 'failed'
  landingStep?: string
  landingError?: string
  pdfKey: string
  title?: string
  slug?: string
  description?: string
  galleryAssets?: Asset[]
  pageData?: PuckData
  meta?: Record<string, unknown>
}

const ref = (id: string) => db.doc(`developments/${id}`)

export async function getLancamento(id: string): Promise<Lancamento | null> {
  const snap = await ref(id).get()
  return snap.exists ? (snap.data() as Lancamento) : null
}

export async function setStep(id: string, step: string): Promise<void> {
  await ref(id).set({ landingStep: step, updatedAt: FieldValue.serverTimestamp() }, { merge: true })
}

export async function setReady(
  id: string,
  data: {
    pageData: PuckData
    galleryAssets: Asset[]
    meta: Record<string, unknown>
    fill?: { title?: string; description?: string } // só campos ainda vazios
  },
): Promise<void> {
  const { fill, ...rest } = data
  await ref(id).set(
    {
      landingStatus: 'ready',
      landingStep: FieldValue.delete(),
      landingError: FieldValue.delete(),
      ...(fill ?? {}),
      ...rest,
      updatedAt: FieldValue.serverTimestamp(),
    },
    { merge: true },
  )
}

export async function setFailed(id: string, error: string): Promise<void> {
  await ref(id).set(
    { landingStatus: 'failed', landingError: error, landingStep: FieldValue.delete(), updatedAt: FieldValue.serverTimestamp() },
    { merge: true },
  )
}
