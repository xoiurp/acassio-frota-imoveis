# Fase A2 — Criação de taxonomias no admin (Implementation Plan)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Permitir que o corretor crie categorias e regiões (só o nome) direto no formulário de imóvel/lançamento; a taxonomia é persistida no Firestore e usada no cadastro, e o público (já preparado na Fase A1) exibe corretamente.

**Architecture:** Repositórios `*.admin.ts` (client SDK) expõem `listAll*` (seed ∪ Firestore) e `create*(name)` (slugify + reuso se já existe). Um componente `AdminCreatableSelect` combina um `<select>` com um fluxo "criar nova". Os formulários (`PropertyForm`/`DevelopmentForm`) passam a carregar as taxonomias no cliente e a criar inline, deixando de receber `categoryOptions`/`regionOptions` por props.

**Tech Stack:** Next.js 16 (client components), firebase/firestore (client SDK), React 19, TypeScript.

**Spec:** `docs/superpowers/specs/2026-07-01-cadastro-imovel-flexivel-design.md` (Fase A)

**Depende de:** Fase A1 (leitura pública unificada, `mergeTaxonomies`, `slugify`, coleções `categories`/`regions` + rules) — já concluída.

---

## Task 1: Repositórios admin de taxonomia (client SDK)

`listAll*` para os selects e `create*(name)` que gera slug, reutiliza se já existir (seed ou Firestore) e senão grava a taxonomia leve.

**Files:**
- Create: `src/lib/repositories/regions.admin.ts`
- Create: `src/lib/repositories/categories.admin.ts`

- [ ] **Step 1: Criar `regions.admin.ts`**

```ts
import { collection, doc, getDocs, setDoc } from 'firebase/firestore'
import { db } from '@/lib/firebase'
import { REGIONS } from '@/domain/taxonomies'
import { mergeTaxonomies } from '@/domain/taxonomy-merge'
import { slugify } from './mock-persist'
import type { Region } from '@/types/region'

const COLLECTION = 'regions'

async function fetchDocs(): Promise<Region[]> {
  const snap = await getDocs(collection(db, COLLECTION))
  return snap.docs.map((d) => ({ ...(d.data() as Omit<Region, 'id'>), id: d.id }))
}

export async function listAllRegions(): Promise<Region[]> {
  return mergeTaxonomies(REGIONS, await fetchDocs())
}

/** Cria uma região leve (só nome). Reutiliza se o slug já existe (seed ou Firestore). */
export async function createRegion(name: string): Promise<Region> {
  const slug = slugify(name)
  const existing = (await listAllRegions()).find((r) => r.slug === slug)
  if (existing) return existing
  const region: Region = { id: slug, slug, name: name.trim(), order: 900, active: true }
  const { id: _id, ...data } = region
  await setDoc(doc(db, COLLECTION, slug), data)
  return region
}
```

- [ ] **Step 2: Criar `categories.admin.ts`**

```ts
import { collection, doc, getDocs, setDoc } from 'firebase/firestore'
import { db } from '@/lib/firebase'
import { PROPERTY_CATEGORIES } from '@/domain/taxonomies'
import { mergeTaxonomies } from '@/domain/taxonomy-merge'
import { slugify } from './mock-persist'
import type { PropertyCategory } from '@/types/category'

const COLLECTION = 'categories'

async function fetchDocs(): Promise<PropertyCategory[]> {
  const snap = await getDocs(collection(db, COLLECTION))
  return snap.docs.map((d) => ({ ...(d.data() as Omit<PropertyCategory, 'id'>), id: d.id }))
}

export async function listAllCategories(): Promise<PropertyCategory[]> {
  return mergeTaxonomies(PROPERTY_CATEGORIES, await fetchDocs())
}

/** Cria uma categoria leve (só nome). Reutiliza se o slug já existe. */
export async function createCategory(name: string): Promise<PropertyCategory> {
  const slug = slugify(name)
  const existing = (await listAllCategories()).find((c) => c.slug === slug)
  if (existing) return existing
  const category: PropertyCategory = { id: slug, slug, name: name.trim(), order: 900, active: true }
  const { id: _id, ...data } = category
  await setDoc(doc(db, COLLECTION, slug), data)
  return category
}
```

- [ ] **Step 3: Verificar tipos**

Run: `npx tsc --noEmit`
Expected: sem erros. (`slugify` vem de `./mock-persist`; `REGIONS`/`PROPERTY_CATEGORIES` de `@/domain/taxonomies`; `db` de `@/lib/firebase`.)

- [ ] **Step 4: Commit**

```bash
git add src/lib/repositories/regions.admin.ts src/lib/repositories/categories.admin.ts
git commit -m "feat(taxonomy): repositorios admin (client) listAll + create"
```

---

## Task 2: Componente `AdminCreatableSelect`

Um `<select>` com um botão "+ Criar nova" que revela um campo de texto; ao confirmar, chama `onCreate` (que grava e devolve a opção), seleciona a nova opção e volta ao select.

**Files:**
- Create: `src/components/admin/form/AdminCreatableSelect.tsx`

- [ ] **Step 1: Criar o componente**

```tsx
'use client'

import { useState } from 'react'
import { AdminSelect, AdminTextField, type AdminSelectOption } from './AdminFormFields'

type Props = {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
  options: AdminSelectOption[]
  onCreate: (name: string) => Promise<AdminSelectOption>
  required?: boolean
  error?: string
}

export function AdminCreatableSelect({
  id,
  label,
  value,
  onChange,
  options,
  onCreate,
  required,
  error,
}: Props) {
  const [creating, setCreating] = useState(false)
  const [name, setName] = useState('')
  const [busy, setBusy] = useState(false)
  const [createError, setCreateError] = useState<string | null>(null)

  async function handleCreate() {
    const trimmed = name.trim()
    if (!trimmed) return
    setBusy(true)
    setCreateError(null)
    try {
      const opt = await onCreate(trimmed)
      onChange(opt.value)
      setCreating(false)
      setName('')
    } catch {
      setCreateError('Não foi possível criar. Tente novamente.')
    } finally {
      setBusy(false)
    }
  }

  if (creating) {
    return (
      <div className="space-y-2">
        <AdminTextField
          id={`${id}-new`}
          label={`Nova ${label.toLowerCase()}`}
          value={name}
          onChange={setName}
          placeholder="Digite o nome"
        />
        {createError ? <p className="font-body text-xs text-red-600">{createError}</p> : null}
        <div className="flex gap-2">
          <button
            type="button"
            onClick={handleCreate}
            disabled={busy}
            className="rounded-[var(--radius-md)] bg-[var(--color-smolka-primary)] px-3 py-1.5 font-body text-xs text-white disabled:opacity-50"
          >
            {busy ? 'Criando…' : 'Criar e selecionar'}
          </button>
          <button
            type="button"
            onClick={() => {
              setCreating(false)
              setName('')
              setCreateError(null)
            }}
            className="rounded-[var(--radius-md)] border border-[var(--color-smolka-border)] px-3 py-1.5 font-body text-xs text-[var(--color-smolka-text-muted)]"
          >
            Cancelar
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-1.5">
      <AdminSelect
        id={id}
        label={label}
        value={value}
        onChange={onChange}
        options={options}
        required={required}
        error={error}
      />
      <button
        type="button"
        onClick={() => setCreating(true)}
        className="font-body text-xs text-[var(--color-smolka-accent)] hover:underline"
      >
        + Criar nova {label.toLowerCase()}
      </button>
    </div>
  )
}
```

- [ ] **Step 2: Verificar tipos**

Run: `npx tsc --noEmit`
Expected: sem erros.

- [ ] **Step 3: Commit**

```bash
git add src/components/admin/form/AdminCreatableSelect.tsx
git commit -m "feat(admin): AdminCreatableSelect (select + criar nova taxonomia)"
```

---

## Task 3: `PropertyForm` auto-suficiente + criação inline

O form passa a carregar categorias/regiões no cliente e a criar inline. Deixa de receber `categoryOptions`/`regionOptions` por props; as páginas novo/editar param de calcular/passar.

**Files:**
- Modify: `src/components/admin/PropertyForm.tsx`
- Modify: `src/app/admin/imoveis/novo/page.tsx`
- Modify: `src/app/admin/imoveis/[id]/editar/page.tsx`

- [ ] **Step 1: `PropertyForm` — imports e props**

Em `src/components/admin/PropertyForm.tsx`:
(1a) No import de `AdminFormFields`, remover `AdminSelect` da lista se não for mais usado em outro lugar do arquivo — ATENÇÃO: `AdminSelect` ainda é usado para Status e Finalidade, então **mantenha** `AdminSelect`. Apenas garanta que `type AdminSelectOption` continua importado.
(1b) Adicionar os imports novos logo após o import de `AdminImageUpload`:

```tsx
import { AdminCreatableSelect } from '@/components/admin/form/AdminCreatableSelect'
import { useEffect } from 'react'
import { listAllCategories, createCategory } from '@/lib/repositories/categories.admin'
import { listAllRegions, createRegion } from '@/lib/repositories/regions.admin'
```

(Obs.: o arquivo já importa `useState` de `'react'`; adicione `useEffect` ao mesmo import existente em vez de duplicar — `import { useState, useEffect } from 'react'`. Não deixe dois imports de `react`.)

(1c) Remover `categoryOptions` e `regionOptions` do tipo `PropertyFormProps` e da desestruturação dos parâmetros.

- [ ] **Step 2: `PropertyForm` — estado das opções + carregamento**

Logo após a linha `const [submitError, setSubmitError] = useState<string | null>(null)`, adicionar:

```tsx
  const [categoryOptions, setCategoryOptions] = useState<AdminSelectOption[]>([])
  const [regionOptions, setRegionOptions] = useState<AdminSelectOption[]>([])

  useEffect(() => {
    listAllCategories().then((cs) =>
      setCategoryOptions(cs.map((c) => ({ value: c.slug, label: c.name }))),
    )
    listAllRegions().then((rs) =>
      setRegionOptions(rs.map((r) => ({ value: r.slug, label: r.name }))),
    )
  }, [])

  async function handleCreateCategory(name: string): Promise<AdminSelectOption> {
    const c = await createCategory(name)
    const opt = { value: c.slug, label: c.name }
    setCategoryOptions((prev) => (prev.some((o) => o.value === opt.value) ? prev : [...prev, opt]))
    return opt
  }

  async function handleCreateRegion(name: string): Promise<AdminSelectOption> {
    const r = await createRegion(name)
    const opt = { value: r.slug, label: r.name }
    setRegionOptions((prev) => (prev.some((o) => o.value === opt.value) ? prev : [...prev, opt]))
    return opt
  }
```

- [ ] **Step 3: `PropertyForm` — trocar os selects de categoria e região**

Substituir o `<AdminSelect id="categoryId" ... />` inteiro por:

```tsx
        <AdminCreatableSelect
          id="categoryId"
          label="Categoria"
          value={state.categoryId}
          onChange={(value) => update('categoryId', value)}
          options={categoryOptions}
          onCreate={handleCreateCategory}
          required
          error={errors.categoryId}
        />
```

E o `<AdminSelect id="regionId" ... />` inteiro por:

```tsx
        <AdminCreatableSelect
          id="regionId"
          label="Região"
          value={state.regionId}
          onChange={(value) => update('regionId', value)}
          options={regionOptions}
          onCreate={handleCreateRegion}
          required
          error={errors.regionId}
        />
```

- [ ] **Step 4: Página `imoveis/novo` — parar de passar options**

Substituir o conteúdo de `src/app/admin/imoveis/novo/page.tsx` por:

```tsx
import { AdminPageHeader } from '@/components/admin/AdminPageHeader'
import { PropertyForm } from '@/components/admin/PropertyForm'

export default function NewPropertyPage() {
  return (
    <>
      <AdminPageHeader
        eyebrow="/ Catálogo / Imóveis"
        title="Novo imóvel"
        description="Cadastre um novo imóvel."
      />
      <PropertyForm mode="create" />
    </>
  )
}
```

- [ ] **Step 5: Página `imoveis/[id]/editar` — parar de passar options**

Em `src/app/admin/imoveis/[id]/editar/page.tsx`:
- Remover os imports `listPropertyCategories` e `listRegions`.
- Remover as linhas `const categoryOptions = ...` e `const regionOptions = ...`.
- No JSX `<PropertyForm ... />`, remover as props `categoryOptions={categoryOptions}` e `regionOptions={regionOptions}`.

- [ ] **Step 6: Verificar tipos + build**

Run: `npx tsc --noEmit`
Expected: sem erros. Se acusar `categoryOptions`/`regionOptions` faltando em algum lugar, é porque uma das páginas ainda passa/lê — corrija conforme os steps 4-5.

- [ ] **Step 7: Commit**

```bash
git add src/components/admin/PropertyForm.tsx src/app/admin/imoveis/novo/page.tsx "src/app/admin/imoveis/[id]/editar/page.tsx"
git commit -m "feat(admin): PropertyForm carrega taxonomias e cria categoria/regiao inline"
```

---

## Task 4: `DevelopmentForm` auto-suficiente + criação inline (região)

Mesmo padrão da Task 3, mas o lançamento só usa **região**.

**Files:**
- Modify: `src/components/admin/DevelopmentForm.tsx`
- Modify: `src/app/admin/lancamentos/novo/page.tsx`
- Modify: `src/app/admin/lancamentos/[id]/editar/page.tsx`

- [ ] **Step 1: `DevelopmentForm` — imports e props**

Em `src/components/admin/DevelopmentForm.tsx`:
(1a) Trocar `import { useState } from 'react'` por `import { useState, useEffect } from 'react'`.
(1b) Adicionar após o import de `AdminImageUpload`:

```tsx
import { AdminCreatableSelect } from '@/components/admin/form/AdminCreatableSelect'
import { listAllRegions, createRegion } from '@/lib/repositories/regions.admin'
```

(1c) Manter `type AdminSelectOption` no import de `AdminFormFields` (ainda usado no estado). Remover `regionOptions` do tipo `DevelopmentFormProps` e da desestruturação.

- [ ] **Step 2: `DevelopmentForm` — estado + carregamento**

Após `const [submitError, setSubmitError] = useState<string | null>(null)`, adicionar:

```tsx
  const [regionOptions, setRegionOptions] = useState<AdminSelectOption[]>([])

  useEffect(() => {
    listAllRegions().then((rs) =>
      setRegionOptions(rs.map((r) => ({ value: r.slug, label: r.name }))),
    )
  }, [])

  async function handleCreateRegion(name: string): Promise<AdminSelectOption> {
    const r = await createRegion(name)
    const opt = { value: r.slug, label: r.name }
    setRegionOptions((prev) => (prev.some((o) => o.value === opt.value) ? prev : [...prev, opt]))
    return opt
  }
```

- [ ] **Step 3: `DevelopmentForm` — trocar o select de região**

Localizar o `<AdminSelect ... />` que usa `regionOptions` (campo Região) e substituí-lo inteiro por:

```tsx
        <AdminCreatableSelect
          id="regionId"
          label="Região"
          value={state.regionId}
          onChange={(value) => update('regionId', value)}
          options={regionOptions}
          onCreate={handleCreateRegion}
          required
          error={errors.regionId}
        />
```

(Se após isso `AdminSelect` não for mais usado em `DevelopmentForm.tsx`, remova-o do import de `AdminFormFields`. Se ainda for usado noutro campo, mantenha.)

- [ ] **Step 4: Página `lancamentos/novo`**

Substituir o conteúdo de `src/app/admin/lancamentos/novo/page.tsx` por:

```tsx
import { AdminPageHeader } from '@/components/admin/AdminPageHeader'
import { DevelopmentForm } from '@/components/admin/DevelopmentForm'

export default function NewDevelopmentPage() {
  return (
    <>
      <AdminPageHeader
        eyebrow="/ Empreendimentos / Lançamentos"
        title="Novo lançamento"
        description="Cadastre um novo lançamento."
      />
      <DevelopmentForm mode="create" />
    </>
  )
}
```

- [ ] **Step 5: Página `lancamentos/[id]/editar`**

Em `src/app/admin/lancamentos/[id]/editar/page.tsx`:
- Remover o import `listRegions`.
- Remover a linha `const regionOptions = ...`.
- No JSX `<DevelopmentForm ... />`, remover a prop `regionOptions={regionOptions}`.

- [ ] **Step 6: Verificar tipos**

Run: `npx tsc --noEmit`
Expected: sem erros.

- [ ] **Step 7: Commit**

```bash
git add src/components/admin/DevelopmentForm.tsx src/app/admin/lancamentos/novo/page.tsx "src/app/admin/lancamentos/[id]/editar/page.tsx"
git commit -m "feat(admin): DevelopmentForm carrega regioes e cria inline"
```

---

## Task 5: Detalhe do lançamento resolve região via leitura unificada

`src/app/lancamento/[slug]/page.tsx` (server, `force-dynamic`) ainda resolve a região com `getRegionBySlug` (seed). Migrar para `buildRegionNameLookup` (seed ∪ Firestore) para que um lançamento com região criada mostre o nome certo.

**Files:**
- Modify: `src/app/lancamento/[slug]/page.tsx`

- [ ] **Step 1: Trocar a fonte da resolução de região**

Em `src/app/lancamento/[slug]/page.tsx`:
(1a) Remover a linha `import { getRegionBySlug } from '@/lib/repositories/regions.repository'` (linha 22).
(1b) Adicionar (junto aos outros imports de repositório): `import { buildRegionNameLookup } from '@/lib/repositories/regions.public'`.
(1c) Substituir a linha 74:

```tsx
  const regionName = getRegionBySlug(development.regionId)?.name
```

por:

```tsx
  const regionLookup = await buildRegionNameLookup()
  const regionName = regionLookup.get(development.regionId)
```

(As linhas seguintes que usam `regionName` no `location` continuam iguais.)

- [ ] **Step 2: Verificar tipos + build**

Run: `npx tsc --noEmit && npm run build`
Expected: sem erros; `/lancamento/[slug]` continua como rota dinâmica.

- [ ] **Step 3: Commit**

```bash
git add "src/app/lancamento/[slug]/page.tsx"
git commit -m "refactor(public): detalhe de lancamento resolve regiao via lookup unificado"
```

---

## Task 6: Validação manual end-to-end

Requer login no admin (browser). Executor: peça ao operador humano para conduzir os passos de UI.

- [ ] **Step 1: Suite + tipos + build**

Run: `npx vitest run && npx tsc --noEmit && npm run build`
Expected: verde em tudo.

- [ ] **Step 2: Criar taxonomia no cadastro (navegador)**

Com `npm run dev` e logado no admin:
1. `/admin/imoveis/novo` → em "Categoria", clicar "+ Criar nova categoria", digitar um nome novo (ex.: "Studio"), "Criar e selecionar" → o select passa a mostrar "Studio" selecionado.
2. Em "Região", "+ Criar nova região", digitar "Praia Mole", criar.
3. Preencher o mínimo restante (título; os demais campos podem ficar como estão), `status = published`, salvar.
4. Confirmar no Firebase console (coleções `categories`/`regions`) que os docs `studio`/`praia-mole` foram criados.

- [ ] **Step 3: Ver no público**

Abrir `/busca` e confirmar que o imóvel novo aparece com a categoria "Studio" e a região "Praia Mole" (resolvidas pela leitura unificada da Fase A1).

- [ ] **Step 4: Reuso de slug**

Criar de novo uma categoria com o mesmo nome ("Studio") em outro imóvel → deve reutilizar o slug `studio` (sem duplicar doc). Confirmar que não há doc duplicado.

- [ ] **Step 5: Limpeza (opcional)**

Remover o imóvel e as taxonomias de teste pelo admin/console se não quiser mantê-los (são dados reais no Firestore).

---

## Notas de escopo
- **Fase B (plano à parte):** tornar os campos do imóvel opcionais (mínimo título+categoria+região).
- `SearchBar` do hero e dropdowns de filtro da `/busca` seguem curados/seed — expandir para incluir regiões criadas fica para depois.
- Sem tela de gestão de taxonomias (editar/renomear/desativar; preencher campos ricos da região) — fica para o ajuste futuro do formulário.
