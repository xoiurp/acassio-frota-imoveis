import { NextRequest, NextResponse, after } from 'next/server'
import { readFileSync } from 'node:fs'
import { createSign } from 'node:crypto'
import { FieldValue } from 'firebase-admin/firestore'
import { isAdminRequest } from '@/lib/admin-auth'
import { adminDb } from '@/lib/firebase/admin'

/**
 * Dispara o processamento do lançamento. O PDF já foi enviado direto ao R2
 * (via URL assinada de /upload-url) em `lancamentos/{id}/source.pdf`. Aqui só
 * criamos o doc `processing` e chamamos o worker (motor de extração) em
 * background — resposta rápida; o corretor acompanha pela tela de progresso.
 */
const WORKER_URL =
  process.env.LANCAMENTO_WORKER_URL ?? 'https://lancamento-worker-417123827585.us-central1.run.app'

/** OIDC token p/ o worker privado (mesma SA do chatbot, run.invoker no worker). */
async function mintOidc(audience: string): Promise<string> {
  const raw = process.env.GEMINI_SERVICE_ACCOUNT?.trim()
  if (!raw) throw new Error('GEMINI_SERVICE_ACCOUNT ausente')
  const sa = JSON.parse(raw.startsWith('{') ? raw : readFileSync(raw, 'utf8')) as {
    client_email: string
    private_key: string
  }
  const b64 = (o: object) => Buffer.from(JSON.stringify(o)).toString('base64url')
  const now = Math.floor(Date.now() / 1000)
  const jwt = `${b64({ alg: 'RS256', typ: 'JWT' })}.${b64({
    iss: sa.client_email,
    sub: sa.client_email,
    aud: 'https://oauth2.googleapis.com/token',
    iat: now,
    exp: now + 3600,
    target_audience: audience,
  })}`
  const sig = createSign('RSA-SHA256').update(jwt).sign(sa.private_key, 'base64url')
  const r = (await (
    await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: `grant_type=urn:ietf:params:oauth:grant-type:jwt-bearer&assertion=${jwt}.${sig}`,
    })
  ).json()) as { id_token?: string }
  if (!r.id_token) throw new Error('sem id_token')
  return r.id_token
}

export async function POST(req: NextRequest) {
  if (!(await isAdminRequest(req))) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 })
  }
  const { id } = (await req.json().catch(() => ({}))) as { id?: string }
  if (!id) return NextResponse.json({ error: 'sem id' }, { status: 400 })

  // A landing de PDF nasce como um `development` (mesma listagem/campos das
  // manuais); `status: draft` mantém fora do público até publicar. O worker
  // preenche pageData/galleryAssets e title/description via `landingStatus`.
  const pdfKey = `lancamentos/${id}/source.pdf`
  const now = new Date().toISOString()
  await adminDb.doc(`developments/${id}`).set({
    slug: '',
    code: '',
    title: '',
    description: '',
    status: 'draft',
    regionId: '',
    city: '',
    neighborhood: '',
    images: [],
    floorPlans: [],
    amenities: [],
    relatedPropertyIds: [],
    showcaseIds: [],
    landingStatus: 'processing',
    landingStep: 'Recebendo o material…',
    pdfKey,
    createdAt: now,
    updatedAt: now,
  })

  // dispara o motor em background (mantido vivo por after())
  after(async () => {
    try {
      const token = await mintOidc(WORKER_URL)
      await fetch(`${WORKER_URL}/process`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ lancamentoId: id }),
      })
    } catch {
      await adminDb
        .doc(`developments/${id}`)
        .set({ landingStatus: 'failed', landingError: 'Falha ao iniciar o processamento. Tente enviar de novo.' }, { merge: true })
        .catch(() => {})
    }
  })

  return NextResponse.json({ id })
}
