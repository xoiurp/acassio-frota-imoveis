# Landing — Plano B: formulário, mapa e quiz (Implementation Plan)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implementar os itens com lógica da landing: formulário Nome/WhatsApp/Objetivo (item 7), mapa conectado aos imóveis reais posicionados por região (item 6) e o quiz "Descubra o imóvel ideal" com recomendação + captura de lead (item 5).

**Architecture:** Duas lógicas puras testáveis (`objetivo` no lead-form; matching do quiz em `property-quiz.ts`; posicionamento do mapa em `map-data.ts`). Componentes client (`LeadCapture` reescrito, `PropertyQuiz` novo, `InteractiveMap` passa a receber pins por prop). A home (server) carrega imóveis/lançamentos publicados e injeta como props.

**Tech Stack:** Next.js 16 (server + client), Vitest, TypeScript, estilos inline com CSS vars.

**Spec:** `docs/superpowers/specs/2026-07-01-landing-page-ajustes-design.md` (itens 5, 6, 7)

**Depende de:** Plano A (concluído) e da captura de leads já existente (`/api/lead`, `parseLeadForm`).

---

## Task 1: Campo "objetivo" no lead-form

Adiciona `objetivo` ao payload do lead, indo para as `notes`. Lógica pura testável.

**Files:**
- Modify: `src/domain/lead-form.ts`
- Test: `src/domain/lead-form.test.ts`

- [ ] **Step 1: Escrever o teste que falha**

Adicionar em `src/domain/lead-form.test.ts`, dentro do `describe('parseLeadForm', ...)`, antes do último `})`:

```ts
  it('inclui objetivo nas notes', () => {
    const r = parseLeadForm({ source: 'home', name: 'Ana', phone: '48999998888', objetivo: 'Investir' })
    expect(r.ok).toBe(true)
    if (r.ok) {
      expect(r.payload.notes).toContain('Objetivo: Investir')
      expect(r.payload.name).toBe('Ana')
    }
  })
```

- [ ] **Step 2: Rodar e ver falhar**

Run: `npx vitest run src/domain/lead-form.test.ts`
Expected: FAIL — `objetivo` não existe em `LeadInput` (erro de tipo no teste) ou notes sem o objetivo.

- [ ] **Step 3: Implementar**

Em `src/domain/lead-form.ts`:
(3a) No tipo `LeadInput`, adicionar após a linha `region?: string ...`:

```ts
  objetivo?: string // 'Morar' | 'Investir' | 'Airbnb' (rótulo); vai para as notes
```

(3b) Dentro de `parseLeadForm`, trocar o bloco que monta `notes` por (incluindo o objetivo):

```ts
  const message = field(input.message, 2000)
  const region = field(input.region, 120)
  const objetivo = field(input.objetivo, 40)
  const notes =
    [
      objetivo ? `Objetivo: ${objetivo}` : '',
      message,
      region ? `Região de interesse: ${region}` : '',
    ]
      .filter(Boolean)
      .join(' — ') || undefined
```

- [ ] **Step 4: Rodar e ver passar**

Run: `npx vitest run src/domain/lead-form.test.ts`
Expected: PASS (todos, incluindo o novo).

- [ ] **Step 5: Commit**

```bash
git add src/domain/lead-form.ts src/domain/lead-form.test.ts
git commit -m "feat(lead): campo objetivo no parseLeadForm"
```

---

## Task 2: LeadCapture com Nome + WhatsApp + Objetivo

Reescreve o formulário da home (hoje um contato único) para 3 campos. Mantém honeypot e o padrão de submit a `/api/lead`.

**Files:**
- Modify: `src/components/home/LeadCapture.tsx`

- [ ] **Step 1: Substituir o corpo do componente**

Substituir o conteúdo INTEIRO de `src/components/home/LeadCapture.tsx` por:

```tsx
'use client'

import { useState } from 'react'

const ERROR = '#d98a6a'
const OBJETIVOS = ['Morar', 'Investir', 'Airbnb'] as const

export function LeadCapture() {
  const [name, setName] = useState('')
  const [whats, setWhats] = useState('')
  const [objetivo, setObjetivo] = useState<string>('Morar')
  const [company, setCompany] = useState('') // honeypot
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [sent, setSent] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (name.trim() === '') {
      setError('Informe seu nome.')
      return
    }
    if (whats.replace(/\D/g, '').length < 10) {
      setError('Informe um WhatsApp válido com DDD.')
      return
    }
    setError(null)
    setSubmitting(true)
    try {
      const res = await fetch('/api/lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ source: 'home', name, phone: whats, objetivo, company }),
      })
      if (!res.ok) throw new Error('request failed')
      setSent(true)
    } catch {
      setError('Não foi possível enviar agora. Tente novamente.')
    } finally {
      setSubmitting(false)
    }
  }

  const inputStyle: React.CSSProperties = {
    background: 'rgba(255,255,255,0.12)',
    border: `1px solid ${error ? ERROR : 'rgba(255,255,255,0.3)'}`,
    borderRadius: 10,
    padding: '14px 18px',
    color: '#FFFFFF',
    fontSize: 15,
    fontFamily: 'var(--font-hanken)',
    outline: 'none',
    width: '100%',
  }

  return (
    <section style={{ background: 'var(--home-primary)', padding: '80px clamp(20px, 5vw, 48px)' }}>
      <div style={{ maxWidth: 620, margin: '0 auto', textAlign: 'center' }}>
        <p style={{ fontSize: 12, letterSpacing: '0.22em', textTransform: 'uppercase', color: '#E6CC9A', marginBottom: 16 }}>
          Lista prioritária
        </p>
        <h2 style={{ fontFamily: 'var(--font-cormorant)', fontSize: 'clamp(28px, 4vw, 42px)', fontWeight: 500, lineHeight: 1.1, color: '#FFFFFF', margin: '0 0 18px' }}>
          Receba oportunidades antes de irem ao mercado.
        </h2>
        <p style={{ fontSize: 16, lineHeight: 1.7, color: 'rgba(255,255,255,0.8)', margin: '0 auto 32px', maxWidth: 540 }}>
          Lançamentos selecionados, pré-vendas e imóveis de alto padrão direto com o Acássio. Deixe só seu contato.
        </p>

        {sent ? (
          <div style={{ background: 'var(--primary-900)', border: '1px solid rgba(255,255,255,0.25)', borderRadius: 14, padding: '28px 24px', color: '#FFFFFF' }}>
            <p style={{ fontFamily: 'var(--font-cormorant)', fontSize: 24, margin: 0 }}>Pronto! Você está na lista.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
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
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, maxWidth: 460, margin: '0 auto' }}>
              <input
                type="text"
                value={name}
                onChange={(e) => { setName(e.target.value); if (error) setError(null) }}
                placeholder="Seu nome"
                aria-label="Seu nome"
                style={inputStyle}
              />
              <input
                type="tel"
                value={whats}
                onChange={(e) => { setWhats(e.target.value); if (error) setError(null) }}
                placeholder="(48) 99999-9999"
                aria-label="Seu WhatsApp"
                style={inputStyle}
              />
              <select
                value={objetivo}
                onChange={(e) => setObjetivo(e.target.value)}
                aria-label="Objetivo"
                style={{ ...inputStyle, cursor: 'pointer' }}
              >
                {OBJETIVOS.map((o) => (
                  <option key={o} value={o} style={{ color: '#182A33' }}>{o}</option>
                ))}
              </select>
              <button
                type="submit"
                disabled={submitting}
                style={{ background: '#FFFFFF', color: 'var(--home-primary)', border: 'none', borderRadius: 10, padding: '14px 24px', fontSize: 14, fontWeight: 600, cursor: 'pointer', whiteSpace: 'nowrap' }}
              >
                {submitting ? 'Enviando…' : 'Quero receber →'}
              </button>
            </div>

            {error && <p style={{ color: ERROR, fontSize: 13, margin: '12px 0 0' }}>{error}</p>}
            <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.6)', margin: '18px 0 0' }}>
              Sem spam. Você pode sair da lista quando quiser.
            </p>
          </form>
        )}
      </div>
    </section>
  )
}
```

- [ ] **Step 2: Verificar tipos**

Run: `npx tsc --noEmit`
Expected: sem erros.

- [ ] **Step 3: Commit**

```bash
git add src/components/home/LeadCapture.tsx
git commit -m "feat(lead): LeadCapture com Nome, WhatsApp e Objetivo"
```

---

## Task 3: Lógica de matching do quiz

Função pura que filtra os imóveis publicados pelo perfil, com relaxamento progressivo e ranqueamento por objetivo/destaque.

**Files:**
- Create: `src/domain/property-quiz.ts`
- Test: `src/domain/property-quiz.test.ts`

- [ ] **Step 1: Escrever o teste que falha**

Criar `src/domain/property-quiz.test.ts`:

```ts
import { describe, it, expect } from 'vitest'
import { filterQuizMatches, type QuizAnswers } from './property-quiz'
import type { PublicProperty } from '@/types/property'

function prop(over: Partial<PublicProperty>): PublicProperty {
  return {
    id: 'x', slug: 'x', code: '', title: 'X', description: '', status: 'published',
    purpose: 'sale', categoryId: 'apartamento', categoryName: 'Apartamento',
    regionId: 'jurere', regionName: 'Jurerê', city: 'Floripa', neighborhood: '',
    publicLocation: '', price: 800_000, priceVisible: true, bedrooms: 3, bathrooms: 2,
    areaPrivate: 100, amenities: [], images: [], imageAssets: [], featured: false,
    showcaseIds: [], whatsappMessage: '', ...over,
  }
}

const base: QuizAnswers = {
  orcamento: '500k-1mi', objetivo: 'morar', regiao: 'jurere', tipo: 'apartamento', quartos: 2,
}

describe('filterQuizMatches', () => {
  it('filtra por orçamento (limite superior)', () => {
    const items = [prop({ id: 'a', price: 700_000 }), prop({ id: 'b', price: 2_000_000 })]
    const r = filterQuizMatches(items, base)
    expect(r.map((p) => p.id)).toEqual(['a'])
  })

  it('respeita região e tipo', () => {
    const items = [
      prop({ id: 'a', regionId: 'jurere', categoryId: 'apartamento' }),
      prop({ id: 'b', regionId: 'florianopolis', categoryId: 'apartamento' }),
    ]
    expect(filterQuizMatches(items, base).map((p) => p.id)).toEqual(['a'])
  })

  it('relaxa filtros quando nada bate exato (mantém orçamento)', () => {
    const items = [prop({ id: 'a', price: 600_000, categoryId: 'casa', bedrooms: 1 })]
    const r = filterQuizMatches(items, base) // pede apartamento 2+, mas só há casa 1 dorm dentro do orçamento
    expect(r.map((p) => p.id)).toEqual(['a'])
  })

  it('prioriza seasonal quando objetivo é airbnb', () => {
    const items = [
      prop({ id: 'a', purpose: 'sale' }),
      prop({ id: 'b', purpose: 'seasonal' }),
    ]
    const r = filterQuizMatches(items, { ...base, objetivo: 'airbnb' })
    expect(r[0].id).toBe('b')
  })

  it('indiferente/tanto-faz não filtram', () => {
    const items = [prop({ id: 'a', regionId: 'sambaqui', categoryId: 'casa' })]
    const r = filterQuizMatches(items, { ...base, regiao: 'indiferente', tipo: 'tanto-faz' })
    expect(r.map((p) => p.id)).toEqual(['a'])
  })
})
```

- [ ] **Step 2: Rodar e ver falhar**

Run: `npx vitest run src/domain/property-quiz.test.ts`
Expected: FAIL (módulo não existe).

- [ ] **Step 3: Implementar**

Criar `src/domain/property-quiz.ts`:

```ts
import type { PublicProperty } from '@/types/property'

export type QuizAnswers = {
  orcamento: 'ate-500k' | '500k-1mi' | '1mi-3mi' | 'acima-3mi'
  objetivo: 'morar' | 'investir' | 'airbnb'
  regiao: string // slug ou 'indiferente'
  tipo: string // slug ou 'tanto-faz'
  quartos: 1 | 2 | 3 | 4
}

const ORCAMENTO_MAX: Record<QuizAnswers['orcamento'], number> = {
  'ate-500k': 500_000,
  '500k-1mi': 1_000_000,
  '1mi-3mi': 3_000_000,
  'acima-3mi': Number.POSITIVE_INFINITY,
}

/**
 * Recomenda imóveis pelo perfil. Aplica todos os filtros; se nada bate, relaxa
 * progressivamente (tipo → quartos → região), mantendo sempre o orçamento.
 * Ordena por afinidade com o objetivo + destaque. Retorna até 6.
 */
export function filterQuizMatches(
  properties: PublicProperty[],
  answers: QuizAnswers,
): PublicProperty[] {
  const budget = ORCAMENTO_MAX[answers.orcamento]

  const byBudget = (p: PublicProperty) => !p.priceVisible || p.price <= budget
  const byRegion = (p: PublicProperty) =>
    answers.regiao === 'indiferente' || p.regionId === answers.regiao
  const byType = (p: PublicProperty) =>
    answers.tipo === 'tanto-faz' || p.categoryId === answers.tipo
  const byRooms = (p: PublicProperty) => (p.bedrooms ?? 0) >= answers.quartos

  const rank = (p: PublicProperty): number => {
    let score = p.featured ? 2 : 0
    if (answers.objetivo === 'airbnb' && p.purpose === 'seasonal') score += 3
    if (answers.objetivo === 'morar' && p.purpose === 'sale') score += 1
    if (answers.objetivo === 'investir' && p.featured) score += 1
    return score
  }

  const filterSets = [
    [byBudget, byRegion, byType, byRooms],
    [byBudget, byRegion, byRooms],
    [byBudget, byRegion],
    [byBudget],
  ]

  for (const filters of filterSets) {
    const matched = properties.filter((p) => filters.every((f) => f(p)))
    if (matched.length > 0) {
      return [...matched].sort((a, b) => rank(b) - rank(a)).slice(0, 6)
    }
  }
  return []
}
```

- [ ] **Step 4: Rodar e ver passar**

Run: `npx vitest run src/domain/property-quiz.test.ts`
Expected: PASS (5 testes).

- [ ] **Step 5: Commit**

```bash
git add src/domain/property-quiz.ts src/domain/property-quiz.test.ts
git commit -m "feat(quiz): logica de matching de imoveis por perfil"
```

---

## Task 4: Componente do quiz + montagem na home

Componente client multi-step; recebe os imóveis publicados por prop; no fim mostra os matches e captura o lead.

**Files:**
- Create: `src/components/home/PropertyQuiz.tsx`
- Modify: `src/app/page.tsx`

- [ ] **Step 1: Criar `src/components/home/PropertyQuiz.tsx`**

```tsx
'use client'

import { useState } from 'react'
import Link from 'next/link'
import { filterQuizMatches, type QuizAnswers } from '@/domain/property-quiz'
import { formatPrice } from '@/lib/formatters'
import type { PublicProperty } from '@/types/property'

type Step = { key: keyof QuizAnswers; label: string; options: { value: string; label: string }[] }

const STEPS: Step[] = [
  { key: 'orcamento', label: 'Quanto pretende investir?', options: [
    { value: 'ate-500k', label: 'Até R$ 500 mil' },
    { value: '500k-1mi', label: 'R$ 500 mil – 1 milhão' },
    { value: '1mi-3mi', label: 'R$ 1 – 3 milhões' },
    { value: 'acima-3mi', label: 'Acima de R$ 3 milhões' },
  ] },
  { key: 'objetivo', label: 'Qual o seu objetivo?', options: [
    { value: 'morar', label: 'Morar' },
    { value: 'investir', label: 'Investir' },
    { value: 'airbnb', label: 'Airbnb / short stay' },
  ] },
  { key: 'regiao', label: 'Região de interesse?', options: [
    { value: 'jurere', label: 'Jurerê Internacional' },
    { value: 'balneario-camboriu', label: 'Balneário Camboriú' },
    { value: 'florianopolis', label: 'Florianópolis' },
    { value: 'indiferente', label: 'Indiferente' },
  ] },
  { key: 'tipo', label: 'Que tipo de imóvel?', options: [
    { value: 'apartamento', label: 'Apartamento' },
    { value: 'casa', label: 'Casa' },
    { value: 'cobertura', label: 'Cobertura' },
    { value: 'terreno', label: 'Terreno' },
    { value: 'tanto-faz', label: 'Tanto faz' },
  ] },
  { key: 'quartos', label: 'Quantos dormitórios?', options: [
    { value: '1', label: '1 ou mais' },
    { value: '2', label: '2 ou mais' },
    { value: '3', label: '3 ou mais' },
    { value: '4', label: '4 ou mais' },
  ] },
]

const card: React.CSSProperties = {
  background: '#fff', border: '1px solid #E4E9E9', borderRadius: 14, padding: '14px 18px',
  font: "600 15px 'Hanken Grotesk',sans-serif", color: '#182A33', cursor: 'pointer', textAlign: 'left',
}

export function PropertyQuiz({ properties }: { properties: PublicProperty[] }) {
  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState<Partial<QuizAnswers>>({})
  const [done, setDone] = useState(false)
  const [name, setName] = useState('')
  const [whats, setWhats] = useState('')
  const [leadSent, setLeadSent] = useState(false)

  function choose(value: string) {
    const key = STEPS[step].key
    const parsed = key === 'quartos' ? (Number(value) as QuizAnswers['quartos']) : value
    const next = { ...answers, [key]: parsed }
    setAnswers(next)
    if (step + 1 < STEPS.length) setStep(step + 1)
    else setDone(true)
  }

  const matches = done ? filterQuizMatches(properties, answers as QuizAnswers) : []

  async function sendLead(e: React.FormEvent) {
    e.preventDefault()
    if (whats.replace(/\D/g, '').length < 10) return
    const a = answers as QuizAnswers
    await fetch('/api/lead', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        source: 'quiz',
        name,
        phone: whats,
        objetivo: a.objetivo,
        message: `Perfil do quiz — orçamento: ${a.orcamento}, região: ${a.regiao}, tipo: ${a.tipo}, dorms: ${a.quartos}+`,
      }),
    }).catch(() => {})
    setLeadSent(true)
  }

  return (
    <section style={{ background: 'var(--bg)', padding: '72px clamp(20px,5vw,48px)' }}>
      <div style={{ maxWidth: 720, margin: '0 auto' }}>
        <div style={{ font: "600 11px 'Hanken Grotesk',sans-serif", letterSpacing: '0.3em', textTransform: 'uppercase', color: 'var(--gold)', marginBottom: 12 }}>
          / Ferramenta
        </div>
        <h2 style={{ fontFamily: 'var(--font-cormorant)', fontWeight: 600, fontSize: 'clamp(28px,4vw,42px)', lineHeight: 1.1, color: '#182A33', margin: '0 0 8px' }}>
          Descubra o imóvel ideal
        </h2>

        {!done ? (
          <>
            <p style={{ font: "500 13px 'Hanken Grotesk',sans-serif", color: '#8893a0', margin: '0 0 24px' }}>
              Pergunta {step + 1} de {STEPS.length}
            </p>
            <h3 style={{ fontFamily: 'var(--font-cormorant)', fontWeight: 600, fontSize: 24, color: '#182A33', margin: '0 0 18px' }}>
              {STEPS[step].label}
            </h3>
            <div style={{ display: 'grid', gap: 10 }}>
              {STEPS[step].options.map((o) => (
                <button key={o.value} type="button" onClick={() => choose(o.value)} style={card}>
                  {o.label}
                </button>
              ))}
            </div>
          </>
        ) : (
          <>
            <p style={{ font: "500 15px/1.6 'Hanken Grotesk',sans-serif", color: '#182A33', margin: '4px 0 24px' }}>
              Com base no seu perfil, estes são os melhores empreendimentos.
            </p>
            {matches.length === 0 ? (
              <p style={{ color: '#8893a0' }}>Ainda não temos um imóvel publicado que bata 100% com o perfil — deixe seu contato que o Acássio busca a oportunidade certa.</p>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(200px,1fr))', gap: 14, marginBottom: 28 }}>
                {matches.map((p) => (
                  <Link key={p.id} href={`/imovel/${p.slug}`} style={{ textDecoration: 'none', color: 'inherit', border: '1px solid #E4E9E9', borderRadius: 12, overflow: 'hidden', background: '#fff' }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {p.images[0] ? <img src={p.images[0]} alt={p.title} style={{ width: '100%', height: 120, objectFit: 'cover' }} /> : <div style={{ height: 120, background: '#EAF0EF' }} />}
                    <div style={{ padding: '10px 12px' }}>
                      <div style={{ font: "600 13px 'Hanken Grotesk',sans-serif", color: '#182A33' }}>{p.title}</div>
                      <div style={{ font: "500 12px 'Hanken Grotesk',sans-serif", color: '#1F4E5F', marginTop: 4 }}>{formatPrice(p.price, p.priceVisible)}</div>
                    </div>
                  </Link>
                ))}
              </div>
            )}

            {leadSent ? (
              <p style={{ font: "600 15px 'Hanken Grotesk',sans-serif", color: '#1fb558' }}>Recebido! O Acássio vai te enviar as melhores opções.</p>
            ) : (
              <form onSubmit={sendLead} style={{ display: 'grid', gap: 10, maxWidth: 420 }}>
                <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Seu nome" aria-label="Seu nome" style={{ border: '1px solid #DDE2E2', borderRadius: 9, padding: '13px 15px', font: "500 14px 'Hanken Grotesk',sans-serif" }} />
                <input type="tel" value={whats} onChange={(e) => setWhats(e.target.value)} placeholder="Seu WhatsApp com DDD" aria-label="Seu WhatsApp" style={{ border: '1px solid #DDE2E2', borderRadius: 9, padding: '13px 15px', font: "500 14px 'Hanken Grotesk',sans-serif" }} />
                <button type="submit" style={{ background: '#1F4E5F', color: '#fff', border: 'none', borderRadius: 9, padding: '13px 0', font: "700 14px 'Hanken Grotesk',sans-serif", cursor: 'pointer' }}>
                  Receber essas opções
                </button>
              </form>
            )}
          </>
        )}
      </div>
    </section>
  )
}
```

- [ ] **Step 2: Montar na home**

Em `src/app/page.tsx`:
1. Adicionar o import: `import { PropertyQuiz } from '@/components/home/PropertyQuiz'`.
2. Dentro de `HomePage`, o `listPublicProperties()` já é chamado em `getOpportunities`; para evitar duas chamadas, no corpo do componente antes do `return`, garantir uma variável com todos os publicados:

```ts
  const allPublic = await listPublicProperties()
```

E ajustar `getOpportunities` para reutilizar (ou, mais simples, apenas adicionar a linha acima e passar `allPublic` ao quiz — `getOpportunities` pode continuar como está; é uma leitura a mais, aceitável). Passar ao quiz no JSX, logo após `<WhyInvestSection />` (ou onde preferir na ordem), inserir:

```tsx
      <PropertyQuiz properties={allPublic} />
```

- [ ] **Step 3: Verificar tipos + testes**

Run: `npx vitest run && npx tsc --noEmit`
Expected: verde.

- [ ] **Step 4: Commit**

```bash
git add src/components/home/PropertyQuiz.tsx src/app/page.tsx
git commit -m "feat(quiz): componente Descubra o imovel ideal + montagem na home"
```

---

## Task 5: Dados do mapa (posicionamento por região)

Helper puro que transforma imóveis/lançamentos publicados em pins posicionados no mapa por região.

**Files:**
- Create: `src/components/home/map-data.ts`
- Test: `src/components/home/map-data.test.ts`

- [ ] **Step 1: Escrever o teste que falha**

Criar `src/components/home/map-data.test.ts`:

```ts
import { describe, it, expect } from 'vitest'
import { buildMapPins, REGION_POINTS } from './map-data'
import type { PublicProperty } from '@/types/property'

function prop(over: Partial<PublicProperty>): PublicProperty {
  return {
    id: 'x', slug: 'casa-x', code: '', title: 'Casa X', description: '', status: 'published',
    purpose: 'sale', categoryId: 'casa', categoryName: 'Casa', regionId: 'jurere',
    regionName: 'Jurerê', city: 'Floripa', neighborhood: 'Centro', publicLocation: 'Rua A',
    price: 900_000, priceVisible: true, bedrooms: 3, bathrooms: 2, areaPrivate: 120,
    amenities: [], images: ['/img.jpg'], imageAssets: [], featured: false, showcaseIds: [],
    whatsappMessage: '', ...over,
  }
}

describe('buildMapPins', () => {
  it('posiciona imóvel no ponto da sua região', () => {
    const pins = buildMapPins([prop({ regionId: 'jurere' })], [])
    expect(pins).toHaveLength(1)
    expect(pins[0].x).toBe(REGION_POINTS.jurere.x)
    expect(pins[0].href).toBe('/imovel/casa-x')
    expect(pins[0].image).toBe('/img.jpg')
  })

  it('omite imóvel de região sem ponto no mapa', () => {
    const pins = buildMapPins([prop({ regionId: 'regiao-fantasma' })], [])
    expect(pins).toHaveLength(0)
  })

  it('espalha vários imóveis da mesma região (posições distintas)', () => {
    const pins = buildMapPins([prop({ id: 'a', slug: 'a' }), prop({ id: 'b', slug: 'b' })], [])
    expect(pins).toHaveLength(2)
    expect(pins[0].x !== pins[1].x || pins[0].y !== pins[1].y).toBe(true)
  })
})
```

- [ ] **Step 2: Rodar e ver falhar**

Run: `npx vitest run src/components/home/map-data.test.ts`
Expected: FAIL (módulo não existe).

- [ ] **Step 3: Implementar**

Criar `src/components/home/map-data.ts`:

```ts
import { formatPrice } from '@/lib/formatters'
import type { PublicProperty } from '@/types/property'
import type { Development } from '@/types/development'

export type MapPin = {
  title: string
  loc: string
  x: number
  y: number
  badge: string
  image: string | null
  price: string
  priceShort: string
  specs: string
  href: string
  whatsappTitle: string
}

/** Pontos x/y (coords de design do mapa) por slug de região da ilha de Floripa. */
export const REGION_POINTS: Record<string, { x: number; y: number }> = {
  jurere: { x: 845, y: 295 },
  canasvieiras: { x: 1015, y: 225 },
  sambaqui: { x: 770, y: 460 },
  florianopolis: { x: 905, y: 565 },
}

// espalhamento determinístico para não sobrepor pins da mesma região
function spread(base: { x: number; y: number }, i: number): { x: number; y: number } {
  const col = i % 3
  const row = Math.floor(i / 3)
  return { x: base.x + (col - 1) * 46, y: base.y + row * 44 }
}

export function buildMapPins(
  properties: PublicProperty[],
  developments: Development[],
): MapPin[] {
  const pins: MapPin[] = []
  const perRegion = new Map<string, number>()

  const place = (regionId: string): { x: number; y: number } | null => {
    const base = REGION_POINTS[regionId]
    if (!base) return null
    const i = perRegion.get(regionId) ?? 0
    perRegion.set(regionId, i + 1)
    return spread(base, i)
  }

  for (const p of properties) {
    const pos = place(p.regionId)
    if (!pos) continue
    const price = p.priceVisible ? formatPrice(p.price) : 'Sob consulta'
    pins.push({
      title: p.title,
      loc: p.regionName || p.city,
      x: pos.x,
      y: pos.y,
      badge: p.featured ? 'ALTO PADRÃO' : p.categoryName.toUpperCase(),
      image: p.images[0] ?? null,
      price,
      priceShort: price,
      specs: [p.bedrooms ? `${p.bedrooms} dorm` : '', p.areaPrivate ? `${p.areaPrivate} m²` : '']
        .filter(Boolean)
        .join(' · '),
      href: `/imovel/${p.slug}`,
      whatsappTitle: p.title,
    })
  }

  for (const d of developments) {
    const pos = place(d.regionId)
    if (!pos) continue
    const price = d.priceFrom != null ? `a partir de ${formatPrice(d.priceFrom)}` : 'Sob consulta'
    const cover = d.images.find((img) => img.isCover) ?? d.images[0]
    pins.push({
      title: d.title,
      loc: [d.neighborhood, d.city].filter(Boolean).join(', '),
      x: pos.x,
      y: pos.y,
      badge: 'LANÇAMENTO',
      image: cover?.url ?? null,
      price,
      priceShort: price,
      specs: '',
      href: `/lancamento/${d.slug}`,
      whatsappTitle: d.title,
    })
  }

  return pins
}
```

- [ ] **Step 4: Rodar e ver passar**

Run: `npx vitest run src/components/home/map-data.test.ts`
Expected: PASS (3 testes).

- [ ] **Step 5: Commit**

```bash
git add src/components/home/map-data.ts src/components/home/map-data.test.ts
git commit -m "feat(map): pins reais posicionados por regiao (buildMapPins)"
```

---

## Task 6: InteractiveMap recebe pins por prop + foto/preço/href reais

Refatora o mapa para consumir `MapPin[]` em vez do array hardcoded, com foto real no card e link de detalhes real.

**Files:**
- Modify: `src/components/home/InteractiveMap.tsx`
- Modify: `src/app/page.tsx`

- [ ] **Step 1: Adaptar `InteractiveMap` para receber `pins`**

Em `src/components/home/InteractiveMap.tsx`:
1. Adicionar o import: `import type { MapPin } from './map-data'`.
2. Remover o tipo `Emp` e o array `const EMP: Emp[] = [...]` (linhas 14-36).
3. Trocar a assinatura para receber pins e usá-los no lugar de `EMP`:

```tsx
export function InteractiveMap({ pins }: { pins: MapPin[] }) {
```

4. Substituir todas as referências a `EMP` por `pins` (em `selectPin` → `const p = pins[i]`; em `sel = ... pins[selected]`; no `.map` dos pins → `pins.map((p, i) => ...)`).
5. No mini-tooltip do pin, `p.priceShort` já existe em `MapPin` — manter.
6. No SUMMARY CARD, trocar a área da imagem (hoje `background: sel.tint`) por foto real quando houver:

```tsx
            <div style={{ position: 'relative', aspectRatio: '16/10', background: '#EAF0EF', overflow: 'hidden' }}>
              {sel.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={sel.image} alt={sel.title} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : null}
              <span style={{ position: 'absolute', top: 12, left: 12, background: '#182A33', color: '#fff', font: '700 9.5px sans-serif', letterSpacing: '0.1em', padding: '6px 12px', borderRadius: 30 }}>
                {sel.badge}
              </span>
              <button type="button" onClick={() => setSelected(null)} aria-label="Fechar" style={{ position: 'absolute', top: 12, right: 12, width: 30, height: 30, borderRadius: '50%', background: 'rgba(24,42,51,.55)', backdropFilter: 'blur(4px)', color: '#fff', border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 15, cursor: 'pointer' }}>
                ✕
              </button>
            </div>
```

7. No card, o preço agora é uma string única (`sel.price`) — trocar o bloco `prefix/price` por:

```tsx
              <div style={{ marginTop: 14 }}>
                <span style={{ font: '700 20px sans-serif', color: '#1F4E5F' }}>{sel.price}</span>
              </div>
```

8. O botão "Detalhes" passa a usar `sel.href`:

```tsx
                <Link
                  href={sel.href}
                  style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid #DDE2E2', color: '#182A33', font: '600 13px sans-serif', padding: '13px 16px', borderRadius: 8, textDecoration: 'none' }}
                >
                  Detalhes
                </Link>
```

9. O botão WhatsApp usa `sel.whatsappTitle`/`sel.loc` na mensagem (já é `sel.title`/`sel.loc`; trocar `sel.title` por `sel.whatsappTitle`).
10. Se `pins` estiver vazio, o mapa ainda renderiza (só sem pins) — nenhum tratamento extra necessário. As `LABELS` de bairro permanecem (contexto visual).

- [ ] **Step 2: Passar os pins na home**

Em `src/app/page.tsx`:
1. Imports: `import { listPublicDevelopments } from '@/lib/repositories/developments.public'` e `import { buildMapPins } from '@/components/home/map-data'`.
2. No corpo de `HomePage`, montar os pins (reusando `allPublic` da Task 4):

```ts
  const developments = await listPublicDevelopments()
  const mapPins = buildMapPins(allPublic, developments)
```

3. No JSX, trocar `<InteractiveMap />` por `<InteractiveMap pins={mapPins} />`.

- [ ] **Step 3: Verificar tipos + build**

Run: `npx tsc --noEmit && npm run build`
Expected: sem erros. Se `tsc` acusar referência remanescente a `EMP` ou `sel.tint`/`sel.prefix`/`sel.priceShort` que não existe mais, ajustar conforme os campos de `MapPin`.

- [ ] **Step 4: Commit**

```bash
git add src/components/home/InteractiveMap.tsx src/app/page.tsx
git commit -m "feat(map): InteractiveMap com imoveis reais (foto, preco, link)"
```

---

## Task 7: Validação do Plano B

- [ ] **Step 1: Suite + tipos + build**

Run: `npx vitest run && npx tsc --noEmit && npm run build`
Expected: todos os testes passam; sem erros.

- [ ] **Step 2: Conferência manual (navegador)**

Com `npm run dev` e ao menos 1 imóvel publicado em uma região mapeada (jurere/canasvieiras/sambaqui/florianopolis):
- **Formulário** (home, seção "Receba oportunidades"): Nome + WhatsApp + Objetivo → enviar → confirmar cliente novo em `/admin/clientes` com origem `home` e "Objetivo: …" nas notas.
- **Quiz** ("Descubra o imóvel ideal"): responder as 5 perguntas → ver imóveis reais recomendados; enviar Nome+WhatsApp → confirmar lead com origem `quiz` e o perfil nas notas.
- **Mapa**: clicar num pin → card com foto real + preço + botão "Detalhes" indo para o imóvel real. (Imóveis de Balneário Camboriú não aparecem no mapa — fora da ilha; comportamento esperado.)

---

## Notas de escopo
- Regiões fora da ilha de Floripa (ex.: `balneario-camboriu`) não têm ponto no mapa e são omitidas dos pins — documentado, não é bug.
- O "objetivo" do lead vai nas notas (não é campo estruturado no `Client`).
- Quiz filtra client-side sobre os imóveis publicados passados pela home (sem endpoint dedicado).
