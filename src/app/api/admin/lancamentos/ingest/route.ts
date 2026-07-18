import { NextRequest, NextResponse, after } from 'next/server'
import { readFileSync } from 'node:fs'
import { createSign } from 'node:crypto'
import { PutObjectCommand, S3Client } from '@aws-sdk/client-s3'
import { FieldValue } from 'firebase-admin/firestore'
import { isAdminRequest } from '@/lib/admin-auth'
import { adminDb } from '@/lib/firebase/admin'

/**
 * Ingestão do PDF de lançamento: recebe o arquivo, sobe no R2, cria o doc
 * `processing` e dispara o worker (motor de extração) em background com `after()`
 * — responde rápido; o corretor acompanha pela tela de progresso (onSnapshot).
 * O worker faz a extração das imagens + textos e monta a página.
 */
export const maxDuration = 120

const WORKER_URL =
  process.env.LANCAMENTO_WORKER_URL ?? 'https://lancamento-worker-417123827585.us-central1.run.app'

const r2 = new S3Client({
  region: 'auto',
  endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId: process.env.R2_ACCESS_KEY_ID ?? '',
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY ?? '',
  },
})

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
  const form = await req.formData()
  const file = form.get('file')
  const id = String(form.get('id') ?? '')
  if (!(file instanceof File)) return NextResponse.json({ error: 'sem arquivo' }, { status: 400 })
  if (!id) return NextResponse.json({ error: 'sem id' }, { status: 400 })
  if (file.type !== 'application/pdf') {
    return NextResponse.json({ error: 'Envie um arquivo PDF.' }, { status: 400 })
  }

  const pdfKey = `lancamentos/${id}/source.pdf`
  const bytes = Buffer.from(await file.arrayBuffer())
  await r2.send(
    new PutObjectCommand({
      Bucket: process.env.R2_BUCKET,
      Key: pdfKey,
      Body: bytes,
      ContentType: 'application/pdf',
    }),
  )

  await adminDb.doc(`lancamentos/${id}`).set({
    status: 'processing',
    step: 'Recebendo o material…',
    pdfKey,
    published: false,
    createdAt: FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp(),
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
        .doc(`lancamentos/${id}`)
        .set({ status: 'failed', error: 'Falha ao iniciar o processamento. Tente enviar de novo.' }, { merge: true })
        .catch(() => {})
    }
  })

  return NextResponse.json({ id })
}
