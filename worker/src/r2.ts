import { S3Client, GetObjectCommand, PutObjectCommand } from '@aws-sdk/client-s3'

/**
 * Cloudflare R2 (S3-compatível). Credenciais são externas ao GCP → vêm do
 * Secret Manager, montadas como env NO RUNTIME (nunca plaintext no YAML).
 * URLs de asset são PÚBLICAS e permanentes (R2_PUBLIC_BASE_URL) — signed URLs
 * expirariam e quebrariam a landing publicada.
 */
const r2 = new S3Client({
  region: 'auto',
  endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId: process.env.R2_ACCESS_KEY_ID ?? '',
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY ?? '',
  },
})
const BUCKET = process.env.R2_BUCKET ?? 'smolka-imoveis'

export async function getObject(key: string): Promise<Buffer> {
  const out = await r2.send(new GetObjectCommand({ Bucket: BUCKET, Key: key }))
  const bytes = await out.Body!.transformToByteArray()
  return Buffer.from(bytes)
}

export async function putObject(key: string, body: Buffer, contentType: string): Promise<void> {
  await r2.send(new PutObjectCommand({ Bucket: BUCKET, Key: key, Body: body, ContentType: contentType }))
}

/** URL pública permanente do asset. */
export function publicUrl(key: string): string {
  const base = (process.env.R2_PUBLIC_BASE_URL ?? '').replace(/\/$/, '')
  return `${base}/${key}`
}
