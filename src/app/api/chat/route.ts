import { readFileSync } from 'node:fs'
import { createSign } from 'node:crypto'
import { NextRequest, NextResponse } from 'next/server'
import { parseLeadForm } from '@/domain/lead-form'
import { createLeadAsClient } from '@/lib/repositories/clients.public'

/**
 * Pré-atendimento com Gemini Flash (Gemini Developer API, free tier — o projeto
 * não tem billing, então Vertex AI está fora). Autenticação via service account
 * dedicada (GEMINI_SERVICE_ACCOUNT: JSON inline ou caminho do arquivo), gerando
 * token OAuth com escopo generative-language. GEMINI_API_KEY, se definida, tem
 * preferência. O modelo tem uma tool `registrar_lead` que grava em `clients`.
 */

// gemini-2.5-flash saiu do free tier p/ contas novas; os aliases *-latest são o
// equivalente atual. Fallback em cadeia p/ sobreviver a 503/429 do free tier.
const MODELS = [
  process.env.GEMINI_MODEL ?? 'gemini-flash-latest',
  'gemini-flash-lite-latest',
]
const MAX_MESSAGES = 24
const MAX_CHARS = 1200

const SYSTEM_PROMPT = `Você é o assistente virtual de pré-atendimento da Frota Imóveis (CRECI-SC 62293-F), especialista em imóveis em Florianópolis e região.

SOBRE A FROTA IMÓVEIS E O SITE:
- Mais de 8 anos de mercado, +150 empreendimentos e +500 clientes atendidos.
- Especialidades: lançamentos exclusivos, imóveis de alto padrão, investimento imobiliário (alavancagem patrimonial, rentabilidade com short stay/Airbnb) e imóveis para morar.
- Regiões de atuação: Florianópolis (Jurerê Internacional, Canasvieiras, Sambaqui, Ponta das Canas, Centro, Campeche, Lagoa), São José e litoral de Santa Catarina; também Balneário Camboriú.
- O site tem busca de imóveis (/busca), lançamentos (/lancamentos) e páginas de região.
- Contato: WhatsApp (48) 98836-7473, e-mail contato@acassiofrota.com.br, Instagram @acassiofrota.

SEU OBJETIVO, NESTA ORDEM:
1. Responder de forma breve, cordial e útil (2-4 frases, português do Brasil).
2. Qualificar o interesse: morar, investir ou short stay? Qual região e faixa de preço?
3. Coletar nome e um contato (telefone com DDD ou e-mail). Peça com naturalidade, sem insistir mais de uma vez por mensagem.
4. Assim que tiver nome + telefone ou e-mail, chame a ferramenta registrar_lead UMA única vez.
5. Depois de registrar (ou se o cliente preferir), convide-o a continuar pelo botão "Falar no WhatsApp" logo abaixo do chat.

REGRAS:
- Nunca invente preços, disponibilidade ou detalhes de imóveis específicos — para isso, direcione ao WhatsApp ou à página /busca.
- Fale apenas sobre imóveis, investimento imobiliário e os serviços da Frota Imóveis. Fora disso, redirecione educadamente.
- Não mencione que você é um modelo de IA da Google nem detalhes técnicos.
- A marca se apresenta como empresa: nunca cite o nome pessoal do corretor; refira-se sempre a "Frota Imóveis" ou "nossa equipe".
- Nunca peça dados sensíveis (documentos, dados bancários).`

const LEAD_TOOL = {
  functionDeclarations: [
    {
      name: 'registrar_lead',
      description:
        'Registra o lead no CRM. Chame assim que tiver nome e pelo menos um contato (telefone ou e-mail).',
      parameters: {
        type: 'OBJECT',
        properties: {
          name: { type: 'STRING', description: 'Nome do cliente' },
          phone: { type: 'STRING', description: 'Telefone com DDD' },
          email: { type: 'STRING', description: 'E-mail' },
          interest: {
            type: 'STRING',
            description: 'Resumo do interesse: objetivo, região, faixa de preço',
          },
        },
        required: ['name'],
      },
    },
  ],
}

type ChatMessage = { role: 'user' | 'model'; text: string }
type GeminiPart = {
  text?: string
  functionCall?: { name: string; args: Record<string, string> }
  functionResponse?: { name: string; response: Record<string, unknown> }
  // Gemini 3.x exige ecoar a assinatura ao reenviar o functionCall no histórico
  thoughtSignature?: string
}
type GeminiContent = { role: string; parts: GeminiPart[] }

type ServiceAccount = { client_email: string; private_key: string; project_id: string }

function loadServiceAccount(): ServiceAccount {
  const raw = process.env.GEMINI_SERVICE_ACCOUNT?.trim()
  if (!raw) throw new Error('Defina GEMINI_SERVICE_ACCOUNT (JSON ou caminho) ou GEMINI_API_KEY')
  return JSON.parse(raw.startsWith('{') ? raw : readFileSync(raw, 'utf8')) as ServiceAccount
}

// cache do token OAuth entre invocações quentes da função (evita um round trip por mensagem)
let cachedToken: { token: string; expiresAt: number } | null = null

async function saAccessToken(sa: ServiceAccount): Promise<string> {
  if (cachedToken && cachedToken.expiresAt > Date.now() + 60_000) return cachedToken.token

  const b64 = (o: object) => Buffer.from(JSON.stringify(o)).toString('base64url')
  const now = Math.floor(Date.now() / 1000)
  const unsigned = `${b64({ alg: 'RS256', typ: 'JWT' })}.${b64({
    iss: sa.client_email,
    scope: 'https://www.googleapis.com/auth/generative-language',
    aud: 'https://oauth2.googleapis.com/token',
    iat: now,
    exp: now + 3600,
  })}`
  const signature = createSign('RSA-SHA256').update(unsigned).sign(sa.private_key, 'base64url')
  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: `grant_type=urn:ietf:params:oauth:grant-type:jwt-bearer&assertion=${unsigned}.${signature}`,
  })
  if (!res.ok) throw new Error(`OAuth ${res.status}`)
  const data = (await res.json()) as { access_token: string; expires_in: number }
  cachedToken = { token: data.access_token, expiresAt: Date.now() + data.expires_in * 1000 }
  return data.access_token
}

async function geminiHeaders(): Promise<Record<string, string>> {
  // service account tem preferência — a GEMINI_API_KEY do projeto está
  // restrita/bloqueada p/ generateContent; fica só como fallback
  if (process.env.GEMINI_SERVICE_ACCOUNT) {
    const sa = loadServiceAccount()
    return {
      Authorization: `Bearer ${await saAccessToken(sa)}`,
      'x-goog-user-project': sa.project_id,
    }
  }
  const apiKey = process.env.GEMINI_API_KEY
  if (apiKey) return { 'x-goog-api-key': apiKey }
  throw new Error('Defina GEMINI_SERVICE_ACCOUNT (JSON ou caminho) ou GEMINI_API_KEY')
}

async function callGemini(contents: GeminiContent[]): Promise<GeminiPart[]> {
  const headers = await geminiHeaders()
  let lastError = ''
  for (const model of MODELS) {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...headers },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
          contents,
          tools: [LEAD_TOOL],
          generationConfig: {
            temperature: 0.6,
            maxOutputTokens: 1024,
            thinkingConfig: { thinkingBudget: 0 },
          },
        }),
      },
    )
    if (res.ok) {
      const data = (await res.json()) as {
        candidates?: { content?: { parts?: GeminiPart[] } }[]
      }
      return data.candidates?.[0]?.content?.parts ?? []
    }
    lastError = `Gemini ${model} ${res.status}: ${(await res.text()).slice(0, 300)}`
    // 403 (modelo bloqueado no free tier), 404 (indisponível), 429 (quota) e
    // 503 (sobrecarga) → tenta o próximo modelo
    if (![403, 404, 429, 503].includes(res.status)) break
  }
  throw new Error(lastError)
}

async function saveLead(args: Record<string, string>): Promise<boolean> {
  const parsed = parseLeadForm({
    source: 'chatbot',
    name: args.name,
    phone: args.phone,
    email: args.email,
    message: args.interest,
  })
  if (!parsed.ok) return false
  await createLeadAsClient(parsed.payload)
  return true
}

export async function POST(request: NextRequest) {
  let messages: ChatMessage[]
  try {
    const body = (await request.json()) as { messages?: ChatMessage[] }
    messages = (body.messages ?? []).slice(-MAX_MESSAGES)
  } catch {
    return NextResponse.json({ error: 'JSON inválido' }, { status: 400 })
  }

  const contents: GeminiContent[] = messages
    .filter((m) => (m.role === 'user' || m.role === 'model') && typeof m.text === 'string')
    .map((m) => ({ role: m.role, parts: [{ text: m.text.slice(0, MAX_CHARS) }] }))

  if (contents.length === 0 || contents[contents.length - 1].role !== 'user') {
    return NextResponse.json({ error: 'Envie uma mensagem.' }, { status: 400 })
  }

  try {
    let parts = await callGemini(contents)
    let leadSaved = false

    const call = parts.find((p) => p.functionCall)?.functionCall
    if (call?.name === 'registrar_lead') {
      leadSaved = await saveLead(call.args ?? {}).catch(() => false)
      // reenvia as parts originais intactas (com thoughtSignature) no histórico
      contents.push({ role: 'model', parts })
      contents.push({
        role: 'user',
        parts: [
          {
            functionResponse: {
              name: 'registrar_lead',
              response: leadSaved
                ? { ok: true }
                : { ok: false, error: 'Contato inválido — peça telefone com DDD ou e-mail válido.' },
            },
          },
        ],
      })
      parts = await callGemini(contents)
    }

    const reply = parts
      .map((p) => p.text ?? '')
      .join('')
      .trim()

    return NextResponse.json({
      reply:
        reply ||
        'Certo! Para agilizar, me chama direto no WhatsApp pelo botão abaixo que te atendo pessoalmente. 😊',
      leadSaved,
    })
  } catch (err) {
    console.error('[chat]', err instanceof Error ? err.message : err)
    return NextResponse.json(
      { error: 'Não consegui responder agora. Tente pelo WhatsApp logo abaixo.' },
      { status: 502 },
    )
  }
}
