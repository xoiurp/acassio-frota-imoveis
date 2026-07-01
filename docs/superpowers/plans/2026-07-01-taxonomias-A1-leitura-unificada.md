# Fase A1 — Leitura unificada de taxonomias no público (Implementation Plan)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Fazer o site público resolver categorias/regiões a partir de `seed ∪ Firestore`, para que imóveis/lançamentos classificados com taxonomias criadas pelo corretor (Fase A2) apareçam e exibam o nome certo — sem quebrar nada enquanto o Firestore estiver vazio.

**Architecture:** Um helper puro mescla seed + docs do Firestore (dedup por slug, seed precede). Leituras públicas (`server-only`, Admin SDK) expõem `listAll*` e mapas de resolução `slug→nome`. `toPublicProperty` e `mapDevelopment` deixam de ler o seed direto e passam a receber esses lookups. Com o Firestore vazio o resultado é idêntico ao atual.

**Tech Stack:** Next.js 16 (server components), firebase-admin, Vitest, TypeScript.

**Spec:** `docs/superpowers/specs/2026-07-01-cadastro-imovel-flexivel-design.md` (Fase A)

**Escopo fora deste plano:** criação de taxonomia e uso no formulário (Fase A2); o `SearchBar` do hero (opções curadas por slug fixo — segue lendo o seed); dropdowns de filtro da `/busca` (derivar regiões criadas fica para A2/futuro).

---

## Task 1: `Region` com campos ricos opcionais

Uma região "leve" (criada na A2) só terá `id/slug/name/order/active`. Tornar opcionais os campos usados apenas pelas páginas de região curadas. Os seeds continuam preenchendo tudo, então nada quebra.

**Files:**
- Modify: `src/types/region.ts`

- [ ] **Step 1: Tornar os campos ricos opcionais**

Substituir o conteúdo de `src/types/region.ts` por:

```ts
import type { OrderedEntity, SeoFields } from './common'

export type Region = OrderedEntity & {
  shortName?: string
  description?: string
  href?: string
  city?: string
  state?: string
  image?: string
  stats?: {
    minPrice: string
    avgM2: string
  }
  seo?: SeoFields
}
```

- [ ] **Step 2: Verificar tipos**

Run: `npx tsc --noEmit`
Expected: sem erros. (Os seeds preenchem todos os campos; consumidores que leem `region.image` etc. continuam recebendo valores dos seeds.) Se algum consumidor acusar erro por acesso a campo agora opcional, reporte — provavelmente é uma página `/regioes/*` que lê o seed diretamente e não deve quebrar; nesse caso o acesso é seguro porque vem do seed.

- [ ] **Step 3: Commit**

```bash
git add src/types/region.ts
git commit -m "refactor(region): campos ricos opcionais p/ permitir regiao leve"
```

---

## Task 2: Helper puro `mergeTaxonomies`

Mescla seed + extras do Firestore: dedup por slug (seed tem precedência), mantém só ativos, ordena por `order`.

**Files:**
- Create: `src/domain/taxonomy-merge.ts`
- Test: `src/domain/taxonomy-merge.test.ts`

- [ ] **Step 1: Escrever o teste que falha**

Criar `src/domain/taxonomy-merge.test.ts`:

```ts
import { describe, it, expect } from 'vitest'
import { mergeTaxonomies } from './taxonomy-merge'

type T = { slug: string; name: string; order: number; active: boolean }

const seed: T[] = [
  { slug: 'a', name: 'A seed', order: 1, active: true },
  { slug: 'b', name: 'B seed', order: 2, active: true },
]

describe('mergeTaxonomies', () => {
  it('inclui extras do Firestore ordenados', () => {
    const extra: T[] = [{ slug: 'c', name: 'C', order: 3, active: true }]
    expect(mergeTaxonomies(seed, extra).map((t) => t.slug)).toEqual(['a', 'b', 'c'])
  })

  it('seed tem precedência em colisão de slug', () => {
    const extra: T[] = [{ slug: 'a', name: 'A firestore', order: 9, active: true }]
    const a = mergeTaxonomies(seed, extra).find((t) => t.slug === 'a')
    expect(a?.name).toBe('A seed')
  })

  it('remove inativos', () => {
    const extra: T[] = [{ slug: 'z', name: 'Z', order: 5, active: false }]
    expect(mergeTaxonomies(seed, extra).some((t) => t.slug === 'z')).toBe(false)
  })
})
```

- [ ] **Step 2: Rodar e ver falhar**

Run: `npx vitest run src/domain/taxonomy-merge.test.ts`
Expected: FAIL (módulo não existe).

- [ ] **Step 3: Implementar**

Criar `src/domain/taxonomy-merge.ts`:

```ts
/**
 * Mescla taxonomia seed (código) com extras (Firestore): dedup por slug com o
 * seed tendo precedência, mantém só ativos e ordena por `order`.
 */
export function mergeTaxonomies<T extends { slug: string; order: number; active: boolean }>(
  seed: T[],
  extra: T[],
): T[] {
  const bySlug = new Map<string, T>()
  for (const item of extra) bySlug.set(item.slug, item)
  for (const item of seed) bySlug.set(item.slug, item) // seed sobrescreve extra
  return [...bySlug.values()].filter((i) => i.active).sort((a, b) => a.order - b.order)
}
```

- [ ] **Step 4: Rodar e ver passar**

Run: `npx vitest run src/domain/taxonomy-merge.test.ts`
Expected: PASS (3 testes).

- [ ] **Step 5: Commit**

```bash
git add src/domain/taxonomy-merge.ts src/domain/taxonomy-merge.test.ts
git commit -m "feat(taxonomy): helper puro mergeTaxonomies (seed uniao Firestore)"
```

---

## Task 3: Leitura pública unificada (`*.public.ts`)

Server-only. `listAll*` para listagens de UI; `build*NameLookup` para resolver `slug→nome` (sem filtrar ativos, pois um imóvel pode referenciar taxonomia inativa e ainda precisa do nome).

**Files:**
- Create: `src/lib/repositories/regions.public.ts`
- Create: `src/lib/repositories/categories.public.ts`

- [ ] **Step 1: Criar `regions.public.ts`**

```ts
import 'server-only'
import { adminDb } from '@/lib/firebase/admin'
import { REGIONS } from '@/domain/taxonomies'
import { mergeTaxonomies } from '@/domain/taxonomy-merge'
import type { Region } from '@/types/region'

async function fetchRegionDocs(): Promise<Region[]> {
  const snap = await adminDb.collection('regions').get()
  return snap.docs.map((d) => ({ ...(d.data() as Omit<Region, 'id'>), id: d.id }))
}

/** Lista para UI: seed ∪ Firestore, só ativos, ordenada. */
export async function listAllRegions(): Promise<Region[]> {
  return mergeTaxonomies(REGIONS, await fetchRegionDocs())
}

/** Mapa slug→nome incluindo inativos (para resolver o nome de qualquer imóvel). */
export async function buildRegionNameLookup(): Promise<Map<string, string>> {
  const map = new Map<string, string>()
  for (const r of REGIONS) map.set(r.slug, r.name)
  for (const r of await fetchRegionDocs()) map.set(r.slug, r.name)
  return map
}
```

- [ ] **Step 2: Criar `categories.public.ts`**

```ts
import 'server-only'
import { adminDb } from '@/lib/firebase/admin'
import { PROPERTY_CATEGORIES } from '@/domain/taxonomies'
import { mergeTaxonomies } from '@/domain/taxonomy-merge'
import type { PropertyCategory } from '@/types/category'

async function fetchCategoryDocs(): Promise<PropertyCategory[]> {
  const snap = await adminDb.collection('categories').get()
  return snap.docs.map((d) => ({ ...(d.data() as Omit<PropertyCategory, 'id'>), id: d.id }))
}

export async function listAllCategories(): Promise<PropertyCategory[]> {
  return mergeTaxonomies(PROPERTY_CATEGORIES, await fetchCategoryDocs())
}

export async function buildCategoryNameLookup(): Promise<Map<string, string>> {
  const map = new Map<string, string>()
  for (const c of PROPERTY_CATEGORIES) map.set(c.slug, c.name)
  for (const c of await fetchCategoryDocs()) map.set(c.slug, c.name)
  return map
}
```

- [ ] **Step 3: Verificar tipos**

Run: `npx tsc --noEmit`
Expected: sem erros.

- [ ] **Step 4: Commit**

```bash
git add src/lib/repositories/regions.public.ts src/lib/repositories/categories.public.ts
git commit -m "feat(taxonomy): leitura publica unificada seed+Firestore (regions/categories)"
```

---

## Task 4: `toPublicProperty` recebe lookups

Hoje o mapper chama `getRegionBySlug`/`getPropertyCategoryBySlug` (seed). Passa a receber os mapas `slug→nome`. `properties.public.ts` os constrói uma vez por request e injeta.

**Files:**
- Modify: `src/lib/repositories/properties.mappers.ts`
- Modify: `src/lib/repositories/properties.public.ts`
- Test: `src/lib/repositories/properties.mappers.test.ts`

- [ ] **Step 1: Escrever o teste que falha**

Criar `src/lib/repositories/properties.mappers.test.ts`:

```ts
import { describe, it, expect } from 'vitest'
import { toPublicProperty } from './properties.mappers'
import type { CrmProperty } from '@/types/property'

const base: CrmProperty = {
  id: '1', slug: 'casa-x', code: '10', title: 'Casa X', description: 'd',
  status: 'published', purpose: 'sale', categoryId: 'casa', regionId: 'jurere',
  city: 'Floripa', neighborhood: 'Centro', addressPublic: 'Rua A',
  price: 100, priceVisible: true, bedrooms: 3, bathrooms: 2, areaPrivate: 120,
  amenities: [], images: [], featured: false, showcaseIds: [],
  createdAt: 'now', updatedAt: 'now',
}

const lookups = {
  regionName: new Map([['jurere', 'Jurerê']]),
  categoryName: new Map([['casa', 'Casa']]),
}

describe('toPublicProperty', () => {
  it('resolve nome via lookup', () => {
    const pub = toPublicProperty(base, lookups)
    expect(pub?.regionName).toBe('Jurerê')
    expect(pub?.categoryName).toBe('Casa')
  })

  it('oculta (null) quando taxonomia não resolve', () => {
    const pub = toPublicProperty({ ...base, regionId: 'fantasma' }, lookups)
    expect(pub).toBeNull()
  })

  it('oculta imóvel não publicado', () => {
    const pub = toPublicProperty({ ...base, status: 'draft' }, lookups)
    expect(pub).toBeNull()
  })
})
```

- [ ] **Step 2: Rodar e ver falhar**

Run: `npx vitest run src/lib/repositories/properties.mappers.test.ts`
Expected: FAIL (assinatura antiga de `toPublicProperty` não aceita lookups).

- [ ] **Step 3: Alterar `toPublicProperty`**

Em `src/lib/repositories/properties.mappers.ts`: remover os imports `getPropertyCategoryBySlug`/`getRegionBySlug` (linhas 1-2) e trocar a assinatura + resolução. Substituir o início da função (da linha `export function toPublicProperty(property: CrmProperty): PublicProperty | null {` até o `if (!region || !category) { ... return null }` inclusive) por:

```ts
export type TaxonomyLookups = {
  regionName: Map<string, string>
  categoryName: Map<string, string>
}

export function toPublicProperty(
  property: CrmProperty,
  lookups: TaxonomyLookups,
): PublicProperty | null {
  if (property.status !== 'published') return null

  const regionName = lookups.regionName.get(property.regionId)
  const categoryName = lookups.categoryName.get(property.categoryId)

  if (!regionName || !categoryName) {
    // ponytail: aviso operacional para o admin não "perder" imóveis sem saber.
    console.warn(
      `[public] imóvel ${property.id} (${property.slug}) oculto: ` +
        `${!regionName ? `região "${property.regionId}"` : `categoria "${property.categoryId}"`} ` +
        `não existe nas taxonomias.`,
    )
    return null
  }
```

Depois, no corpo do `return { ... }`, trocar as duas linhas que usavam os objetos resolvidos:
- `categoryName: category.name,` → `categoryName,`
- `regionName: region.name,` → `regionName,`

- [ ] **Step 4: Injetar os lookups em `properties.public.ts`**

Em `src/lib/repositories/properties.public.ts`, atualizar a importação e o `fetchPublished` para construir os lookups e passá-los ao mapper. Substituir as linhas de import do topo e a função `fetchPublished` por:

```ts
import 'server-only'
import { adminDb } from '@/lib/firebase/admin'
import { withId } from './firestore-mappers'
import { filterPublicProperties, toPublicProperty } from './properties.mappers'
import { buildRegionNameLookup } from './regions.public'
import { buildCategoryNameLookup } from './categories.public'
import type {
  CrmProperty,
  PublicProperty,
  PublicPropertyFilters,
} from '../../types/property'

export { filterPublicProperties }

async function fetchPublished(): Promise<PublicProperty[]> {
  const [snap, regionName, categoryName] = await Promise.all([
    adminDb.collection('properties').where('status', '==', 'published').get(),
    buildRegionNameLookup(),
    buildCategoryNameLookup(),
  ])
  return snap.docs
    .map((d) => withId(d.id, d.data() as Omit<CrmProperty, 'id'>))
    .map((p) => toPublicProperty(p, { regionName, categoryName }))
    .filter((p): p is PublicProperty => Boolean(p))
}
```

(O restante de `properties.public.ts` — `listPublicProperties`, `getPublicPropertyBySlug`, `listFeaturedProperties`, `listPropertiesByRegion` — não muda: todas passam por `fetchPublished`.)

- [ ] **Step 5: Rodar testes e tipos**

Run: `npx vitest run src/lib/repositories/properties.mappers.test.ts && npx tsc --noEmit`
Expected: 3 testes PASS; tsc sem erros.

- [ ] **Step 6: Commit**

```bash
git add src/lib/repositories/properties.mappers.ts src/lib/repositories/properties.public.ts src/lib/repositories/properties.mappers.test.ts
git commit -m "refactor(public): toPublicProperty resolve taxonomia via lookup injetado"
```

---

## Task 5: `mapDevelopment` e páginas públicas usam a leitura unificada

`mapDevelopment` (em `listing/data.ts`) ainda chama `getRegionBySlug` do seed. Passa a receber o lookup. `busca/page.tsx` e `home/page.tsx` (server components async) constroem o lookup / usam `listAll*`.

**Files:**
- Modify: `src/components/listing/data.ts`
- Modify: `src/app/busca/page.tsx`
- Modify: `src/app/page.tsx`

- [ ] **Step 1: `mapDevelopment` recebe o lookup**

Em `src/components/listing/data.ts`:
1. Remover a linha `import { getRegionBySlug } from '@/lib/repositories/regions.repository'`.
2. Trocar a assinatura e a resolução de região. Substituir a linha `export function mapDevelopment(d: Development): ListingItem {` por:

```ts
export function mapDevelopment(d: Development, regionName: Map<string, string>): ListingItem {
```

3. Dentro dela, trocar `const regionName = getRegionBySlug(d.regionId)?.name` por:

```ts
  const regionLabel = regionName.get(d.regionId)
```

e na linha do `loc`, trocar `regionName` por `regionLabel`:

```ts
  const loc = [d.neighborhood, d.city, regionLabel].filter(Boolean).join(', ')
```

- [ ] **Step 2: `busca/page.tsx` constrói e passa o lookup**

Em `src/app/busca/page.tsx`:
1. Adicionar o import: `import { buildRegionNameLookup } from '@/lib/repositories/regions.public'`.
2. Trocar o bloco que monta `items`. Substituir:

```ts
  const [properties, developments] = await Promise.all([
    listPublicProperties(),
    listPublicDevelopments(),
  ])

  const items = [...properties.map(mapProperty), ...developments.map(mapDevelopment)]
```

por:

```ts
  const [properties, developments, regionName] = await Promise.all([
    listPublicProperties(),
    listPublicDevelopments(),
    buildRegionNameLookup(),
  ])

  const items = [
    ...properties.map(mapProperty),
    ...developments.map((d) => mapDevelopment(d, regionName)),
  ]
```

- [ ] **Step 3: `home/page.tsx` usa `listAll*`**

Em `src/app/page.tsx`:
1. Trocar os imports das taxonomias:
   - `import { listPropertyCategories } from '@/lib/repositories/categories.repository'` → `import { listAllCategories } from '@/lib/repositories/categories.public'`
   - `import { listRegions } from '@/lib/repositories/regions.repository'` → `import { listAllRegions } from '@/lib/repositories/regions.public'`
2. Trocar as duas linhas dentro de `HomePage`:

```ts
  const categories = (await listAllCategories()).map((c) => ({ slug: c.slug, name: c.name }))
  const regions = (await listAllRegions()).map((r) => ({ slug: r.slug, name: r.name }))
```

- [ ] **Step 4: Verificar tipos, testes e build**

Run: `npx vitest run && npx tsc --noEmit`
Expected: todos os testes passam; sem erros de tipo. Se `tsc` acusar outro chamador de `mapDevelopment` (ex.: página de lançamentos), atualize-o para passar `await buildRegionNameLookup()` como 2º argumento (mesmo padrão do Step 2) e reporte o arquivo tocado.

- [ ] **Step 5: Commit**

```bash
git add src/components/listing/data.ts src/app/busca/page.tsx src/app/page.tsx
git commit -m "refactor(public): mapDevelopment e paginas usam lookup unificado de regiao"
```

---

## Task 6: Rules do Firestore para `categories`/`regions`

As coleções serão escritas na Fase A2 (admin autenticado) e lidas via Admin SDK. Adicionar as regras já agora.

**Files:**
- Modify: `firestore.rules`

- [ ] **Step 1: Adicionar as coleções**

Em `firestore.rules`, dentro do bloco `match /databases/{database}/documents {`, junto das demais coleções, acrescentar:

```
    match /categories/{doc}    { allow read, write: if isAdmin(); }
    match /regions/{doc}       { allow read, write: if isAdmin(); }
```

- [ ] **Step 2: Commit**

```bash
git add firestore.rules
git commit -m "chore(rules): permite categories/regions no Firestore (admin)"
```

---

## Task 7: Validação end-to-end (com Firestore)

Confirma que (a) com Firestore vazio nada muda e (b) uma região criada no Firestore é resolvida no site.

- [ ] **Step 1: Suite + tipos + build**

Run: `npx vitest run && npx tsc --noEmit && npm run build`
Expected: verde em tudo; `/busca` e `/` continuam como rotas dinâmicas.

- [ ] **Step 2: Teste real de resolução (script temporário)**

Com o dev server rodando (`npm run dev`), criar `scripts/_tmp-taxo.ts`:

```ts
import { applicationDefault, getApps, initializeApp } from 'firebase-admin/app'
import { getFirestore } from 'firebase-admin/firestore'

const app = getApps().length ? getApps()[0] : initializeApp({ credential: applicationDefault() })
const db = getFirestore(app)

async function main() {
  // cria região de teste
  await db.collection('regions').doc('regiao-teste-a1').set({
    slug: 'regiao-teste-a1', name: 'Região Teste A1', order: 900, active: true,
  })
  // pega um imóvel publicado e o reaponta para a região de teste
  const snap = await db.collection('properties').where('status', '==', 'published').limit(1).get()
  if (snap.empty) { console.log('sem imóvel publicado para testar'); return }
  const doc = snap.docs[0]
  const originalRegion = doc.data().regionId
  await doc.ref.update({ regionId: 'regiao-teste-a1' })
  console.log(`imóvel ${doc.id}: regionId ${originalRegion} -> regiao-teste-a1`)
  console.log('Abra /busca e confirme que o imóvel aparece com a região "Região Teste A1".')
  console.log(`Para reverter: rode este script de novo com REVERT=${doc.id}:${originalRegion}`)
}
main().then(() => process.exit(0)).catch((e) => { console.error(e); process.exit(1) })
```

Run: `node --env-file=.env.local --import tsx scripts/_tmp-taxo.ts`

Abrir `http://localhost:3000/busca` e confirmar que o imóvel aparece com a região "Região Teste A1" (antes de A1 ele sumiria — o log da Task 4 confirmaria).

- [ ] **Step 3: Reverter o dado de teste**

Editar o imóvel de volta ao `regionId` original e apagar a região de teste (via console do Firebase ou ajustando o script), depois `rm -f scripts/_tmp-taxo.ts`. Confirmar que `git status` não lista o script.

---

## Notas de escopo

- **Fase A2 (próximo plano):** `regions.admin.ts`/`categories.admin.ts` (client SDK) com `listAll*` + `createRegion`/`createCategory`; `PropertyForm`/`DevelopmentForm` carregando taxonomias e criando inline; páginas admin deixando de passar `categoryOptions`/`regionOptions`. **Incluir aí** a migração de `src/app/lancamento/[slug]/page.tsx` (detalhe do lançamento), que ainda resolve a região via seed (`getRegionBySlug` do `regions.repository`) — inofensivo em A1 (Firestore vazio), mas precisa da leitura unificada quando houver regiões criadas.
- **Fase B (plano à parte):** tornar os campos do imóvel opcionais.
- `SearchBar` do hero e dropdowns de filtro da `/busca` seguem com opções curadas/seed — expandir para incluir regiões criadas fica para depois.
