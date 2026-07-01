# Cadastro de imóvel flexível — taxonomias criáveis + campos opcionais

**Data:** 2026-07-01
**Branch:** `feat/plano-4-firebase`
**Objetivo:** dar mais liberdade ao corretor no cadastro de imóveis — poder criar categoria/região na hora e deixar quase todos os campos opcionais.

> **Status (2026-07-01):** Fase A implementada e validada (planos A1 + A2). **Fase B DESCARTADA** por decisão do Gustavo: após validar o cadastro com taxonomias criáveis, concluiu-se que tornar os campos opcionais não se justifica — os campos do imóvel seguem obrigatórios como antes.

## Contexto

Hoje o cadastro de imóvel é rígido em dois pontos:

1. **Taxonomias fixas.** Categorias e regiões vêm de seeds hardcoded (`src/lib/data/mock/categories.seed.ts`, `regions.seed.ts`), lidos em memória por `categories.repository.ts` / `regions.repository.ts` (funções síncronas). O corretor só escolhe da lista fixa. `toPublicProperty` resolve `regionId`/`categoryId` contra esses seeds e, se não achar, oculta o imóvel (agora com log — ver frente anterior).
2. **Muitos campos obrigatórios.** `parsePropertyForm` (`src/domain/property-form.ts`) exige `title`, `code`, `description`, `categoryId`, `regionId`, `city`, `neighborhood`, `addressPublic`, além de `price` (se visível), `bedrooms`, `bathrooms`, `areaPrivate`.

## Decisões travadas (brainstorming)

1. **Criação de taxonomia é leve:** só o nome. O sistema gera o slug e persiste no Firestore. Campos ricos da região (imagem, stats, descrição) ficam vazios e podem ser preenchidos depois (fora deste escopo).
2. **Mínimo obrigatório do imóvel:** `title` + `categoryId` + `regionId`. Todo o resto opcional.
3. **Taxonomias: abordagem híbrida** (seed ∪ Firestore). Os seeds continuam como base — as páginas `/regioes/*` ricas ficam intactas. Uma coleção nova no Firestore guarda só o que o corretor criar.
4. **Duas fases independentes:** A (taxonomias criáveis) e B (campos opcionais). Cada uma testável sozinha.
5. **Validação:** manual no navegador + testes de `parsePropertyForm` atualizados.

## Fase A — Taxonomias criáveis (híbrido)

### Modelo de dados
- Coleções Firestore novas: `categories` e `regions`. Começam vazias; recebem só criações do corretor. **Nada é migrado** dos seeds.
- `Category` já é simples (`OrderedEntity`: id/slug/name/order/active) — serve como está.
- `Region` (`src/types/region.ts`): tornar **opcionais** os campos ricos (`shortName`, `description`, `href`, `city`, `state`, `image`, `stats`). Seeds continuam preenchendo tudo; regiões novas só têm `name`/`slug`/`order`/`active`.

### Leitura unificada
Um helper puro faz o merge `seed ∪ Firestore` e a resolução por slug, com de-duplicação por slug (seed tem precedência). Duas variantes de acesso, no padrão do projeto:
- `categories.public.ts` / `regions.public.ts` — `import 'server-only'`, lê a coleção via `adminDb` e mescla com o seed. Usadas nas leituras públicas SSR e nas páginas admin (server components).
- `categories.admin.ts` / `regions.admin.ts` — client SDK. `listAll*()` (seed ∪ Firestore) para os selects e `createCategory(name)`/`createRegion(name)` que fazem slugify, checam se o slug já existe (seed ou Firestore) e, se existir, **reutilizam** em vez de duplicar; senão gravam a taxonomia leve.

### Pontos que resolvem taxonomia por slug (precisam usar a leitura unificada)
- `src/lib/repositories/properties.mappers.ts` — `toPublicProperty` deixa de chamar `getRegionBySlug`/`getPropertyCategoryBySlug` direto e passa a **receber os lookups** (mapas slug→nome) por parâmetro.
- `src/lib/repositories/properties.public.ts` — carrega categorias+regiões (seed ∪ Firestore) uma vez por request e injeta no mapper.
- `src/components/listing/data.ts` — `mapProperty`/`mapDevelopment` recebem o lookup de região por parâmetro (hoje `mapDevelopment` chama `getRegionBySlug` síncrono).
- `src/app/busca/page.tsx` e demais páginas públicas que chamam `mapProperty`/`mapDevelopment` — carregam o lookup e repassam.
- `src/components/hero/SearchBar.tsx` e `src/domain/taxonomies.ts` — auditar e apontar para a leitura unificada onde resolvem slug.

### Criação inline no formulário
No `PropertyForm`, ao lado dos selects de categoria e região, um campo "ou criar nova: [texto]". Se preenchido no submit, o form chama `createCategory`/`createRegion` (client SDK) antes de salvar o imóvel, obtém o slug e usa em `categoryId`/`regionId`. Sem tela de gestão de taxonomias agora.

### Páginas admin afetadas (viram `async` + leitura unificada)
`src/app/admin/imoveis/novo/page.tsx`, `imoveis/[id]/editar/page.tsx`, e as equivalentes de lançamentos (`lancamentos/novo`, `lancamentos/[id]/editar`) — hoje são server components síncronos que chamam `listPropertyCategories()`/`listRegions()`. Passam a `async` usando `*.public.ts`.

### Rules
Adicionar `categories` e `regions` às `firestore.rules` (escrita autenticada; leitura pública é via Admin SDK, que ignora rules).

## Fase B — Campos opcionais — DESCARTADA

> Não implementada. Decisão de 2026-07-01: os campos do imóvel permanecem obrigatórios. O texto abaixo fica só como registro do que fora planejado.

### Validação (`src/domain/property-form.ts`)
`parsePropertyForm` passa a exigir apenas `title`, `categoryId`, `regionId`. Removida a obrigatoriedade de `code`, `description`, `city`, `neighborhood`, `addressPublic`, `price`, `bedrooms`, `bathrooms`, `areaPrivate`. Campos vazios viram `undefined` (números) ou string vazia→`undefined`. `priceVisible` continua cobrindo "sob consulta"; sem preço informado, o imóvel sai como sem valor.

### Tipos (`src/types/property.ts`)
Em `CreatePropertyInput` e `CrmProperty`, tornar opcionais: `code?`, `description?`, `city?`, `neighborhood?`, `addressPublic?`, `price?` (number), `bedrooms?`, `bathrooms?`, `areaPrivate?`. `buildCrmPropertyFromInput` e `propertyToFormState` ajustados para os opcionais. O `whatsappMessage` default (que usa `code`) passa a omitir o código quando ausente. O slug já cai para o título quando falta código.

### Público tolera ausências
`PublicProperty` reflete os opcionais. Auditar e ajustar os consumidores para esconder specs/preço vazios em vez de exibir "0":
- `src/components/listing/data.ts` — `mapProperty` já usa `> 0`; garantir fallback `?? 0` em `bedroomsValue`/`priceValue`/`areaValue` para não gerar `NaN` na ordenação.
- `src/components/property/PropertyCard.tsx`, `src/components/listing/ListingResults.tsx`, `src/components/home/OpportunitiesSection.tsx`, `src/components/home/InteractiveMap.tsx` — esconder campos ausentes.
- `src/app/page.tsx` (`buildSpecs`) — já checa `if (p.bedrooms)`; confirmar cobertura de `parkingSpaces`/`areaPrivate`.
- `src/app/imovel/[slug]/page.tsx` — página de detalhe: ocultar linhas de spec/endereço/preço sem valor.
- Filtro `minBedrooms`/`quartos` ignora imóveis sem dormitórios informados.

### Testes
Atualizar `src/domain/property-form.test.ts` para os novos mínimos: aceita imóvel só com título+categoria+região; campos numéricos ausentes viram `undefined`; não acusa mais obrigatoriedade dos campos relaxados.

## Validação (a cada fase)
Manual no navegador (criar categoria/região no cadastro; salvar imóvel só com os 3 campos; ver no site sem quebrar) + `npx vitest run && npx tsc --noEmit && npm run build`.

## Fora de escopo
- Tela de gestão de taxonomias (editar/renomear/desativar, preencher campos ricos da região criada).
- Redesign visual do formulário de imóvel (mencionado pelo Gustavo como trabalho futuro).
- Migração dos seeds de taxonomia para o Firestore (o híbrido mantém os seeds).
