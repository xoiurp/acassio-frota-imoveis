import { readFileSync } from 'node:fs'
import { createSign } from 'node:crypto'

/**
 * Vertex AI (Gemini) via service account — mesmo padrão validado no /api/chat
 * e na Fase 0. Escopo cloud-platform, endpoint aiplatform locations/global.
 */

type ServiceAccount = { client_email: string; private_key: string; project_id: string }

function loadSA(): ServiceAccount {
  const raw = process.env.GEMINI_SERVICE_ACCOUNT?.trim()
  if (!raw) throw new Error('Defina GEMINI_SERVICE_ACCOUNT (JSON inline ou caminho do arquivo)')
  return JSON.parse(raw.startsWith('{') ? raw : readFileSync(raw, 'utf8')) as ServiceAccount
}

let cached: { token: string; exp: number } | null = null

async function accessToken(sa: ServiceAccount): Promise<string> {
  if (cached && cached.exp > Date.now() + 60_000) return cached.token
  const b64 = (o: object) => Buffer.from(JSON.stringify(o)).toString('base64url')
  const now = Math.floor(Date.now() / 1000)
  const unsigned = `${b64({ alg: 'RS256', typ: 'JWT' })}.${b64({
    iss: sa.client_email,
    scope: 'https://www.googleapis.com/auth/cloud-platform',
    aud: 'https://oauth2.googleapis.com/token',
    iat: now,
    exp: now + 3600,
  })}`
  const sig = createSign('RSA-SHA256').update(unsigned).sign(sa.private_key, 'base64url')
  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: `grant_type=urn:ietf:params:oauth:grant-type:jwt-bearer&assertion=${unsigned}.${sig}`,
  })
  if (!res.ok) throw new Error(`OAuth ${res.status}`)
  const data = (await res.json()) as { access_token: string; expires_in: number }
  cached = { token: data.access_token, exp: Date.now() + data.expires_in * 1000 }
  return data.access_token
}

const MODEL = process.env.GEMINI_MODEL ?? 'gemini-2.5-flash'

export type GeminiPart =
  | { text: string }
  | { inlineData: { mimeType: string; data: string } }

export type GeminiResult = {
  obj: unknown
  raw: string
  ms: number
  usage: { promptTokenCount?: number; candidatesTokenCount?: number }
  costUsd: number
}

/** generateContent com structured output (responseSchema). */
export async function geminiStructured(
  systemPrompt: string,
  parts: GeminiPart[],
  responseSchema: object,
): Promise<GeminiResult> {
  const sa = loadSA()
  const token = await accessToken(sa)
  const url = `https://aiplatform.googleapis.com/v1/projects/${sa.project_id}/locations/global/publishers/google/models/${MODEL}:generateContent`
  const t0 = Date.now()
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: systemPrompt }] },
      contents: [{ role: 'user', parts }],
      generationConfig: {
        temperature: 0.2,
        maxOutputTokens: 4096,
        responseMimeType: 'application/json',
        responseSchema,
        thinkingConfig: { thinkingBudget: 0 },
      },
    }),
  })
  const ms = Date.now() - t0
  if (!res.ok) throw new Error(`Vertex ${res.status}: ${(await res.text()).slice(0, 300)}`)
  const d = (await res.json()) as {
    candidates?: { content?: { parts?: { text?: string }[] } }[]
    usageMetadata?: { promptTokenCount?: number; candidatesTokenCount?: number }
  }
  const raw = d.candidates?.[0]?.content?.parts?.map((p) => p.text ?? '').join('') ?? ''
  const usage = d.usageMetadata ?? {}
  const costUsd =
    (usage.promptTokenCount ?? 0) / 1e6 * 0.3 + (usage.candidatesTokenCount ?? 0) / 1e6 * 2.5
  let obj: unknown = null
  try {
    obj = JSON.parse(raw)
  } catch {
    /* deixa null; o chamador valida com Zod */
  }
  return { obj, raw, ms, usage, costUsd }
}
