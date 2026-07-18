import { NextRequest, NextResponse } from 'next/server'
import { PutObjectCommand, S3Client } from '@aws-sdk/client-s3'
import { getSignedUrl } from '@aws-sdk/s3-request-presigner'
import { isAdminRequest } from '@/lib/admin-auth'

/**
 * Devolve uma URL assinada para o navegador subir o PDF do book DIRETO no R2,
 * sem passar pela função Vercel (que tem teto de ~4.5 MB no corpo — books têm
 * 12–60 MB). O ingest depois só cria o doc e dispara o worker.
 */
const r2 = new S3Client({
  region: 'auto',
  endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId: process.env.R2_ACCESS_KEY_ID ?? '',
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY ?? '',
  },
})

export async function POST(req: NextRequest) {
  if (!(await isAdminRequest(req))) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 })
  }
  const { id } = (await req.json().catch(() => ({}))) as { id?: string }
  if (!id) return NextResponse.json({ error: 'sem id' }, { status: 400 })

  const pdfKey = `lancamentos/${id}/source.pdf`
  const url = await getSignedUrl(
    r2,
    new PutObjectCommand({ Bucket: process.env.R2_BUCKET, Key: pdfKey, ContentType: 'application/pdf' }),
    { expiresIn: 600 },
  )
  return NextResponse.json({ url, pdfKey })
}
