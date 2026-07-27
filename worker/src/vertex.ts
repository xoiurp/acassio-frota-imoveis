import { GoogleAuth } from 'google-auth-library'

/**
 * Vertex AI (Gemini) via ADC — SEM chave no container. No Cloud Run usa a
 * service account anexada ao serviço; local usa GOOGLE_APPLICATION_CREDENTIALS.
 */
const auth = new GoogleAuth({ scopes: 'https://www.googleapis.com/auth/cloud-platform' })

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

/** Erro transiente (429/5xx/rede) → o chamador devolve 5xx p/ o Cloud Tasks retry. */
export class TransientError extends Error {}

export async function geminiStructured(
  systemPrompt: string,
  parts: GeminiPart[],
  responseSchema: object,
): Promise<GeminiResult> {
  const token = await auth.getAccessToken()
  const projectId = await auth.getProjectId()
  const url = `https://aiplatform.googleapis.com/v1/projects/${projectId}/locations/global/publishers/google/models/${MODEL}:generateContent`
  const t0 = Date.now()
  let res: Response
  try {
    res = await fetch(url, {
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
  } catch (e) {
    throw new TransientError(`Vertex fetch falhou: ${(e as Error).message}`)
  }
  const ms = Date.now() - t0
  if (!res.ok) {
    const body = (await res.text()).slice(0, 300)
    // 429 (quota) e 5xx → transiente; 4xx (exceto 429) → permanente
    if (res.status === 429 || res.status >= 500) throw new TransientError(`Vertex ${res.status}: ${body}`)
    throw new Error(`Vertex ${res.status}: ${body}`)
  }
  const d = (await res.json()) as {
    candidates?: { content?: { parts?: { text?: string }[] }; finishReason?: string }[]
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
    // JSON truncado (MAX_TOKENS) ou vazio: falha com contexto, senão o Zod
    // acusa só "expected object, received null" e a causa some.
    const finish = d.candidates?.[0]?.finishReason ?? '?'
    throw new Error(`Vertex devolveu JSON inválido (finishReason=${finish}, ${raw.length} chars)`)
  }
  return { obj, raw, ms, usage, costUsd }
}
