# Ajustes na landing page (pedidos do corretor)

**Data:** 2026-07-01
**Branch:** a criar a partir da atual
**Objetivo:** aplicar 9 ajustes de conteúdo/UI na home + uma ferramenta nova (quiz recomendador), reforçando o posicionamento de investimento e a captação de leads.

## Contexto

A home (`src/app/page.tsx`, server component `force-dynamic`) monta:
`AcassioHero → StatStrip → GoalsSection → OpportunitiesSection → InteractiveMap → AboutAcassio → CreatorSection → ProcessSection → FaqSection → LeadCapture → FinalCta → AcassioFooter`.

Componentes usam estilos inline com CSS vars; dados de conteúdo vivem em arrays `const` no topo de cada arquivo. Contato central em `src/lib/constants.ts` (`ACASSIO`) e captura de leads via `POST /api/lead` (+ `parseLeadForm` em `src/domain/lead-form.ts`).

## Decisões travadas (brainstorming)

1. Quiz entra no mesmo pacote (não separado).
2. Hero mantém `ACÁSSIO`; marca institucional "Acássio Frota" → "Frota Imóveis"; "Acássio" mantido em contato pessoal.
3. Mapa: conectar aos imóveis reais, posicionando por região no mapa estilizado atual.
4. Depoimentos: placeholders marcados.
5. WhatsApp flutuante: em todas as páginas.
6. Formulário da home: Nome + WhatsApp + Objetivo.
7. Quiz: 5 perguntas (orçamento, objetivo, região, tipo, quartos); resultado mostra imóveis reais filtrados + captura lead.

## Item 1 — Título/branding do hero

- `AcassioHero.tsx`: **manter** o `<h1>` "ACÁSSIO" sobre o vídeo. Nenhuma mudança no título grande.
- Marca institucional "Acássio Frota" → **"Frota Imóveis"** onde aparece como nome da empresa: logo da navbar do hero (`ACÁSSIO FROTA`), `AcassioNav`, `AcassioFooter`, `metadata` (títulos/SEO em `layout.tsx` e páginas), textos "curadoria de Acássio Frota".
- **Regra:** trocar a marca; **manter "Acássio"** onde é o corretor como pessoa ("falar com o Acássio", "Sobre o Acássio", legenda da foto). `ACASSIO.name` fica com um campo de marca separado (ex.: `brand: 'Frota Imóveis'`) para não quebrar usos pessoais.

## Item 2 — Subtítulo do hero

Substituir o parágrafo `O imóvel que você quer viver, com vista para o mar.` (`AcassioHero.tsx:175-186`) por:

> Especialista em investimentos imobiliários e lançamentos exclusivos em Florianópolis.
> Curadoria de empreendimentos com potencial de valorização para morar ou investir.

## Item 3 — Botão WhatsApp flutuante

Novo componente `src/components/shared/FloatingWhatsApp.tsx` (client), `position: fixed` no canto inferior direito, ícone WhatsApp, abre `ACASSIO.whatsappUrl(...)`. Montado no **layout raiz** (`src/app/layout.tsx`) para aparecer em todas as páginas. `aria-label` acessível; z-index acima do conteúdo, abaixo de modais.

## Item 4 — Seção "Por que investir comigo?"

Novo componente `src/components/home/WhyInvestSection.tsx` (server). Título "Por que investir comigo?" + checklist dos 6 diferenciais:
Comparação entre empreendimentos · Estudo de valorização · Simulação financeira · Análise de fluxo · Estratégia para Airbnb · Acompanhamento até escritura.
Cada item com ícone de check. Inserida na home logo após `GoalsSection`.

## Item 5 — Quiz "Descubra o imóvel ideal"

Novo componente `src/components/home/PropertyQuiz.tsx` (client), multi-step. Lógica pura de filtragem em `src/domain/property-quiz.ts` (testável).

**Perguntas (5):**
1. Orçamento: `ate-500k` / `500k-1mi` / `1mi-3mi` / `acima-3mi`
2. Objetivo: `morar` / `investir` / `airbnb`
3. Região: `jurere` / `balneario-camboriu` / `florianopolis` / `indiferente`
4. Tipo: `apartamento` / `casa` / `cobertura` / `terreno` / `tanto-faz`
5. Quartos: `1` / `2` / `3` / `4` (interpretado como "N+")

**Dados:** a home passa os imóveis publicados (`listPublicProperties()`) como prop (`PublicProperty[]`, projeção leve). Filtragem no client.

**Matching (`filterQuizMatches(properties, answers)`):**
- Orçamento → faixa de `price` (limite superior; "acima-3mi" sem teto).
- Região → `regionId` (ignora se `indiferente`).
- Tipo → `categoryId` (ignora se `tanto-faz`).
- Quartos → `bedrooms >= N`.
- Objetivo → prioriza (ordena), não elimina: `airbnb`→`purpose==='seasonal'` primeiro; `investir`→`featured` primeiro; `morar`→`purpose==='sale'` primeiro.
- Se resultado vazio, **relaxa** progressivamente (remove tipo → quartos → região) até haver itens; sempre retorna algo (ou lista vazia só se não há imóveis publicados).
- Retorna top 6 ordenados.

**Resultado:** headline "Com base no seu perfil, estes são os melhores empreendimentos." + cards (foto/preço/specs, link para `/imovel/[slug]`) + captura de lead: Nome + WhatsApp → `POST /api/lead` com `source: 'quiz'` e o perfil (orçamento/objetivo/região) nas `notes`, tag `lead-site`+`novo`. Botão WhatsApp com o perfil pré-preenchido como alternativa.

## Item 6 — Mapa com imóveis reais

`InteractiveMap.tsx` deixa de usar o array `EMP` hardcoded e passa a receber `pins` por prop, montados na home a partir de `listPublicProperties()` + `listPublicDevelopments()`.

- **Posição:** cada imóvel é posicionado no ponto x/y da sua **região** (tabela `REGION_POINTS` slug→{x,y} no componente, cobrindo jurere, balneario-camboriu, florianopolis, sambaqui, canasvieiras). Vários imóveis na mesma região recebem um leve deslocamento determinístico (por índice) para não sobrepor.
- Imóvel sem região mapeada é omitido do mapa (não quebra).
- **Pin/card:** ganha **foto real** (`images[0]`) e **preço** (`formatPrice`/"Sob consulta"). Botão "Detalhes" passa a apontar para `/imovel/[slug]` real (hoje é fixo `/busca`). Botão WhatsApp mantém, com título real.

## Item 7 — Formulário da home (LeadCapture)

`LeadCapture.tsx` passa de um contato único para três campos: **Nome**, **WhatsApp**, **Objetivo** (select: Morar/Investir/Airbnb). Honeypot mantido. Submete a `POST /api/lead` com `source: 'home'`.

`parseLeadForm`/`LeadInput` (`src/domain/lead-form.ts`) ganham um campo opcional `objetivo`, que entra nas `notes` (ex.: "Objetivo: Investir"). Atualizar os testes de `parseLeadForm`.

## Item 8 — Depoimentos

Novo componente `src/components/home/TestimonialsSection.tsx` (server). 3–4 depoimentos em array `const` no topo, **cada um com comentário `// TODO: substituir por depoimento real`**. Campos: nome, texto, papel/contexto (ex.: "Investidor — Jurerê"), foto opcional (placeholder/inicial). Inserida antes do `FinalCta`.

## Item 9 — CTA final

`FinalCta.tsx`:
- Título → "Agende gratuitamente uma consultoria de investimento imobiliário."
- Botão → "📲 Quero falar com o Acássio Frota" (mantém `ACASSIO.whatsappUrl(...)`).

## Validação

Manual no navegador (cada item) + `npx vitest run && npx tsc --noEmit && npm run build`. Testes automatizados nas duas lógicas puras novas: `property-quiz.ts` (matching + relaxamento) e o campo `objetivo` em `lead-form.ts`.

## Fora de escopo

- Depoimentos reais (entram quando o corretor enviar).
- Geolocalização real (lat/lng) dos imóveis / mapa Leaflet.
- Endpoint dedicado de recomendação (a filtragem do quiz é client-side por ora).
- Persistir "objetivo" como campo estruturado no `Client` (vai nas notas por enquanto).
