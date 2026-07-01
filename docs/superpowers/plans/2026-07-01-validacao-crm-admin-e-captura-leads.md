# Validação do CRM/admin + captura real de leads — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Tornar a captura de leads pública real (grava em `clients` via API server-side), validar manualmente os fluxos de publicação de imóveis e lançamentos, e tornar visível o descarte silencioso de imóveis com taxonomia inválida.

**Architecture:** Formulário público → `POST /api/lead` (route handler Node) → `parseLeadForm` (validação/mapeamento puro) → `createLeadAsClient` (Admin SDK grava em `clients`). A escrita é server-side porque o visitante não tem login e as Firestore rules exigem auth. Reusa `buildClientFromInput`/`stripId` já existentes.

**Tech Stack:** Next.js 16 App Router (route handlers), firebase-admin (Admin SDK), Vitest, React 19 client components.

**Spec:** `docs/superpowers/specs/2026-07-01-validacao-crm-admin-e-captura-leads-design.md`

---

## Task 0: Ambiente + Auditoria manual (sem código)

Esta task não produz código. Confirma o estado real dos fluxos e coleta os gaps que definem o escopo final da Task 6. Registre os achados num scratchpad (`docs/superpowers/plans/auditoria-notas.md`, que NÃO será commitado).

**Files:**
- Create (não commitado): `docs/superpowers/plans/auditoria-notas.md`

- [ ] **Step 1: Subir o app**

Run: `npm run dev`
Abrir `http://localhost:3000`. Confirmar que a home carrega imóveis reais (não erro de Firestore). Se der `permission-denied` ou erro de credencial, parar e conferir `.env.local` (`GOOGLE_APPLICATION_CREDENTIALS`/`FIREBASE_SERVICE_ACCOUNT` e `NEXT_PUBLIC_FIREBASE_*`) antes de seguir.

- [ ] **Step 2: Auditar fluxo de Imóveis**

No navegador, com o app rodando:
1. `/admin/login` → entrar (usuário admin do Firebase).
2. `/admin/imoveis/novo` → criar imóvel com `status = draft`, salvar. Anotar: gravou? aparece na listagem `/admin/imoveis`?
3. Editar o imóvel, subir uma imagem (confirma upload R2), mudar `status = published`, salvar.
4. Conferir presença em: `/busca`, home (`/`), `/imovel/<slug>`, e na página da região escolhida (`/regioes/<regiao>`).
5. Voltar ao admin, mudar `status = archived`, salvar. Confirmar que **sumiu** de todas as páginas públicas acima.

Anotar cada passo que falhar em `auditoria-notas.md`.

- [ ] **Step 3: Auditar fluxo de Lançamentos**

Repetir o Step 2 para `/admin/lancamentos` → conferir em `/lancamentos` e `/lancamento/<slug>`.

- [ ] **Step 4: Auditar Leads/Clientes (estado atual)**

1. Na home, enviar o formulário `LeadCapture` → confirmar que mostra "Pronto!" mas **nada** aparece em `/admin/clientes` (comprova o gap).
2. Em `/contato`, enviar o `ContactPanel` → confirma que só abre WhatsApp, sem gravar.
3. Em `/admin/clientes/novo`, criar cliente manual → confirmar que grava e aparece na listagem.

- [ ] **Step 5: Confirmar o bug do descarte silencioso**

Pelo admin, criar um imóvel `published` e depois, no Firestore console (ou editando o doc), setar `regionId` para um valor inexistente (ex.: `regiao-fantasma`). Recarregar `/busca`. Confirmar que o imóvel **desaparece sem erro** (o mapper `toPublicProperty` retorna `null`). Anotar. Reverter o `regionId` depois.

- [ ] **Step 6: Consolidar gaps**

Listar em `auditoria-notas.md` todos os gaps confirmados além do descarte silencioso (que já tem correção na Task 6). Se surgirem gaps novos relevantes, adicionar tasks ao final deste plano antes de prosseguir.

---

## Task 1: Parser/validação de lead (`parseLeadForm`)

Lógica pura, sem I/O — recebe o payload do formulário e devolve `CreateClientInput` pronto, ou um motivo de recusa (spam/inválido). É a única lógica não-trivial, então ganha teste.

**Files:**
- Create: `src/domain/lead-form.ts`
- Test: `src/domain/lead-form.test.ts`

- [ ] **Step 1: Escrever o teste que falha**

Criar `src/domain/lead-form.test.ts`:

```ts
import { describe, it, expect } from 'vitest'
import { parseLeadForm } from './lead-form'

describe('parseLeadForm', () => {
  it('trata honeypot preenchido como spam', () => {
    const r = parseLeadForm({ source: 'home', email: 'a@b.com', company: 'bot' })
    expect(r).toEqual({ ok: false, reason: 'spam' })
  })

  it('exige ao menos e-mail ou telefone', () => {
    const r = parseLeadForm({ source: 'home' })
    expect(r.ok).toBe(false)
    if (!r.ok) expect(r.reason).toBe('invalid')
  })

  it('recusa e-mail com formato inválido', () => {
    const r = parseLeadForm({ source: 'home', email: 'invalido' })
    expect(r.ok).toBe(false)
  })

  it('recusa telefone sem DDD', () => {
    const r = parseLeadForm({ source: 'home', phone: '99999' })
    expect(r.ok).toBe(false)
  })

  it('mapeia lead da home (só e-mail) usando o contato como nome', () => {
    const r = parseLeadForm({ source: 'home', email: 'ana@x.com' })
    expect(r.ok).toBe(true)
    if (r.ok) {
      expect(r.payload.name).toBe('ana@x.com')
      expect(r.payload.type).toBe('other')
      expect(r.payload.email).toBe('ana@x.com')
      expect(r.payload.tags).toEqual(['lead-site', 'novo'])
      expect(r.payload.source).toBe('home')
    }
  })

  it('inclui mensagem e região nas notes (contato)', () => {
    const r = parseLeadForm({
      source: 'contato',
      name: 'João',
      email: 'joao@x.com',
      message: 'Quero um apê',
      region: 'Jurerê Internacional',
    })
    expect(r.ok).toBe(true)
    if (r.ok) {
      expect(r.payload.name).toBe('João')
      expect(r.payload.notes).toBe('Quero um apê — Região de interesse: Jurerê Internacional')
    }
  })
})
```

- [ ] **Step 2: Rodar o teste e ver falhar**

Run: `npx vitest run src/domain/lead-form.test.ts`
Expected: FAIL — `parseLeadForm` não existe / módulo não encontrado.

- [ ] **Step 3: Implementar `parseLeadForm`**

Criar `src/domain/lead-form.ts`:

```ts
import type { CreateClientInput } from '@/types/client'

/** Origem do lead: 'home' | 'contato' | 'imovel:<slug>' (string livre). */
export type LeadInput = {
  source: string
  name?: string
  email?: string
  phone?: string
  message?: string
  region?: string // nome da região; vai para as notes (Client não tem regionId)
  company?: string // honeypot — humanos deixam vazio
}

export type LeadParseResult =
  | { ok: true; payload: CreateClientInput }
  | { ok: false; reason: 'spam' }
  | { ok: false; reason: 'invalid'; error: string }

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function parseLeadForm(input: LeadInput): LeadParseResult {
  if (input.company && input.company.trim() !== '') {
    return { ok: false, reason: 'spam' }
  }

  const email = input.email?.trim() ?? ''
  const phone = input.phone?.trim() ?? ''

  if (email === '' && phone === '') {
    return { ok: false, reason: 'invalid', error: 'Informe e-mail ou telefone.' }
  }
  if (email !== '' && !EMAIL_RE.test(email)) {
    return { ok: false, reason: 'invalid', error: 'E-mail inválido.' }
  }
  if (phone !== '' && phone.replace(/\D/g, '').length < 10) {
    return { ok: false, reason: 'invalid', error: 'Telefone inválido (inclua DDD).' }
  }

  const name = input.name?.trim() || email || phone
  const message = input.message?.trim() ?? ''
  const region = input.region?.trim() ?? ''
  const notes =
    [message, region ? `Região de interesse: ${region}` : ''].filter(Boolean).join(' — ') ||
    undefined

  const payload: CreateClientInput = {
    name,
    type: 'other',
    email: email || undefined,
    phone: phone || undefined,
    tags: ['lead-site', 'novo'],
    source: input.source,
    notes,
  }

  return { ok: true, payload }
}
```

- [ ] **Step 4: Rodar o teste e ver passar**

Run: `npx vitest run src/domain/lead-form.test.ts`
Expected: PASS (6 testes).

- [ ] **Step 5: Commit**

```bash
git add src/domain/lead-form.ts src/domain/lead-form.test.ts
git commit -m "feat(lead): parser/validacao de lead publico -> CreateClientInput"
```

---

## Task 2: Escrita pública do lead (`createLeadAsClient`)

Grava o `CreateClientInput` na coleção `clients` via Admin SDK (server-only). Reusa `buildClientFromInput` + `stripId`, mesmo padrão de `clients.admin.ts`, mas com `adminDb` em vez do client SDK.

**Files:**
- Create: `src/lib/repositories/clients.public.ts`

- [ ] **Step 1: Implementar o helper**

Criar `src/lib/repositories/clients.public.ts`:

```ts
import 'server-only'
import { adminDb } from '@/lib/firebase/admin'
import { stripId } from './firestore-mappers'
import { buildClientFromInput } from './clients.mappers'
import type { CreateClientInput } from '../../types/client'

/** Grava um lead público como documento em `clients` (server-side, Admin SDK). */
export async function createLeadAsClient(input: CreateClientInput): Promise<string> {
  const ref = adminDb.collection('clients').doc() // id automático
  const client = buildClientFromInput(input, { id: ref.id })
  await ref.set(stripId(client))
  return ref.id
}
```

- [ ] **Step 2: Verificar tipos**

Run: `npx tsc --noEmit`
Expected: sem erros novos referentes a este arquivo.

- [ ] **Step 3: Commit**

```bash
git add src/lib/repositories/clients.public.ts
git commit -m "feat(lead): escrita publica de lead em clients via Admin SDK"
```

---

## Task 3: Route handler `POST /api/lead`

Endpoint público (sem auth) que recebe o JSON do formulário, valida via `parseLeadForm` e grava via `createLeadAsClient`. Honeypot → 200 silencioso. Inválido → 400. Erro de gravação → 500.

**Files:**
- Create: `src/app/api/lead/route.ts`

- [ ] **Step 1: Implementar o route handler**

Criar `src/app/api/lead/route.ts`:

```ts
import { NextRequest, NextResponse } from 'next/server'
import { parseLeadForm, type LeadInput } from '@/domain/lead-form'
import { createLeadAsClient } from '@/lib/repositories/clients.public'

export async function POST(request: NextRequest) {
  let body: LeadInput
  try {
    body = (await request.json()) as LeadInput
  } catch {
    return NextResponse.json({ error: 'JSON inválido' }, { status: 400 })
  }

  if (!body || typeof body.source !== 'string' || body.source.trim() === '') {
    return NextResponse.json({ error: 'source obrigatório' }, { status: 400 })
  }

  const parsed = parseLeadForm(body)
  if (!parsed.ok) {
    // honeypot: 200 silencioso para não sinalizar ao bot que foi barrado
    if (parsed.reason === 'spam') return NextResponse.json({ ok: true })
    return NextResponse.json({ error: parsed.error }, { status: 400 })
  }

  try {
    await createLeadAsClient(parsed.payload)
  } catch {
    return NextResponse.json({ error: 'Falha ao registrar o contato.' }, { status: 500 })
  }
  return NextResponse.json({ ok: true })
}
```

- [ ] **Step 2: Testar a rota manualmente (lead válido)**

Com `npm run dev` rodando:

Run:
```bash
curl -s -X POST http://localhost:3000/api/lead \
  -H 'Content-Type: application/json' \
  -d '{"source":"home","email":"teste-lead@exemplo.com"}'
```
Expected: `{"ok":true}`. Depois conferir em `/admin/clientes` que apareceu um cliente com e-mail `teste-lead@exemplo.com`, tag `novo`, origem `home`.

- [ ] **Step 3: Testar honeypot e inválido**

Run:
```bash
curl -s -o /dev/null -w "%{http_code}\n" -X POST http://localhost:3000/api/lead \
  -H 'Content-Type: application/json' -d '{"source":"home"}'
```
Expected: `400`.

```bash
curl -s -X POST http://localhost:3000/api/lead \
  -H 'Content-Type: application/json' \
  -d '{"source":"home","email":"a@b.com","company":"bot"}'
```
Expected: `{"ok":true}` e **nenhum** novo cliente em `/admin/clientes` (spam não grava).

- [ ] **Step 4: Commit**

```bash
git add src/app/api/lead/route.ts
git commit -m "feat(lead): rota POST /api/lead (publica, honeypot, grava em clients)"
```

---

## Task 4: Ligar `LeadCapture` (home) à rota

Trocar o sucesso fingido por chamada real, com estado de envio e erro. Adicionar honeypot oculto.

**Files:**
- Modify: `src/components/home/LeadCapture.tsx`

- [ ] **Step 1: Adicionar estado de submitting e honeypot**

Em `src/components/home/LeadCapture.tsx`, no bloco de `useState` (após `const [sent, setSent] = useState(false)`), acrescentar:

```tsx
  const [submitting, setSubmitting] = useState(false)
  const [company, setCompany] = useState('') // honeypot
```

- [ ] **Step 2: Substituir `handleSubmit` por versão que chama a API**

Trocar a função `handleSubmit` inteira por:

```tsx
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (type === 'email') {
      if (!EMAIL_RE.test(value.trim())) {
        setError('Informe um e-mail válido.')
        return
      }
    } else {
      const digits = value.replace(/\D/g, '')
      if (digits.length < 10) {
        setError('Informe um WhatsApp válido com DDD.')
        return
      }
    }
    setError(null)
    setSubmitting(true)
    try {
      const res = await fetch('/api/lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          source: 'home',
          company,
          [type === 'email' ? 'email' : 'phone']: value.trim(),
        }),
      })
      if (!res.ok) throw new Error('request failed')
      setSent(true)
    } catch {
      setError('Não foi possível enviar agora. Tente novamente.')
    } finally {
      setSubmitting(false)
    }
  }
```

- [ ] **Step 3: Adicionar o input honeypot e desabilitar o botão durante envio**

Dentro do `<form onSubmit={handleSubmit}>`, logo após a tag de abertura, inserir o honeypot (invisível a humanos):

```tsx
            <input
              type="text"
              name="company"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              style={{ position: 'absolute', left: '-9999px', width: 1, height: 1, opacity: 0 }}
            />
```

No `<button type="submit">`, adicionar `disabled={submitting}` e trocar o texto para refletir o envio:

```tsx
              <button
                type="submit"
                disabled={submitting}
                style={{
```

e o conteúdo do botão:

```tsx
                {submitting ? 'Enviando…' : 'Quero receber →'}
```

- [ ] **Step 4: Validar no navegador**

Abrir a home, enviar um e-mail válido no `LeadCapture`. Expected: botão mostra "Enviando…", depois aparece o cartão "Pronto! Você está na lista." e um novo cliente surge em `/admin/clientes` com origem `home`. Testar também e-mail inválido (mostra erro, não envia).

- [ ] **Step 5: Commit**

```bash
git add src/components/home/LeadCapture.tsx
git commit -m "feat(lead): LeadCapture grava lead real via /api/lead (+honeypot)"
```

---

## Task 5: Ligar `ContactPanel` (contato) à rota

Registrar o lead **e** manter a abertura do WhatsApp. Se a gravação falhar, ainda abre o WhatsApp (não bloqueia o usuário). O e-mail é opcional no form; sem e-mail o lead não é gravado (a rota retorna 400) e só o WhatsApp acontece — comportamento aceitável.

**Files:**
- Modify: `src/components/contact/ContactPanel.tsx`

- [ ] **Step 1: Adicionar honeypot ao estado do form**

Em `src/components/contact/ContactPanel.tsx`, trocar a inicialização do estado:

```tsx
  const [form, setForm] = useState({ name: '', email: '', region: '', message: '', company: '' })
```

- [ ] **Step 2: Substituir `handleSubmit` para gravar o lead antes do WhatsApp**

Trocar a função `handleSubmit` inteira por:

```tsx
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const msg = `Olá Acássio! Meu nome é ${form.name}. ${form.message}${
      form.region ? ` (Região de interesse: ${form.region})` : ''
    }`
    try {
      await fetch('/api/lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          source: 'contato',
          name: form.name,
          email: form.email,
          message: form.message,
          region: form.region,
          company: form.company,
        }),
      })
    } catch {
      // ignora falha de rede: o WhatsApp abaixo garante o contato
    }
    window.open(ACASSIO.whatsappUrl(msg), '_blank', 'noopener,noreferrer')
  }
```

- [ ] **Step 3: Adicionar input honeypot ao formulário**

Dentro do `<form onSubmit={handleSubmit} ...>`, logo após a tag de abertura, inserir:

```tsx
          <input
            type="text"
            name="company"
            value={form.company}
            onChange={(e) => setForm({ ...form, company: e.target.value })}
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            style={{ position: 'absolute', left: '-9999px', width: 1, height: 1, opacity: 0 }}
          />
```

- [ ] **Step 4: Validar no navegador**

Em `/contato`, preencher nome + e-mail + região + mensagem, enviar. Expected: abre o WhatsApp com a mensagem pronta E surge um cliente em `/admin/clientes` com origem `contato` e a região nas notas. Testar sem e-mail: abre WhatsApp, não grava (esperado).

- [ ] **Step 5: Commit**

```bash
git add src/components/contact/ContactPanel.tsx
git commit -m "feat(lead): ContactPanel grava lead via /api/lead e mantem WhatsApp"
```

---

## Task 6: Tornar visível o descarte silencioso (Fase 3)

Quando um imóvel publicado tem `regionId`/`categoryId` fora das taxonomias, ele some do site sem qualquer sinal. Adicionar um aviso server-side identificando o imóvel e a taxonomia faltante. Incorporar aqui também quaisquer gaps confirmados na Task 0.

**Files:**
- Modify: `src/lib/repositories/properties.mappers.ts:16`

- [ ] **Step 1: Adicionar o aviso antes do `return null`**

Em `src/lib/repositories/properties.mappers.ts`, dentro de `toPublicProperty`, substituir:

```ts
  if (!region || !category) return null
```

por:

```ts
  if (!region || !category) {
    // ponytail: aviso operacional para o admin não "perder" imóveis sem saber;
    // dispara só em leitura server-side (Admin SDK). Sobe para os logs do App Hosting.
    console.warn(
      `[public] imóvel ${property.id} (${property.slug}) oculto: ` +
        `${!region ? `região "${property.regionId}"` : `categoria "${property.categoryId}"`} ` +
        `não existe nas taxonomias.`,
    )
    return null
  }
```

- [ ] **Step 2: Validar no navegador**

Repetir o cenário da Task 0 Step 5 (imóvel com `regionId` inválido). Expected: no terminal do `npm run dev` aparece o `console.warn` identificando o imóvel oculto. Reverter o `regionId` do imóvel de teste depois.

- [ ] **Step 3: Verificar tipos e lint**

Run: `npx tsc --noEmit && npm run lint`
Expected: sem erros.

- [ ] **Step 4: Commit**

```bash
git add src/lib/repositories/properties.mappers.ts
git commit -m "fix(public): loga imovel oculto por taxonomia invalida em vez de sumir silencioso"
```

---

## Task 7: Validação final ponta a ponta + suite

Fechamento: rodar a suite completa e a checagem estática, e uma passada manual confirmando os três fluxos reais.

- [ ] **Step 1: Suite + tipos + lint**

Run: `npx vitest run && npx tsc --noEmit && npm run lint`
Expected: todos os testes passam, sem erros de tipo nem lint.

- [ ] **Step 2: Build**

Run: `npm run build`
Expected: build sem erros.

- [ ] **Step 3: Passada manual final**

Com `npm run dev`:
1. Home → `LeadCapture` com e-mail → vira cliente `home` em `/admin/clientes`.
2. `/contato` → `ContactPanel` com e-mail → vira cliente `contato` + abre WhatsApp.
3. Admin → publicar um imóvel e um lançamento → aparecem no público; arquivar → somem.
4. Remover os clientes/imóveis de teste criados durante a validação, se desejado (dados mock permanecem).

- [ ] **Step 4: Limpar o scratchpad de auditoria**

Run: `rm -f docs/superpowers/plans/auditoria-notas.md`
(arquivo de trabalho, não versionado)

---

## Notas de escopo

- **Fora deste plano** (planejado): mini-form "tenho interesse" no `DetailContactCard` do imóvel — reusará `/api/lead` + `parseLeadForm` com `source: 'imovel:<slug>'`. A rota e o parser já ficam prontos para isso.
- **Fora deste plano:** limpeza dos dados mock (go-live), rate-limit/captcha, e Firestore rules restritivas por allowlist de admin.
