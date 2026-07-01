# Landing — Plano A: conteúdo e UI (Implementation Plan)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Aplicar os ajustes de conteúdo/UI da landing (itens 1, 2, 3, 4, 8, 9): branding para "Frota Imóveis", subtítulo do hero, WhatsApp flutuante global, seção "Por que investir comigo?", depoimentos placeholder e CTA final mais forte.

**Architecture:** Edições de texto em componentes existentes (estilos inline + CSS vars) e três componentes novos (`FloatingWhatsApp`, `WhyInvestSection`, `TestimonialsSection`) montados no layout raiz / na home. Sem lógica nova testável — validação por build + navegador.

**Tech Stack:** Next.js 16 (server + client components), estilos inline com CSS vars (`--bg`, `--gold`, `--home-primary`, `--font-cormorant`), lucide-react.

**Spec:** `docs/superpowers/specs/2026-07-01-landing-page-ajustes-design.md` (itens 1, 2, 3, 4, 8, 9)

**Escopo do Plano B (à parte):** formulário Nome/WhatsApp/Objetivo (item 7), mapa com dados reais (item 6), quiz (item 5).

---

## Task 1: Branding — marca "Acássio Frota" → "Frota Imóveis"

Trocar a marca institucional. NÃO tocar em `ACASSIO.name` (é o nome pessoal do corretor, usado em foto/legenda) nem no `<h1>` "ACÁSSIO" do hero.

**Files:**
- Modify: `src/app/layout.tsx`
- Modify: `src/components/home/AcassioHero.tsx:88`
- Modify: `src/components/home/AcassioFooter.tsx:131`
- Modify: `src/app/busca/page.tsx:18,56`
- Modify: `src/app/lancamentos/page.tsx:16,45`

- [ ] **Step 1: Metadata do layout raiz**

Em `src/app/layout.tsx`, no objeto `metadata`:
- linha 9: `default: 'Acássio Frota Imóveis — Lançamentos e alto padrão em Florianópolis',` → `default: 'Frota Imóveis — Lançamentos e alto padrão em Florianópolis',`
- linha 10: `template: '%s | Acássio Frota Imóveis',` → `template: '%s | Frota Imóveis',`
- linha 27: `siteName: 'Acássio Frota Imóveis',` → `siteName: 'Frota Imóveis',`

- [ ] **Step 2: Logo da navbar do hero**

Em `src/components/home/AcassioHero.tsx:88`, trocar o texto do logo `ACÁSSIO FROTA` por `FROTA IMÓVEIS`.

- [ ] **Step 3: Copyright do footer**

Em `src/components/home/AcassioFooter.tsx:131`, trocar `© 2026 Acássio Frota. Todos os direitos reservados.` por `© 2026 Frota Imóveis. Todos os direitos reservados.`

- [ ] **Step 4: Textos de curadoria (busca e lançamentos)**

- `src/app/busca/page.tsx:18`: `curadoria de Acássio Frota` → `curadoria da Frota Imóveis`
- `src/app/busca/page.tsx:56`: `curadoria de Acássio Frota em Florianópolis` → `curadoria da Frota Imóveis em Florianópolis`
- `src/app/lancamentos/page.tsx:16`: `selecionadas pelo Acássio Frota` → `selecionadas pela Frota Imóveis`
- `src/app/lancamentos/page.tsx:45`: `com a curadoria de Acássio Frota` → `com a curadoria da Frota Imóveis`

- [ ] **Step 5: Verificar tipos e build**

Run: `npx tsc --noEmit`
Expected: sem erros. (São só strings; nada de tipo muda.)

- [ ] **Step 6: Commit**

```bash
git add src/app/layout.tsx src/components/home/AcassioHero.tsx src/components/home/AcassioFooter.tsx src/app/busca/page.tsx src/app/lancamentos/page.tsx
git commit -m "chore(brand): marca institucional Acassio Frota -> Frota Imoveis"
```

---

## Task 2: Subtítulo do hero

**Files:**
- Modify: `src/components/home/AcassioHero.tsx:175-186`

- [ ] **Step 1: Trocar o texto do subtítulo**

Em `src/components/home/AcassioHero.tsx`, no `<p>` que hoje contém `O imóvel que você quer viver, com vista para o mar.` (linhas 175-186), substituir esse texto por duas linhas:

```tsx
          Especialista em investimentos imobiliários e lançamentos exclusivos em
          Florianópolis. Curadoria de empreendimentos com potencial de valorização
          para morar ou investir.
```

Manter os estilos do `<p>` (o `maxWidth: 620` já acomoda o texto maior; se necessário para leitura, o executor pode subir `maxWidth` para `720` e reduzir `letterSpacing` para `0.12em` — mudança visual pequena, opcional).

- [ ] **Step 2: Commit**

```bash
git add src/components/home/AcassioHero.tsx
git commit -m "feat(hero): novo subtitulo focado em investimento"
```

---

## Task 3: CTA final mais forte

**Files:**
- Modify: `src/components/home/FinalCta.tsx:27,52`

- [ ] **Step 1: Trocar título e rótulo do botão**

Em `src/components/home/FinalCta.tsx`:
- linha 27 (`<h2>`): `Quer encontrar o imóvel certo em Florianópolis?` → `Agende gratuitamente uma consultoria de investimento imobiliário.`
- linha 52 (texto do botão): `Falar no WhatsApp` → `Quero falar com o Acássio Frota`
- linha 31 (mensagem do WhatsApp): trocar por `'Olá Acássio! Quero agendar uma consultoria de investimento imobiliário.'`

- [ ] **Step 2: Commit**

```bash
git add src/components/home/FinalCta.tsx
git commit -m "feat(cta): CTA final de consultoria de investimento"
```

---

## Task 4: Botão WhatsApp flutuante global

**Files:**
- Create: `src/components/shared/FloatingWhatsApp.tsx`
- Modify: `src/app/layout.tsx`

- [ ] **Step 1: Criar o componente**

Criar `src/components/shared/FloatingWhatsApp.tsx`:

```tsx
'use client'

import { MessageCircle } from 'lucide-react'
import { ACASSIO } from '@/lib/constants'

/** Botão fixo de WhatsApp, visível em todas as páginas (montado no layout raiz). */
export function FloatingWhatsApp() {
  return (
    <a
      href={ACASSIO.whatsappUrl('Olá! Vim pelo site e gostaria de conversar sobre imóveis.')}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Falar no WhatsApp"
      style={{
        position: 'fixed',
        bottom: 20,
        right: 20,
        zIndex: 50,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: 56,
        height: 56,
        borderRadius: '50%',
        background: '#25D366',
        color: '#fff',
        boxShadow: '0 8px 24px rgba(0,0,0,0.25)',
      }}
    >
      <MessageCircle size={28} strokeWidth={2} />
    </a>
  )
}
```

- [ ] **Step 2: Montar no layout raiz**

Em `src/app/layout.tsx`:
1. Adicionar o import: `import { FloatingWhatsApp } from '@/components/shared/FloatingWhatsApp'`.
2. Dentro de `<NuqsAdapter>`, logo após `{children}`, inserir `<FloatingWhatsApp />`:

```tsx
          {children}
          <FloatingWhatsApp />
        </NuqsAdapter>
```

- [ ] **Step 3: Verificar tipos**

Run: `npx tsc --noEmit`
Expected: sem erros.

- [ ] **Step 4: Commit**

```bash
git add src/components/shared/FloatingWhatsApp.tsx src/app/layout.tsx
git commit -m "feat(ui): botao WhatsApp flutuante global"
```

---

## Task 5: Seção "Por que investir comigo?"

**Files:**
- Create: `src/components/home/WhyInvestSection.tsx`
- Modify: `src/app/page.tsx`

- [ ] **Step 1: Criar o componente**

Criar `src/components/home/WhyInvestSection.tsx`:

```tsx
import { Check } from 'lucide-react'

const DIFERENCIAIS = [
  'Comparação entre empreendimentos',
  'Estudo de valorização',
  'Simulação financeira',
  'Análise de fluxo',
  'Estratégia para Airbnb',
  'Acompanhamento até escritura',
]

export function WhyInvestSection() {
  return (
    <section style={{ background: 'var(--bg)', padding: '72px clamp(20px,5vw,48px)' }}>
      <div style={{ maxWidth: 1000, margin: '0 auto' }}>
        <div
          style={{
            font: "600 11px 'Hanken Grotesk',sans-serif",
            letterSpacing: '0.3em',
            textTransform: 'uppercase',
            color: 'var(--gold)',
            marginBottom: 12,
          }}
        >
          / Diferenciais
        </div>
        <h2
          style={{
            fontFamily: 'var(--font-cormorant)',
            fontWeight: 600,
            fontSize: 'clamp(28px,4vw,42px)',
            lineHeight: 1.1,
            color: '#182A33',
            margin: '0 0 32px',
          }}
        >
          Por que investir comigo?
        </h2>
        <ul
          style={{
            listStyle: 'none',
            padding: 0,
            margin: 0,
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit,minmax(260px,1fr))',
            gap: 16,
          }}
        >
          {DIFERENCIAIS.map((item) => (
            <li
              key={item}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                background: '#fff',
                border: '1px solid #E4E9E9',
                borderRadius: 12,
                padding: '16px 18px',
              }}
            >
              <span
                style={{
                  display: 'flex',
                  flex: 'none',
                  width: 34,
                  height: 34,
                  borderRadius: '50%',
                  background: 'rgba(37,211,102,0.12)',
                  color: '#1fb558',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Check size={18} strokeWidth={2.4} />
              </span>
              <span style={{ font: "500 15px 'Hanken Grotesk',sans-serif", color: '#182A33' }}>
                {item}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
```

- [ ] **Step 2: Inserir na home após GoalsSection**

Em `src/app/page.tsx`:
1. Adicionar o import: `import { WhyInvestSection } from '@/components/home/WhyInvestSection'`.
2. No JSX, logo após `<GoalsSection />`, inserir `<WhyInvestSection />`.

- [ ] **Step 3: Verificar tipos**

Run: `npx tsc --noEmit`
Expected: sem erros.

- [ ] **Step 4: Commit**

```bash
git add src/components/home/WhyInvestSection.tsx src/app/page.tsx
git commit -m "feat(home): secao Por que investir comigo"
```

---

## Task 6: Seção de depoimentos (placeholder)

**Files:**
- Create: `src/components/home/TestimonialsSection.tsx`
- Modify: `src/app/page.tsx`

- [ ] **Step 1: Criar o componente**

Criar `src/components/home/TestimonialsSection.tsx`:

```tsx
// TODO: substituir por depoimentos reais de clientes (nome, texto, contexto, foto).
const DEPOIMENTOS = [
  {
    nome: 'Cliente exemplo 1',
    contexto: 'Investidor — Jurerê Internacional',
    texto:
      'Fui muito bem orientado na escolha do empreendimento. A análise de valorização fez toda a diferença na minha decisão.',
  },
  {
    nome: 'Cliente exemplo 2',
    contexto: 'Compradora — Florianópolis',
    texto:
      'Atendimento próximo do início ao fim. Encontrei o imóvel ideal para morar sem stress e com total transparência.',
  },
  {
    nome: 'Cliente exemplo 3',
    contexto: 'Investidor Airbnb — Balneário Camboriú',
    texto:
      'A estratégia de short stay que recebi já está gerando renda. Acompanhamento impecável até a escritura.',
  },
]

export function TestimonialsSection() {
  return (
    <section style={{ background: 'var(--home-primary)', padding: '80px clamp(20px,5vw,48px)' }}>
      <div style={{ maxWidth: 1100, margin: '0 auto' }}>
        <div
          style={{
            font: "600 11px 'Hanken Grotesk',sans-serif",
            letterSpacing: '0.3em',
            textTransform: 'uppercase',
            color: '#E6CC9A',
            marginBottom: 12,
          }}
        >
          / Depoimentos
        </div>
        <h2
          style={{
            fontFamily: 'var(--font-cormorant)',
            fontWeight: 500,
            fontSize: 'clamp(28px,4vw,44px)',
            lineHeight: 1.1,
            color: '#fff',
            margin: '0 0 36px',
          }}
        >
          Quem já investiu com o Acássio
        </h2>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit,minmax(280px,1fr))',
            gap: 20,
          }}
        >
          {DEPOIMENTOS.map((d) => (
            <figure
              key={d.nome}
              style={{
                margin: 0,
                background: 'rgba(255,255,255,0.06)',
                border: '1px solid rgba(255,255,255,0.16)',
                borderRadius: 16,
                padding: '26px 24px',
              }}
            >
              <blockquote
                style={{
                  margin: 0,
                  font: "400 15px/1.7 'Hanken Grotesk',sans-serif",
                  color: 'rgba(255,255,255,0.9)',
                }}
              >
                “{d.texto}”
              </blockquote>
              <figcaption style={{ marginTop: 18 }}>
                <div style={{ font: "600 14px 'Hanken Grotesk',sans-serif", color: '#fff' }}>
                  {d.nome}
                </div>
                <div
                  style={{
                    font: "500 12px 'Hanken Grotesk',sans-serif",
                    color: 'rgba(255,255,255,0.55)',
                    marginTop: 2,
                  }}
                >
                  {d.contexto}
                </div>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  )
}
```

- [ ] **Step 2: Inserir na home antes de FinalCta**

Em `src/app/page.tsx`:
1. Adicionar o import: `import { TestimonialsSection } from '@/components/home/TestimonialsSection'`.
2. No JSX, imediatamente antes de `<FinalCta />`, inserir `<TestimonialsSection />`.

- [ ] **Step 3: Verificar tipos**

Run: `npx tsc --noEmit`
Expected: sem erros.

- [ ] **Step 4: Commit**

```bash
git add src/components/home/TestimonialsSection.tsx src/app/page.tsx
git commit -m "feat(home): secao de depoimentos (placeholder)"
```

---

## Task 7: Validação do Plano A

- [ ] **Step 1: Tipos + build**

Run: `npx tsc --noEmit && npm run build`
Expected: sem erros; build completa.

- [ ] **Step 2: Conferência visual (navegador)**

Com `npm run dev`, abrir `http://localhost:3000` e confirmar:
- Hero: `ACÁSSIO` mantido; navbar mostra `FROTA IMÓVEIS`; subtítulo novo de investimento.
- Botão WhatsApp flutuante no canto inferior direito (em qualquer página, ex.: `/busca`, `/contato`).
- Seção "Por que investir comigo?" com os 6 diferenciais, logo após os objetivos.
- Seção de depoimentos antes do CTA final.
- CTA final: "Agende gratuitamente uma consultoria…" + botão "Quero falar com o Acássio Frota".
- Footer: "© 2026 Frota Imóveis".

---

## Notas
- Não alterar `ACASSIO.name` (nome pessoal do corretor, usado em foto/legenda) nem o `<h1>` "ACÁSSIO".
- Admin (`AdminShell`, `admin/layout.tsx`) mantém "Acássio Frota" — é interno, fora do escopo do rebrand público.
