# Plano Técnico — Pipeline PDF → Landing de Lançamento (Page Builder)

> Base: brief final `prompt-feature-lancamento-page-builder_1.md`.
> Stack: Next.js 16 (App Router) + React 19 + Tailwind v4 + Firestore + R2 + deploy Vercel.
> Princípio: zero fricção para o corretor; landing é **isca/resumo**, objetivo = conversão em contato.

## 0. Pré-requisitos — estado atual

- **Billing GCP**: habilitado (`billingEnabled: true`). ✅
- **APIs ativas**: `aiplatform`, `run`, `cloudtasks`. ✅
- **Grounding verificado**: Puck suporta React 19 (v0.17+) e Next 16; `<Render>` roda em RSC/SSR. docling-serve tem container oficial (CPU-only) e API v1 estável → Cloud Run.
- **Pendência de segurança**: as Firestore rules hoje são permissivas (qualquer autenticado = admin). Precisam endurecer **antes** de multi-corretor. Ver `rules-hardening-pendente`.

## 1. Arquitetura

```
Corretor (admin) ── upload PDF ──▶ [Next API /api/admin/lancamentos/ingest] (Vercel)
                                     • grava PDF no R2
                                     • cria Firestore lancamentos/{id} {status:'processing'}
                                     • enfileira Cloud Task
                                            │
                                            ▼
                                   [Cloud Tasks] (retry/backoff)
                                            │
                                            ▼
                          [Worker — Cloud Run service]   (Docling FORA do caminho — ver §9)
                            1. baixa PDF do R2
                            2. extrator leve (mupdf.js) → texto + imagens por página
                            3. dedup por hash + filtro ≥800px → assets; classifica (heurística + Gemini Flash nas ambíguas)
                            4. sobe assets válidos p/ R2
                            5. Vertex Gemini → structured output validado por Zod
                               (fallback baixa-cobertura: rasteriza página → Gemini vision → mesmo schema)
                            6. converte extração → Puck data (preenche blocos)
                            7. Firestore lancamentos/{id} {status:'ready', pageData, galleryAssets, meta}
                                            │
        Front (admin) escuta onSnapshot ◀──┘  status/step → tela de progresso amigável
                            status:'ready' → redireciona p/ /admin/lancamentos/{id}/editor
                                            │
                                            ▼
                          [Editor] <Puck config data onChange=autosave→Firestore>
                                            │  publicar (1 clique)
                                            ▼
                          [Público] /lancamento/[slug] — Server Component <Render config data>
                                     SSR, sem bundle do editor, metadata OG dinâmica
```

### Decisões de arquitetura

- **Extrator leve no worker, não Docling** (pivô da Fase 0 — ver §8/§9). O Docling-CPU não terminou o UPSIDE em 12 min; `mupdf.js` (WASM) faz texto+imagens em segundos e roda no próprio worker. Docling foi relegado à Fase 2 (ficha interna).
- **Worker em Node/TS** (reaproveita Zod, SDK do R2 e tipos; um só ecossistema). Orquestra: extração (mupdf.js), dedup/classificação de assets, R2, Vertex, montagem do Puck data e escrita no Firestore. Roda em Cloud Run (ou até Vercel, já que sem Docling a carga é leve — a decidir na Fase 1).
- **Cloud Tasks desacopla upload de processamento** e dá retry com backoff — a rota de upload responde em ms; o trabalho pesado roda fora do request.
- **Firestore como canal de progresso.** O worker escreve `status` + `step` (string amigável); o front faz `onSnapshot`. Sem WebSocket próprio, sem polling manual.
- **Editor e render separados.** `<Puck>` é Client Component ('use client'); a landing pública usa só `<Render>` (RSC) → página leve e indexável, sem o bundle do editor.
- **Segurança entre serviços (não pública).** A rota do worker no Cloud Run **não é pública**: exige **OIDC token do Cloud Tasks** com uma service account *invoker* dedicada (`roles/run.invoker`). O **docling-serve fica com ingress interno** — só o worker fala com ele. Sem isso, qualquer um que descubra a URL processa PDFs na nossa conta.

## 2. Modelo de dados + schema Zod (contrato pipeline↔Puck)

**Firestore `lancamentos/{id}`:**
```
{
  status: 'processing' | 'ready' | 'failed'
  step?: string                 // mensagem amigável da etapa atual
  error?: string                // só em 'failed' (mensagem humana)
  slug: string
  published: boolean
  pdfUrl: string                // R2 (interno)
  galleryAssets: Asset[]        // { id, url, kind, page, w, h }
  meta: { nome, construtora?, bairro, cidade, statusObra?, disclaimerTexto? }
  pageData: PuckData            // o que o editor/Render consomem
  createdBy, createdAt, updatedAt, publishedAt?
}
```

**Schema Zod da extração** (o LLM devolve isso; números ficam fora — escopo isca):
```ts
const Asset = z.object({ id: z.string(), url: z.string().url(),
  kind: z.enum(['render_fachada','perspectiva','ambiente','mapa','logo','planta','decorativa']),
  page: z.number().int(), w: z.number(), h: z.number() })

const LancamentoExtraction = z.object({
  nome: z.string(),
  tagline: z.string().nullable(),
  bairro: z.string().nullable(),
  cidade: z.string().nullable(),
  statusObra: z.string().nullable(),            // "lançamento", "em obras", "pronto"
  sobreTexto: z.string().nullable(),            // institucional curto/aspiracional
  diferenciais: z.array(z.object({ titulo: z.string(), icone: IconEnum })).max(12),
  renders: z.array(z.string()),                 // ids de Asset (kind render/perspectiva/ambiente)
  localizacao: z.object({ endereco: z.string().nullable(), bairroTexto: z.string().nullable(),
    lat: z.number().nullable(), lng: z.number().nullable(),
    distancias: z.array(z.object({ label: z.string(), valor: z.string() })).default([]) }),
  construtora: z.object({ logoAssetId: z.string().nullable(), texto: z.string().nullable() }),
  disclaimerTexto: z.string().nullable(),
})
```
- **IconEnum** = subconjunto curado de ~20–30 ícones Lucide nomeados **dentro do próprio schema Zod**, para o Gemini escolher do enum em vez de inventar nome. Diferencial sem match razoável → ícone genérico (`sparkles`), nunca erro.
- **Assets `planta`/`decorativa` não vão para a landing.** `planta` → guardado como material interno (Fase 2); `decorativa` → descartado.
- Campos `null`/vazios → o bloco correspondente nasce em **placeholder editável** (nunca erro).
- **Merge campo a campo (não por caminho) — parte do contrato.** Em book híbrido (texto parcial + páginas visuais), texto e vision rodam juntos. O worker faz merge **por campo, com precedência ao valor de texto quando existir**; vision preenche só os buracos. O diff da Fase 0 mostrou o porquê: vision perde pouco mas perde *diferente* (23/27 diferenciais, `statusObra` ausente). Cada campo do schema carrega proveniência (`_source: 'text'|'vision'|'merged'`) para o merge ser explícito e auditável, não implícito no código.
- **Normalização determinística pós-Zod, fora do LLM.** Tudo corrigível por regra sai do prompt e vira código: `nome` passa por title-case preservando siglas ("UPSIDE. BEACH STUDIOS" → "Upside Beach Studios"), trim/colapso de espaços, etc. Regra geral do projeto: **o que dá para consertar deterministicamente não é trabalho do modelo.**

## 3. Puck config — blocos v1

9 blocos, todos no design system (tokens, Cormorant/DM Sans, animações). Cada um com `defaultProps` = estado vazio elegante.

| Bloco | Reaproveita | Novo? |
|---|---|---|
| `HeroLancamento` | padrão dos heros existentes | ajuste |
| `SobreEmpreendimento` | `DetailSection` | ajuste |
| `Diferenciais` | grid de amenities do `PropertyDetail` | ajuste |
| `GaleriaRenders` | `DetailGallery` (lightbox) | ajuste |
| `Localizacao` | **`PropertyMap` (Leaflet híbrido) + seletor lat/lng já pronto** | reuso |
| `SobreConstrutora` | — | novo (simples) |
| `CTAWhatsApp` | **`ACASSIO.whatsappUrl`** | novo (wrapper) |
| `FormularioLead` | **`DetailContactCard`/`LeadForm` (modos telefone/e-mail) + `/api/lead`** | reuso |
| `DisclaimerLegal` | — | novo, **fixo e não removível** |

**Disclaimer — prioridade invertida:** quando o book traz o próprio texto legal (o UPSIDE traz, com referência à **Lei 4.591/64** do preço de custo), **o texto do book prevalece** — costuma ser exigência da construtora/regime jurídico. O template fixo da marca cobre só a **ausência**, e no mínimo com "imagens meramente ilustrativas".

- **Permissions API (papel corretor):** editar props (texto inline, trocar imagem da galeria, escolher variante de estilo). Bloqueado: adicionar/remover/reordenar blocos estruturais e remover o `DisclaimerLegal`. Papel **admin**: tudo.
- **Imagem = "galeria do lançamento".** Campo custom do Puck que lista `galleryAssets` + upload novo (→ R2). O corretor nunca vê URL.
- **Estilo = variações pré-aprovadas.** Prop `variant` enum (2–3 esquemas claro/escuro por seção). Nunca valor livre de cor/fonte/espaçamento.
- **Autosave:** `onChange` do Puck (debounce) → grava `pageData` no Firestore. Sem botão salvar.

## 4. Job assíncrono — infra e custo

- **Etapas com mensagem amigável** (worker escreve `step`): "Lendo o material do lançamento…" → "Separando plantas e imagens…" → "Organizando os textos…" → "Montando sua página…".
- **Falha total** (PDF corrompido/ilegível): `status:'failed'` + mensagem humana + botão nova tentativa.
- **Falha parcial**: nunca vira `failed` — gera `ready` com blocos em placeholder.
- **Fallback de parsing**: se a cobertura de texto for insuficiente (book escaneado/imagem pura) → Gemini vision por página → mesmo schema Zod. **No UPSIDE não é necessário** (ver §8): o texto carrega até diferenciais e disclaimer. Vision é robustez para books ruins, **não** necessidade por página no caminho feliz.
- **Classificação de assets — medir o VLM na Fase 0.** O picture annotation do Docling roda um VLM; em Cloud Run CPU-only, com ~71 imagens/book, pode custar minutos. Estratégia: **pré-filtro heurístico barato** (dimensão, aspect ratio, página de origem, **deduplicação por hash** — o UPSIDE repete a mesma imagem de fundo em dezenas de páginas) e LLM só nas ambíguas; se ainda lento, **Gemini Flash-Lite por lote** (fração de centavo). A Fase 0 decide com número, não opinião.
- **Custo por book — MEDIDO (§10):** texto $0,0040; vision (book inteiro) ~$0,0060. **Cap por book fixado em US$ 0,25** — margem de ~40× sobre o pior caso, que protege contra loop de retry ou book de 300 páginas sem estrangular o caminho normal. Sem uso, custo zero (scale-to-zero).
- **Fallback vision default a 100 DPI, com o porquê registrado:** o custo de imagem no Vertex é por *tiles* (dimensão normalizada), **não por bytes** — por isso 100 e 150 DPI deram os mesmos 13078 tokens (§10). Logo 100 DPI é preferível: mesmo custo, mesma qualidade no teste, e **upload menor → mais rápido** (~10 s vs ~20 s). Não é escolha arbitrária: é o ponto onde qualidade satura e latência cai.

## 5. Fases e estimativas

- **Fase 0 — POC formal do parsing** (~1 sprint). Rodar docling-serve (Cloud Run) contra o **UPSIDE** (`E:\Acassio Frota\BOOK - UPSIDE_.pdf`, 50 págs) + 1–2 outros. **Pedido dirigido ao corretor: que um deles seja um caso ruim de propósito** (book antigo, escaneado ou exportado como imagem pura) — três books "bonitos" do Canva dão 90%+ e não testam o fallback; só o caso feio calibra o limiar do vision. Medir % de blocos preenchidos (meta ≥90%), qualidade/tempo dos assets (VLM vs heurística), e **fechar o limiar do fallback**. Entregável: relatório de parse + **schema Zod final**. *Não escreve UI.*
- **Fase 1 — MVP ponta a ponta** (~2–3 sprints). Upload + job (Cloud Tasks + worker + docling-serve) + mapeamento Vertex + Puck config (9 blocos) + editor com Permissions + autosave + render SSR público + publicação 1-clique + tela de progresso. **Pré-requisito de deploy do editor: hardening das Firestore rules** (o autosave e a publicação já escrevem em `lancamentos/{id}` — no instante em que um corretor real toca o produto, as rules permissivas já são superfície de risco). Entregável: corretor vai do PDF à página publicada.
- **Fase 2 — polimento/extras** (~1–2 sprints). Variações de estilo, duplicar lançamento, versionamento/histórico, e **"ficha interna do corretor"** (tipologias/plantas/fluxo extraídos, visíveis só no admin).

*Estimativas em faixas; refinar após a Fase 0, que calibra o esforço real de extração.*

## 6. Riscos e mitigação

- **Book 100% rasterizado** → fallback Gemini vision por página (mesmo schema).
- **CSS do Tailwind v4 dentro do iframe do Puck** → `frameProps`/`overrides`; validar no spike.
- **Custo do fallback de vision** → medir e limitar (cap por book).
- **Rules do Firestore permissivas** → endurecer **dentro da Fase 1** (pré-requisito do deploy do editor), não na Fase 2.
- **Cold start do Cloud Run (modelos Docling)** → aceitável (fluxo é assíncrono) ou `min-instances=1` se latência incomodar.
- **Serviços internos expostos** → worker exige OIDC do Cloud Tasks (SA invoker dedicada); docling-serve com ingress interno (§1).

## 7. Decisões — resolvidas (2026-07-17)

1. **Worker em Node/TS.** ✅ Python isolado atrás do HTTP do docling-serve; worker reaproveita Zod, tipos e SDK do R2.
2. **Ícones Lucide, subconjunto curado.** ✅ `IconEnum` = os ~20–30 nomes no schema Zod; sem match → `sparkles`, nunca erro.
3. **Disclaimer com prioridade invertida.** ✅ Texto do book prevalece (Lei 4.591/64 etc.); template da marca só na ausência, com "imagens meramente ilustrativas".
4. **Slug não editável pelo corretor; editável pelo admin com 301.** ✅ Coleção `slugRedirects/{slugAntigo} → lancamentoId`; o route handler de `/lancamento/[slug]` resolve redirect antes do 404 (link de WhatsApp não pode quebrar). Simplificação v1 aceitável: slug travado após a 1ª publicação.
5. **Chatbot → Vertex agora, em paralelo.** ✅ Migrar antes de o pipeline competir pela cota da mesma família de API.

## 8. Fase 0 — achados parciais (book UPSIDE, 2026-07-17)

Caracterização determinística do `BOOK - UPSIDE_.pdf` (50 págs, 12,4 MB) via PyMuPDF, antes de rodar o Docling completo:

- **Texto:** camada de texto **limpa e corretamente acentuada** (0 chars de substituição; ç/ã/á presentes). 9.751 chars úteis. Contém o material-isca: institucional da construtora (CSX, "+31 SPEs, +120mil m², +13 empreendimentos, +1.500 unidades"), texto do bairro (Ponta das Canas, parágrafo completo), nome e posicionamento. → **`SobreEmpreendimento`, `SobreConstrutora`, `Localizacao` saem do texto direto.**
- **Páginas visuais:** 23 de 50 têm <80 chars (renders/perspectivas). Normal para book de design; são fonte de assets, não de texto.
- **Imagens:** 107 refs → **75 únicas por hash** → **43 únicas ≥800px** (assets utilizáveis). A imagem de fundo se repete **28×** → **dedup por hash é obrigatório** (confirma o pré-filtro do §4).
- **Diferenciais e disclaimer ESTÃO na camada de texto** (correção — ver nota abaixo). Áreas comuns ("Piscina, Salão de festas, Pet Place, Rooftop, Academia, Coworking…"), specs de apartamento ("Fechadura Digital, Porcelanato, Ralo Linear…") e o disclaimer completo da Lei 4591/64 ("OBRA A PREÇO DE CUSTO…") saem todos como texto extraível. → **caminho feliz é texto-dominante; vision não é necessário para o UPSIDE.**

> **Nota metodológica (correção de rota):** a primeira passada concluiu erroneamente que diferenciais/disclaimer estavam "assados em imagem". Era **falso negativo por keyword ruim** — a sondagem buscou `"lazer"` (a página usa "Áreas Comuns/Piscina") e `"4.591"` com ponto (o texto é `"4591/64"`). Ao buscar os termos reais, todos aparecem no dump do PyMuPDF. Lição: **sondar com as strings literais do documento, não com sinônimos/formatações supostas.**

### Achado de infra: Docling em CPU é impraticável no caminho feliz (2026-07-17)

Deployei o `docling-serve-cpu` no Cloud Run (4 vCPU / 8 GB, gen2, privado, OIDC — tudo validado: espelhei a imagem quay→Artifact Registry via Cloud Build, invoquei via ID token da SA `vertex@`). Submeti o UPSIDE (`/v1/convert/file/async`, `do_ocr=false`, `do_table_structure=false`):

- **>12 min sem concluir** (status `started` o tempo todo), **zero logs de progresso** do Docling (nem download de modelo, nem página, nem erro/OOM). Impraticável para a UX "cai direto no editor" — o corretor não espera 12 min numa tela de progresso.
- Em contraste, a extração **determinística com PyMuPDF levou ~1 s** e já entregou **todo o texto-isca** (institucional, bairro, diferenciais, disclaimer) + inventário de imagens com dedup.

**Questão de arquitetura que isso levanta:** para a landing-isca (texto + imagens; sem tabelas, sem plantas, sem números), **precisamos mesmo do Docling no caminho feliz?** O valor do Docling (markdown estruturado, tabelas, figura↔bbox) é maior do que a isca exige, e o custo em CPU é proibitivo. Alternativas a decidir (§9):
1. **Extrator leve como primário** (PyMuPDF-classe, roda rápido/barato no worker) + Gemini organiza → Docling vira **fallback/enriquecimento** para books difíceis.
2. **Manter Docling, mas viável:** GPU no Cloud Run (L4) para acelerar os modelos, ou modo de pipeline mais leve, ou cap de páginas — cada um adiciona custo/complexidade.

O serviço Cloud Run foi **deletado** após o teste (para o compute); a imagem fica no Artifact Registry (`us-central1-docker.pkg.dev/acassiofrotaimoveis/docling/docling-serve-cpu`) para redeploy em ~2 min quando decidirmos o rumo.

## 9. DECISÃO — pivô do extrator (2026-07-17, aprovado pelo Gustav)

**Docling sai completamente do caminho da landing.** O Docling em [A] foi recomendação feita quando o escopo ainda incluía tabelas de tipologia e plantas com medidas. A evidência da Fase 0 + o escopo-isca derrubaram as duas pernas da justificativa: (1) o valor diferencial do Docling (tabelas, estrutura, figura↔bbox) **a landing não usa**; (2) o custo operacional (**>12 min bloqueando a instância**, mesmo descontando cold start) é incompatível com "cai direto no editor". **O brief muda; a evidência manda (12 min vs ~1 s).** Não restaurar Docling no caminho feliz sem reabrir esta evidência.

**Arquitetura revisada (aprovada):**
1. **Caminho feliz:** extrator leve no worker → texto + inventário de imagens (dedup por hash, filtro ≥800px) em segundos → Gemini structured output → Puck data. Cobre o UPSIDE em 100%.
2. **Fallback de baixa cobertura:** páginas (ou book inteiro) com texto abaixo do limiar → **rasteriza e manda para Gemini vision**, convergindo no mesmo schema Zod. *Não usar Docling+OCR aqui:* book rasterizado é exatamente o pior caso do Docling (OCR de 50 págs em CPU, mais lento que os 12 min); vision resolve em segundos por centavos, com o cap de custo/book já no plano.
3. **Docling → Fase 2 apenas:** candidato para a "ficha interna do corretor" (tabelas de fluxo, plantas com medidas — o forte dele), em background, sem pressão de UX. Variante GPU/L4 testada só se/quando a Fase 2 existir. Imagem fica no Artifact Registry (custo desprezível, redeploy em ~2 min).

**Ponto de implementação (extrator leve em worker Node/TS):**
- **Preferência 1 — `mupdf.js` — VALIDADO ✅ (2026-07-17).** Pacote `mupdf` no npm (WASM oficial da Artifex), instalou limpo. UPSIDE: **50 págs em 286 ms**, 10.118 chars, **acentuação perfeita**, 100% dos termos-isca presentes (piscina, salão, fechadura, 4591, preço de custo, ponta das canas, csx), **113 blocos de imagem com posição/bbox** via `toStructuredText("preserve-images")`. Ecossistema Node único mantido.
  - *Aberto p/ Fase 1:* confirmar extração de **bytes** de imagem (não só bbox) para upload+hash/dedup no R2. Se o WASM não expuser os bytes direto, cai na Preferência 2.
- **Preferência 2 (se faltar algo, ex.: bytes de imagem):** CLI Python mínimo com PyMuPDF **dentro do mesmo container do worker**, chamado como subprocess — sem serviço extra, sem HTTP.

**Critério de saída da Fase 0 (inalterado):** o book "feio" calibra o limiar texto→vision. Se o cliente demorar, fabricar caso ruim sintético (rasterizar o UPSIDE → PDF sem camada de texto) para destravar a calibração hoje — não substitui um escaneado real, mas exercita o fallback.

## 10. Fase 0 — fallback vision implementado e MEDIDO (2026-07-17)

Sintético fabricado do UPSIDE via mupdf (rasteriza páginas → JPEG, sem camada de texto). Vantagem do sintético: **vem com gabarito** — o caminho de texto validado é a resposta certa, então dá para diffar campo a campo o que o vision recupera. Duas variantes (limpa e degradada) para medir sensibilidade à qualidade do insumo. Todos os números via `gemini-2.5-flash` no Vertex ($0.30/M in, $2.50/M out).

| Caminho | DPI/qual | Payload | Latência | Tokens (in/out) | **Custo/book** |
|---|---|---|---|---|---|
| Texto (gabarito) | — | ~10k chars | 6,5 s | 4154 / 1081 | **$0,0040** |
| Vision limpa | 150 / q75 | 30,8 MB | 20,6 s | 13078 / 819 | **$0,0060** |
| Vision degradada | 100 / q30 | 6,1 MB | 9,9 s | 13078 / 854 | **$0,0061** |

**Qualidade (vision vs gabarito), idêntica nas duas variantes:**
- **OK:** bairro, cidade, construtoraTexto (institucional completo com stats), localizacaoTexto (parágrafo de bairro válido), **disclaimerTexto (Lei 4591 completo, mesmo na degradada)**.
- **Diferenciais: 23/27 recuperados (~85%).**
- **DIFF trivial:** `nome` "UPSIDE. BEACH STUDIOS" vs "Upside Beach Studios" (caps/ponto do logo — normalizável).
- **MISS:** `statusObra` ("Na planta" — o texto inferiu, o vision não; campo menor, vira placeholder editável).

**Conclusões que fecham as incógnitas da Fase 0:**
1. **Custo do cap por book (§6) com dado, não estimativa:** o pior caminho (vision, book inteiro) custa **~US$ 0,006/book**. O cap pode ser generoso (centavos) com margem enorme. Curiosidade: o custo de imagem é por *tiles/dimensão*, não por bytes — degradar o JPEG não baratece; baixar DPI sim (mas aqui 100 e 150 DPI deram os mesmos 13078 tokens).
2. **Latência do pior caso:** **~20 s** (vision limpa) / ~10 s (degradada). A tela de progresso amigável cobre com folga — não precisamos repensar a UX. A degradada é **mais rápida e igual em qualidade** → rasterizar em DPI menor no fallback é preferível.
3. **Detecção do fallback:** trivial (página rasterizada = 0 chars → dispara vision).
4. **Ressalva (Gustav):** o sintético não simula artefatos de scan real (inclinação, ruído, borrão, texto pequeno). O book "feio" real continua como **teste de confirmação** — não bloqueia mais nada.

**Fase 0 encerrada:** extrator primário validado (mupdf.js, 286 ms), pivô Docling→leve decidido com evidência, fallback vision implementado e medido (custo + latência + qualidade). Único item aberto → Fase 1: bytes de imagem no mupdf.js (com plano B de subprocess Python).

## 11. Fase 1 — spikes de de-risking (antes do corpo do MVP)

Sequenciamento (Gustav): liquidar os dois riscos remanescentes antes de construir. Gates acordados: **hardening das Firestore rules antes do deploy do editor** (autosave escreve em `lancamentos/{id}`) e **padrão OIDC** (SA + `run.invoker` + `target_audience`, validado na Fase 0) replicado na cadeia Cloud Tasks → worker.

### Spike 1 — bytes de imagem no mupdf.js: ✅ PASSA (2026-07-17)
`toStructuredText("preserve-images").walk({onImageBlock(bbox,transform,image)})` → `image.toPixmap()` dá w/h e bytes (`asPNG`/`asJPEG`). UPSIDE: 113 refs, **113 bytes extraídos, 0 erros**, 76 únicas (dedup por hash), 44 ≥800px (bate com a caracterização). **Não precisa do plano B (subprocess Python) — worker fica 100% Node; Dockerfile inalterado.**
- *Perf a cuidar na implementação:* PNG-encodar as 113 levou 36 s. Otimização: hashear samples crus (`getSamples`) para dedup barato e **encodar em JPEG só os keepers únicos ≥800px** — evita encodar duplicatas e miniaturas.

### Spike 2 — Puck + Permissions + Tailwind v4 no iframe: ✅ PASSA (2026-07-17)
Puck `0.20.2` instalado (React 19/Next 16 ok). Config de 2 blocos (HeroLancamento, CTAWhatsApp) usando classes Tailwind + tokens (`bg-[var(--ink)]`, `bg-[var(--gold)]`, `var(--font-cormorant)`), com `permissions={{insert:false,delete:false,drag:false,duplicate:false}}` (papel corretor). Verificado no navegador:
- **Tailwind v4 e os tokens `:root` renderizam DENTRO do iframe do editor sem workaround** — Puck injeta os estilos do parent no iframe. Era o único risco técnico sem evidência; **resolvido**. Isso destrava escrever os 9 blocos com o mesmo Tailwind/tokens do site, sem CSS especial para o editor.
- **Fonte Cormorant resolve no iframe** (via `var(--font-cormorant)`).
- **Permissions do corretor funcionam:** itens do drawer de Components ficam **desabilitados** (não insere); bloco selecionado mostra os **campos de conteúdo** (título/subtítulo editáveis) **sem** controles de deletar/duplicar/arrastar. Conteúdo liberado, estrutura travada — exatamente o modelo do brief.

**Ambos os spikes passaram → Fase 1 constrói sobre chão validado.** Ordem restante: schema Zod final → worker (mupdf.js + Vertex + merge por campo + normalização) → 9 blocos Puck → editor com Permissions + autosave → publicação SSR. Gates: hardening das rules antes do deploy do editor; OIDC na cadeia Cloud Tasks→worker. `@measured/puck` fica instalado (usado já na Fase 1).
