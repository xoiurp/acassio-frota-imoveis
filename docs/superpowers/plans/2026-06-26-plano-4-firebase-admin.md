# Plano 4 — Firebase real (admin + público dinâmico) — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Conectar o `/admin` ao Firebase com persistência real (Auth + Firestore + Storage) e tornar o site público dinâmico (SSR lendo Firestore ao vivo), de modo que o cadastro do corretor reflita imediatamente no site.

**Architecture:** Sai o `output: 'export'` → app Next com runtime server (Firebase App Hosting). Páginas públicas são server components lendo Firestore via `firebase-admin` (confiável, ao vivo). O `/admin` roda no client com o SDK client + Auth, protegido por Firestore Rules. Repositórios separados por audiência: `*.mappers.ts` (puro), `*.public.ts` (`server-only`, Admin SDK), `*.admin.ts` (client SDK).

**Tech Stack:** Next.js 16 (App Router, SSR), React 19, `firebase` (client SDK), `firebase-admin` (server), Firestore, Firebase Storage, Firebase Auth (email/senha), Vitest.

**Spec de referência:** `docs/superpowers/specs/2026-06-26-plano-4-firebase-admin-design.md`

---

## Convenções deste plano

- **Projeto Firebase:** `acassiofrotaimoveis`. Config client já em `.env.local` / `src/lib/firebase.ts`.
- **Coleções Firestore:** `properties`, `developments`, `products`, `showcases`, `clients`, `opportunities`.
- **Timestamps:** strings ISO (mantém `TimestampLike = string`).
- **Doc id:** registros novos do admin usam id automático do Firestore; a migração de seeds preserva os ids do seed (`setDoc`). `slug` é sempre campo.
- **`ignoreUndefinedProperties: true`** nos dois SDKs — dispensa limpar `undefined` na mão.
- Cada commit roda `npx tsc --noEmit` antes; não commitar com erro de tipos.

---

## Fase 0 — Pré-requisitos

### Task 0.1: Consertar o runner de testes (vitest/rolldown)

**Files:** nenhum (ambiente).

- [ ] **Step 1: Rebuild do binding nativo**

Run: `npm rebuild rolldown`
Expected: termina sem erro.

- [ ] **Step 2: Confirmar que o vitest roda**

Run: `node_modules/.bin/vitest run`
Expected: a suíte existente roda (testes de `src/domain/*` passam). Se ainda falhar com `Cannot find module './rolldown-binding.win32-x64-msvc.node'`, rodar `npm install --force` e repetir.

- [ ] **Step 3: Sem commit** (mudança só de ambiente).

### Task 0.2: Branch de trabalho

**Files:** nenhum.

- [ ] **Step 1: Criar branch a partir de master**

Run: `git checkout -b feat/plano-4-firebase`
Expected: `Switched to a new branch 'feat/plano-4-firebase'`.

---

## Fase 1 — Runtime & fundação Firebase

### Task 1.1: Sair do export estático

**Files:**
- Modify: `next.config.ts`

- [ ] **Step 1: Reescrever `next.config.ts`**

```ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'images.unsplash.com' },
      { protocol: 'https', hostname: 'firebasestorage.googleapis.com' },
    ],
  },
};

export default nextConfig;
```

Removido: `output: 'export'`, `trailingSlash: true`, `images.unoptimized`. Adicionado: hostname do Storage.

- [ ] **Step 2: Verificar build dev sobe**

Run: `npm run dev` (subir e derrubar; confirmar que não há erro de config). 
Expected: servidor inicia em `http://localhost:3000` sem erro.

- [ ] **Step 3: Commit**

```bash
git add next.config.ts
git commit -m "feat(plano4): sair do export estatico para runtime SSR"
```

### Task 1.2: Instalar e inicializar o Admin SDK (server-only)

**Files:**
- Create: `src/lib/firebase/admin.ts`

- [ ] **Step 1: Instalar firebase-admin e server-only**

Run: `npm install firebase-admin server-only`
Expected: ambos adicionados ao `package.json`.

- [ ] **Step 2: Criar `src/lib/firebase/admin.ts`**

```ts
import 'server-only'
import { cert, getApp, getApps, initializeApp, type App } from 'firebase-admin/app'
import { getFirestore } from 'firebase-admin/firestore'

/**
 * Admin SDK — só roda no servidor (server components, route handlers, scripts).
 * Em App Hosting a credencial vem do ambiente (Application Default Credentials).
 * Em dev, defina FIREBASE_SERVICE_ACCOUNT (JSON da service account) no .env.local.
 */
function initAdmin(): App {
  if (getApps().length) return getApp()

  const raw = process.env.FIREBASE_SERVICE_ACCOUNT
  if (raw) {
    const sa = JSON.parse(raw)
    return initializeApp({ credential: cert(sa) })
  }
  // App Hosting / ambiente com ADC
  return initializeApp()
}

const adminApp = initAdmin()
export const adminDb = getFirestore(adminApp)
adminDb.settings({ ignoreUndefinedProperties: true })
```

- [ ] **Step 3: Documentar a env no `.env.example`**

Adicionar ao final de `.env.example`:
```
# Service account do Admin SDK (server). JSON em uma linha. NÃO commitar valor real.
FIREBASE_SERVICE_ACCOUNT=
```

- [ ] **Step 4: Verificar tipos**

Run: `npx tsc --noEmit`
Expected: sem erros.

- [ ] **Step 5: Commit**

```bash
git add src/lib/firebase/admin.ts .env.example package.json package-lock.json
git commit -m "feat(plano4): admin sdk server-only"
```

### Task 1.3: Ativar ignoreUndefinedProperties no client SDK

**Files:**
- Modify: `src/lib/firebase.ts`

- [ ] **Step 1: Trocar getFirestore por initializeFirestore**

Em `src/lib/firebase.ts`, trocar a linha do Firestore:
```ts
// antes:
// import { getFirestore } from 'firebase/firestore'
// export const db = getFirestore(firebaseApp)

import { initializeFirestore } from 'firebase/firestore'
export const db = initializeFirestore(firebaseApp, { ignoreUndefinedProperties: true })
```
(Manter `getAuth`/`getStorage` como estão.)

- [ ] **Step 2: Verificar tipos**

Run: `npx tsc --noEmit`
Expected: sem erros.

- [ ] **Step 3: Commit**

```bash
git add src/lib/firebase.ts
git commit -m "feat(plano4): ignoreUndefinedProperties no client firestore"
```

### Task 1.4: Rules de Firestore e Storage + firebase.json

**Files:**
- Create: `firestore.rules`
- Create: `storage.rules`
- Modify: `firebase.json`

- [ ] **Step 1: Criar `firestore.rules`**

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Leitura pública é server-side (Admin SDK, ignora estas rules).
    // O client só é o admin autenticado.
    match /{collection}/{doc}
      where collection in ['properties','developments','products','showcases','clients','opportunities'] {
      allow read, write: if request.auth != null;
    }
    match /{document=**} {
      allow read, write: if false;
    }
  }
}
```

> Nota: se a sintaxe `where collection in [...]` não validar no deploy, substituir por seis blocos `match /properties/{doc} { allow read, write: if request.auth != null; }` (um por coleção). Validar com `firebase deploy --only firestore:rules --dry-run`.

- [ ] **Step 2: Criar `storage.rules`**

```
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /{entity}/{id}/{file=**} {
      allow read: if true;                  // público exibe as fotos
      allow write: if request.auth != null; // só admin sobe imagem
    }
  }
}
```

- [ ] **Step 3: Reescrever `firebase.json`** (remover Hosting estático; App Hosting é gerenciado à parte)

```json
{
  "firestore": {
    "rules": "firestore.rules"
  },
  "storage": {
    "rules": "storage.rules"
  }
}
```

- [ ] **Step 4: Commit**

```bash
git add firestore.rules storage.rules firebase.json
git commit -m "feat(plano4): security rules firestore e storage"
```

### Task 1.5: apphosting.yaml

**Files:**
- Create: `apphosting.yaml`

- [ ] **Step 1: Criar `apphosting.yaml`**

```yaml
runConfig:
  minInstances: 0
  maxInstances: 2

env:
  - variable: NEXT_PUBLIC_FIREBASE_API_KEY
    secret: NEXT_PUBLIC_FIREBASE_API_KEY
  - variable: NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN
    value: acassiofrotaimoveis.firebaseapp.com
  - variable: NEXT_PUBLIC_FIREBASE_PROJECT_ID
    value: acassiofrotaimoveis
  - variable: NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET
    value: acassiofrotaimoveis.firebasestorage.app
  - variable: NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID
    value: "417123827585"
  - variable: NEXT_PUBLIC_FIREBASE_APP_ID
    value: "1:417123827585:web:7151424345fcb155a5f280"
```

> O Admin SDK no App Hosting usa a credencial padrão do ambiente (sem `FIREBASE_SERVICE_ACCOUNT`). Deploy e `apphosting:backends:create` ficam na Fase 7.

- [ ] **Step 2: Commit**

```bash
git add apphosting.yaml
git commit -m "feat(plano4): config app hosting"
```

---

## Fase 2 — Autenticação do admin

### Task 2.1: Contexto/guard de auth (client)

**Files:**
- Create: `src/components/admin/AdminAuthGuard.tsx`

- [ ] **Step 1: Criar `AdminAuthGuard.tsx`**

```tsx
'use client'

import { useEffect, useState } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { onAuthStateChanged, type User } from 'firebase/auth'
import { auth } from '@/lib/firebase'

const LOGIN_PATH = '/admin/login'

export function AdminAuthGuard({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const pathname = usePathname()
  const router = useRouter()

  useEffect(() => {
    return onAuthStateChanged(auth, (u) => {
      setUser(u)
      setLoading(false)
    })
  }, [])

  useEffect(() => {
    if (!loading && !user && pathname !== LOGIN_PATH) {
      router.replace(LOGIN_PATH)
    }
  }, [loading, user, pathname, router])

  if (pathname === LOGIN_PATH) return <>{children}</>

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--color-smolka-secondary)]">
        <p className="font-body text-sm text-[var(--color-smolka-text-muted)]">Carregando…</p>
      </div>
    )
  }

  if (!user) return null

  return <>{children}</>
}
```

- [ ] **Step 2: Verificar tipos**

Run: `npx tsc --noEmit`
Expected: sem erros.

- [ ] **Step 3: Commit**

```bash
git add src/components/admin/AdminAuthGuard.tsx
git commit -m "feat(plano4): auth guard client do admin"
```

### Task 2.2: Envolver o /admin com o guard

**Files:**
- Modify: `src/app/admin/layout.tsx`

- [ ] **Step 1: Atualizar o layout**

```tsx
import type { Metadata } from 'next'
import { AdminShell } from '@/components/admin/AdminShell'
import { AdminAuthGuard } from '@/components/admin/AdminAuthGuard'

export const metadata: Metadata = {
  title: 'Admin CRM | Smolka Imóveis',
  description: 'Painel CRM da Smolka Imóveis.',
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <AdminAuthGuard>
      <AdminShell>{children}</AdminShell>
    </AdminAuthGuard>
  )
}
```

> O `AdminShell` renderiza a navegação; quando `pathname === '/admin/login'` o guard ainda monta o shell. Isso é aceitável (a tela de login aparece dentro do shell). Se quiser a tela de login sem o shell, mover o `AdminShell` para dentro de um wrapper que também checa o pathname — fora do escopo desta task.

- [ ] **Step 2: Commit**

```bash
git add src/app/admin/layout.tsx
git commit -m "feat(plano4): aplica auth guard no layout admin"
```

### Task 2.3: Página de login

**Files:**
- Create: `src/app/admin/login/page.tsx`

- [ ] **Step 1: Criar a página de login**

```tsx
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { signInWithEmailAndPassword } from 'firebase/auth'
import { auth } from '@/lib/firebase'
import { AdminTextField } from '@/components/admin/form/AdminFormFields'

export default function AdminLoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    setSubmitting(true)
    try {
      await signInWithEmailAndPassword(auth, email, password)
      router.replace('/admin')
    } catch {
      setError('E-mail ou senha inválidos.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="mx-auto max-w-md py-16">
      <h1 className="font-display text-3xl font-light italic text-[var(--color-smolka-primary)]">
        Entrar no CRM
      </h1>
      <form onSubmit={handleSubmit} className="mt-8 space-y-4" noValidate>
        <AdminTextField id="email" label="E-mail" value={email} onChange={setEmail} required fullWidth />
        <AdminTextField
          id="password"
          label="Senha"
          type="password"
          value={password}
          onChange={setPassword}
          required
          fullWidth
        />
        {error ? <p className="font-body text-sm text-red-600">{error}</p> : null}
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex w-full items-center justify-center rounded-[var(--radius-md)] bg-[var(--color-smolka-primary)] px-5 py-3 font-body text-sm font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          {submitting ? 'Entrando…' : 'Entrar'}
        </button>
      </form>
    </div>
  )
}
```

> **Dependência:** `AdminTextField` precisa aceitar `type` (ex.: `'password'`). Verificar a assinatura em `src/components/admin/form/AdminFormFields.tsx`; se não houver prop `type`, adicioná-la (default `'text'`) repassando ao `<input>`. Fazer essa edição nesta mesma task.

- [ ] **Step 2: Verificar tipos**

Run: `npx tsc --noEmit`
Expected: sem erros.

- [ ] **Step 3: Commit**

```bash
git add src/app/admin/login/page.tsx src/components/admin/form/AdminFormFields.tsx
git commit -m "feat(plano4): tela de login do admin"
```

### Task 2.4: Botão de logout no AdminShell

**Files:**
- Modify: `src/components/admin/AdminShell.tsx`

- [ ] **Step 1: Tornar o AdminShell client e adicionar logout**

No topo do arquivo adicionar `'use client'`. Importar:
```tsx
import { signOut } from 'firebase/auth'
import { useRouter } from 'next/navigation'
import { auth } from '@/lib/firebase'
```
Dentro do componente, antes do `return`:
```tsx
const router = useRouter()
async function handleLogout() {
  await signOut(auth)
  router.replace('/admin/login')
}
```
No `<header>`, ao lado do link "Ver site público", adicionar:
```tsx
<button
  onClick={handleLogout}
  className="inline-flex w-fit rounded-[var(--radius-md)] border border-[var(--color-smolka-border)] px-4 py-2 font-body text-sm text-[var(--color-smolka-text-muted)] transition-colors hover:border-[var(--color-smolka-accent)] hover:text-[var(--color-smolka-accent)]"
>
  Sair
</button>
```

- [ ] **Step 2: Verificar tipos**

Run: `npx tsc --noEmit`
Expected: sem erros.

- [ ] **Step 3: Commit**

```bash
git add src/components/admin/AdminShell.tsx
git commit -m "feat(plano4): logout no admin shell"
```

---

## Fase 3 — Imóveis (implementação de referência)

> Esta fase define o padrão que as fases seguintes replicam. Implementar com cuidado.

### Task 3.1: Mappers genéricos de Firestore (TDD)

**Files:**
- Create: `src/lib/repositories/firestore-mappers.ts`
- Test: `src/lib/repositories/firestore-mappers.test.ts`

- [ ] **Step 1: Escrever o teste que falha**

```ts
import { describe, expect, it } from 'vitest'
import { stripId, withId } from './firestore-mappers'

describe('firestore-mappers', () => {
  it('stripId remove o campo id', () => {
    expect(stripId({ id: 'x', a: 1 })).toEqual({ a: 1 })
  })
  it('withId reanexa o id ao data', () => {
    expect(withId('x', { a: 1 })).toEqual({ id: 'x', a: 1 })
  })
  it('round-trip preserva o resto', () => {
    const entity = { id: 'x', a: 1, b: 'c' }
    expect(withId('x', stripId(entity))).toEqual(entity)
  })
})
```

- [ ] **Step 2: Rodar e ver falhar**

Run: `node_modules/.bin/vitest run src/lib/repositories/firestore-mappers.test.ts`
Expected: FAIL (`Cannot find module './firestore-mappers'`).

- [ ] **Step 3: Implementar**

```ts
/** Remove o `id` (que vira o doc id no Firestore) do objeto a gravar. */
export function stripId<T extends { id: string }>(entity: T): Omit<T, 'id'> {
  const { id: _id, ...rest } = entity
  return rest
}

/** Reanexa o doc id ao data lido do Firestore. */
export function withId<T>(id: string, data: T): T & { id: string } {
  return { ...data, id }
}
```

- [ ] **Step 4: Rodar e ver passar**

Run: `node_modules/.bin/vitest run src/lib/repositories/firestore-mappers.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/lib/repositories/firestore-mappers.ts src/lib/repositories/firestore-mappers.test.ts
git commit -m "feat(plano4): mappers genericos de firestore"
```

### Task 3.2: Extrair mappers puros de Property

**Files:**
- Create: `src/lib/repositories/properties.mappers.ts`
- Modify: `src/lib/repositories/properties.repository.ts` (deixa de ser a fonte; será removido na Task 3.5)

- [ ] **Step 1: Criar `properties.mappers.ts`** movendo as funções **puras** do `properties.repository.ts` atual: `toPublicProperty`, `buildCrmPropertyFromInput` e o helper `slugifyTitle`. Conteúdo idêntico ao atual (mesmas implementações já existentes nas linhas 12-188 do `properties.repository.ts`), apenas relocado, com os imports que elas usam:

```ts
import { getPropertyCategoryBySlug } from './categories.repository'
import { getRegionBySlug } from './regions.repository'
import type {
  CreatePropertyInput,
  CrmProperty,
  PublicProperty,
} from '../../types/property'

// ... colar aqui, sem alterações de lógica:
//   function slugifyTitle(title: string): string { ... }
//   export function toPublicProperty(property: CrmProperty): PublicProperty | null { ... }
//   export function buildCrmPropertyFromInput(input, options): CrmProperty { ... }
```

- [ ] **Step 2: Verificar tipos**

Run: `npx tsc --noEmit`
Expected: pode acusar duplicação/uso; segue nas próximas tasks. Se acusar só os novos exports não usados, ok.

- [ ] **Step 3: Commit**

```bash
git add src/lib/repositories/properties.mappers.ts
git commit -m "refactor(plano4): extrai mappers puros de property"
```

### Task 3.3: Repo público de Imóveis (server, Admin SDK)

**Files:**
- Create: `src/lib/repositories/properties.public.ts`

- [ ] **Step 1: Criar `properties.public.ts`**

```ts
import 'server-only'
import { adminDb } from '@/lib/firebase/admin'
import { withId } from './firestore-mappers'
import { toPublicProperty } from './properties.mappers'
import type {
  CrmProperty,
  PublicProperty,
  PublicPropertyFilters,
} from '../../types/property'

async function fetchPublished(): Promise<PublicProperty[]> {
  const snap = await adminDb.collection('properties').where('status', '==', 'published').get()
  return snap.docs
    .map((d) => withId(d.id, d.data() as Omit<CrmProperty, 'id'>))
    .map(toPublicProperty)
    .filter((p): p is PublicProperty => Boolean(p))
}

export function filterPublicProperties(
  properties: PublicProperty[],
  filters: PublicPropertyFilters = {},
): PublicProperty[] {
  let result = properties
  if (filters.categoryId) result = result.filter((p) => p.categoryId === filters.categoryId)
  if (filters.regionId) result = result.filter((p) => p.regionId === filters.regionId)
  if (filters.minBedrooms !== null && filters.minBedrooms !== undefined) {
    result = result.filter((p) => p.bedrooms >= Number(filters.minBedrooms))
  }
  switch (filters.orderBy) {
    case 'price_asc':
      return [...result].sort((a, b) => a.price - b.price)
    case 'price_desc':
      return [...result].sort((a, b) => b.price - a.price)
    case 'area_desc':
      return [...result].sort((a, b) => b.areaPrivate - a.areaPrivate)
    default:
      return result
  }
}

export async function listPublicProperties(
  filters: PublicPropertyFilters = {},
): Promise<PublicProperty[]> {
  return filterPublicProperties(await fetchPublished(), filters)
}

export async function getPublicPropertyBySlug(slug: string): Promise<PublicProperty | undefined> {
  return (await fetchPublished()).find((p) => p.slug === slug)
}

export async function listFeaturedProperties(): Promise<PublicProperty[]> {
  return (await fetchPublished()).filter((p) => p.featured)
}

export async function listPropertiesByRegion(
  regionId: string,
  options: { excludeId?: string; limit?: number } = {},
): Promise<PublicProperty[]> {
  let result = await listPublicProperties({ regionId })
  if (options.excludeId) result = result.filter((p) => p.id !== options.excludeId)
  if (options.limit) result = result.slice(0, options.limit)
  return result
}
```

> `filterPublicProperties` é puro e **exportado** para o `SearchContent` (client) reaproveitar sem importar o Admin SDK. `listPropertyStaticParams` é descartado (não há mais export estático).

- [ ] **Step 2: Verificar tipos**

Run: `npx tsc --noEmit`
Expected: sem novos erros nesse arquivo.

- [ ] **Step 3: Commit**

```bash
git add src/lib/repositories/properties.public.ts
git commit -m "feat(plano4): repo publico de imoveis (admin sdk)"
```

### Task 3.4: Repo admin de Imóveis (client SDK)

**Files:**
- Create: `src/lib/repositories/properties.admin.ts`

- [ ] **Step 1: Criar `properties.admin.ts`**

```ts
import { collection, doc, getDoc, getDocs, setDoc } from 'firebase/firestore'
import { db } from '@/lib/firebase'
import { stripId, withId } from './firestore-mappers'
import { buildCrmPropertyFromInput } from './properties.mappers'
import type {
  CreatePropertyInput,
  CrmProperty,
  UpdatePropertyInput,
} from '../../types/property'

const COLLECTION = 'properties'

export async function listCrmProperties(): Promise<CrmProperty[]> {
  const snap = await getDocs(collection(db, COLLECTION))
  return snap.docs.map((d) => withId(d.id, d.data() as Omit<CrmProperty, 'id'>))
}

export async function getCrmPropertyById(id: string): Promise<CrmProperty | undefined> {
  const ref = doc(db, COLLECTION, id)
  const snap = await getDoc(ref)
  return snap.exists() ? withId(snap.id, snap.data() as Omit<CrmProperty, 'id'>) : undefined
}

export async function createProperty(input: CreatePropertyInput): Promise<CrmProperty> {
  const ref = doc(collection(db, COLLECTION)) // id automático
  const property = buildCrmPropertyFromInput(input, { id: ref.id })
  await setDoc(ref, stripId(property))
  return property
}

export async function updateProperty(
  id: string,
  input: UpdatePropertyInput,
): Promise<CrmProperty> {
  const existing = await getCrmPropertyById(id)
  const property = buildCrmPropertyFromInput(input, { id, existing })
  await setDoc(doc(db, COLLECTION, id), stripId(property))
  return property
}
```

- [ ] **Step 2: Verificar tipos**

Run: `npx tsc --noEmit`
Expected: sem novos erros nesse arquivo.

- [ ] **Step 3: Commit**

```bash
git add src/lib/repositories/properties.admin.ts
git commit -m "feat(plano4): repo admin de imoveis (client sdk)"
```

### Task 3.5: Remover o repo antigo de Imóveis e atualizar showcases

**Files:**
- Delete: `src/lib/repositories/properties.repository.ts`
- Modify: `src/lib/repositories/showcases.repository.ts` (import) — será refeito na Fase 4; aqui só corrigir o import para não quebrar o build
- Delete: `src/lib/repositories/properties.repository.test.ts` e `src/lib/repositories/properties-admin.repository.test.ts` (testavam os mocks removidos)

- [ ] **Step 1: Apagar o repo antigo e seus testes de mock**

Run:
```bash
git rm src/lib/repositories/properties.repository.ts \
       src/lib/repositories/properties.repository.test.ts \
       src/lib/repositories/properties-admin.repository.test.ts
```

- [ ] **Step 2: Corrigir o import em `showcases.repository.ts`**

Trocar a linha 2:
```ts
// antes: import { getPublicPropertyBySlug, listPublicProperties } from './properties.repository'
import { getPublicPropertyBySlug, listPublicProperties } from './properties.public'
```
(As funções agora são `async` — o `listShowcaseItems` será ajustado para `async` na Fase 4, Task 4.4. Por ora o tsc vai acusar; seguir.)

- [ ] **Step 3: Verificar o escopo do quebra-tipos**

Run: `npx tsc --noEmit`
Expected: erros APENAS em consumidores de `properties.repository` (páginas públicas e admin de imóveis, `showcases`, `crm-admin.repositories.test.ts`). Eles são corrigidos nas Tasks 3.6–3.8 e Fase 4. Anotar a lista.

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "refactor(plano4): remove repo mock de imoveis"
```

### Task 3.6: Ligar as páginas ADMIN de Imóveis ao Firestore

**Files:**
- Modify: `src/app/admin/imoveis/page.tsx` (lista → client + async)
- Modify: `src/app/admin/imoveis/[id]/editar/page.tsx` (client, sem generateStaticParams)
- Modify: `src/app/admin/imoveis/novo/page.tsx` (texto)
- Modify: `src/components/admin/PropertyForm.tsx` (submit real + redirect)

- [ ] **Step 1: Reescrever a lista `src/app/admin/imoveis/page.tsx` como client component**

```tsx
'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { AdminDataTable } from '@/components/admin/AdminDataTable'
import { AdminPageHeader } from '@/components/admin/AdminPageHeader'
import { formatPrice } from '@/lib/formatters'
import { getPropertyCategoryBySlug } from '@/lib/repositories/categories.repository'
import { getRegionBySlug } from '@/lib/repositories/regions.repository'
import { listCrmProperties } from '@/lib/repositories/properties.admin'
import { PROPERTY_STATUS_OPTIONS } from '@/domain/property-form'
import type { CrmProperty } from '@/types/property'

function statusLabel(status: CrmProperty['status']): string {
  return PROPERTY_STATUS_OPTIONS.find((o) => o.value === status)?.label ?? status
}

export default function AdminPropertiesPage() {
  const [properties, setProperties] = useState<CrmProperty[] | null>(null)
  const [error, setError] = useState(false)

  useEffect(() => {
    listCrmProperties().then(setProperties).catch(() => setError(true))
  }, [])

  return (
    <>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <AdminPageHeader eyebrow="/ Catálogo" title="Imóveis" description="Gestão dos imóveis do CRM." />
        <Link
          href="/admin/imoveis/novo"
          className="inline-flex w-fit shrink-0 items-center justify-center rounded-[var(--radius-md)] bg-[var(--color-smolka-primary)] px-5 py-2.5 font-body text-sm font-medium text-white transition-opacity hover:opacity-90"
        >
          Novo imóvel
        </Link>
      </div>
      {error ? (
        <p className="font-body text-sm text-red-600">Erro ao carregar imóveis.</p>
      ) : properties === null ? (
        <p className="font-body text-sm text-[var(--color-smolka-text-muted)]">Carregando…</p>
      ) : properties.length === 0 ? (
        <p className="font-body text-sm text-[var(--color-smolka-text-muted)]">Nenhum imóvel cadastrado.</p>
      ) : (
        <AdminDataTable<CrmProperty>
          rows={properties}
          getRowKey={(p) => p.id}
          columns={[
            { header: 'Código', render: (p) => p.code },
            { header: 'Título', render: (p) => p.title },
            { header: 'Categoria', render: (p) => getPropertyCategoryBySlug(p.categoryId)?.name ?? p.categoryId },
            { header: 'Região', render: (p) => getRegionBySlug(p.regionId)?.name ?? p.regionId },
            { header: 'Valor', render: (p) => formatPrice(p.price, p.priceVisible) },
            { header: 'Status', render: (p) => statusLabel(p.status) },
            {
              header: 'Ações',
              render: (p) => (
                <Link href={`/admin/imoveis/${p.id}/editar`} className="font-body text-sm font-medium text-[var(--color-smolka-accent)] hover:underline">
                  Editar
                </Link>
              ),
            },
          ]}
        />
      )}
    </>
  )
}
```

- [ ] **Step 2: Reescrever a edição `src/app/admin/imoveis/[id]/editar/page.tsx` como client component** (remove `generateStaticParams`)

```tsx
'use client'

import { use, useEffect, useState } from 'react'
import { notFound } from 'next/navigation'
import { AdminPageHeader } from '@/components/admin/AdminPageHeader'
import { PropertyForm } from '@/components/admin/PropertyForm'
import { listPropertyCategories } from '@/lib/repositories/categories.repository'
import { listRegions } from '@/lib/repositories/regions.repository'
import { getCrmPropertyById } from '@/lib/repositories/properties.admin'
import { propertyToFormState, type PropertyFormState } from '@/domain/property-form'
import type { CrmProperty } from '@/types/property'

export default function EditPropertyPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const [property, setProperty] = useState<CrmProperty | null | undefined>(null)

  useEffect(() => {
    getCrmPropertyById(id).then((p) => setProperty(p ?? undefined))
  }, [id])

  if (property === null) {
    return <p className="font-body text-sm text-[var(--color-smolka-text-muted)]">Carregando…</p>
  }
  if (property === undefined) notFound()

  const categoryOptions = listPropertyCategories().map((c) => ({ value: c.slug, label: c.name }))
  const regionOptions = listRegions().map((r) => ({ value: r.slug, label: r.name }))
  const initialState: PropertyFormState = propertyToFormState(property)

  return (
    <>
      <AdminPageHeader eyebrow="/ Catálogo / Imóveis" title={`Editar: ${property.title}`} description="Edite os dados do imóvel." />
      <PropertyForm
        mode="edit"
        propertyId={property.id}
        initialState={initialState}
        categoryOptions={categoryOptions}
        regionOptions={regionOptions}
      />
    </>
  )
}
```

- [ ] **Step 3: Atualizar o texto de `src/app/admin/imoveis/novo/page.tsx`** — trocar a `description` do `AdminPageHeader` de `"...ainda não grava — a persistência entra com o Firebase no Plano 4."` para `"Cadastre um novo imóvel."` (sem outras mudanças).

- [ ] **Step 4: Submit real no `src/components/admin/PropertyForm.tsx`**

Trocar os imports do repo:
```tsx
// antes: import { createPropertyMock, updatePropertyMock, type MockPersistResult } from '@/lib/repositories/properties.repository'
import { createProperty, updateProperty } from '@/lib/repositories/properties.admin'
import { useRouter } from 'next/navigation'
```
Trocar o estado `result` e o `handleSubmit`:
```tsx
const router = useRouter()
const [submitting, setSubmitting] = useState(false)
const [submitError, setSubmitError] = useState<string | null>(null)

async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
  event.preventDefault()
  setSubmitError(null)
  const validation = parsePropertyForm(state)
  if (!validation.ok) {
    setErrors(validation.errors)
    return
  }
  setErrors({})
  setSubmitting(true)
  try {
    if (mode === 'edit' && propertyId) {
      await updateProperty(propertyId, validation.payload)
    } else {
      await createProperty(validation.payload)
    }
    router.push('/admin/imoveis')
  } catch {
    setSubmitError('Erro ao salvar. Tente novamente.')
  } finally {
    setSubmitting(false)
  }
}
```
Remover o bloco JSX do `result` (preview mockado) e substituir por:
```tsx
{submitError ? <p className="font-body text-sm text-red-600">{submitError}</p> : null}
```
No `AdminFormActions`, trocar `submitLabel` para `mode === 'edit' ? 'Salvar alterações' : 'Cadastrar imóvel'` e remover a prop `disabledHint`. (Se `AdminFormActions` exigir `disabledHint`, torná-la opcional.)

- [ ] **Step 5: Verificar tipos**

Run: `npx tsc --noEmit`
Expected: sem erros nas páginas/admin de imóveis.

- [ ] **Step 6: Commit**

```bash
git add src/app/admin/imoveis src/components/admin/PropertyForm.tsx
git commit -m "feat(plano4): paginas admin de imoveis gravando no firestore"
```

### Task 3.7: Ligar as páginas PÚBLICAS de Imóveis ao Firestore (server, async)

**Files:**
- Modify: `src/app/imovel/[slug]/page.tsx`
- Modify: `src/app/imovel/[slug]/PropertyDetail.tsx` (receber `similar` por prop)
- Modify: `src/app/busca/page.tsx` (server busca a lista) + `src/app/busca/SearchContent.tsx` (recebe lista, filtra client)
- Modify: `src/app/regioes/jurere/page.tsx`, `.../balneario-camboriu/page.tsx`, `.../florianopolis/page.tsx`
- Modify: `src/components/sections/FeaturedListings.tsx` (recebe `properties` por prop)
- Modify: `src/app/page.tsx` (home busca os destaques server-side)

- [ ] **Step 1: `imovel/[slug]/page.tsx`** — trocar imports para `properties.public`, tornar `await` as chamadas (`getPublicPropertyBySlug` e o `listPropertiesByRegion` para os similares), e **remover** qualquer `generateStaticParams`. Buscar `similar` na page e passar para `PropertyDetail`:
```tsx
import { getPublicPropertyBySlug, listPropertiesByRegion } from '@/lib/repositories/properties.public'
// ...
const property = await getPublicPropertyBySlug(slug)
if (!property) notFound()
const similar = await listPropertiesByRegion(property.regionId, { excludeId: property.id, limit: 3 })
return <PropertyDetail property={property} similar={similar} />
```
No `generateMetadata`, `await getPublicPropertyBySlug(slug)`.

- [ ] **Step 2: `PropertyDetail.tsx`** — remover o import e a chamada de `listPropertiesByRegion`; adicionar `similar` às props:
```tsx
import type { PublicProperty } from '@/types/property'
type Props = { property: PublicProperty; similar: PublicProperty[] }
export function PropertyDetail({ property, similar }: Props) { /* usar `similar` onde hoje usa a variável local */ }
```

- [ ] **Step 3: `busca/page.tsx`** — virar server component async que busca todos os publicados e passa para `SearchContent`:
```tsx
import { listPublicProperties } from '@/lib/repositories/properties.public'
// dentro do componente (tornar async):
const properties = await listPublicProperties()
// ... <SearchContent properties={properties} />
```

- [ ] **Step 4: `SearchContent.tsx`** — receber `properties` por prop e filtrar client-side com `filterPublicProperties`:
```tsx
import { filterPublicProperties } from '@/lib/repositories/properties.public'
import type { PublicProperty } from '@/types/property'
export function SearchContent({ properties }: { properties: PublicProperty[] }) {
  // ...
  const filtered = useMemo(
    () => filterPublicProperties(properties, {
      categoryId: tipo, regionId: regiao,
      minBedrooms: quartos ? parseInt(quartos, 10) : null,
      orderBy: normalizeOrder(ordem),
    }),
    [properties, tipo, regiao, quartos, ordem],
  )
  // resto igual
}
```
> `filterPublicProperties` é função pura (sem `server-only`/SDK), então pode ser importada no client. Confirmar que `properties.public.ts` **não** tem efeitos no import além do `import 'server-only'` — esse import quebra o bundle client. **Mover `filterPublicProperties` para `properties.mappers.ts`** (puro) e importá-la de lá tanto no public quanto no SearchContent, para não arrastar `server-only` ao client.

- [ ] **Step 5: regiões** — nos três arquivos `src/app/regioes/*/page.tsx`, trocar import para `properties.public`, tornar o componente `async` e `await listPropertiesByRegion('<slug>')`.

- [ ] **Step 6: `FeaturedListings.tsx`** — remover a chamada `listShowcaseItems(...)`; receber `properties: PublicProperty[]` por prop e renderizar `properties.slice(0,3)`. Manter `'use client'` e o GSAP.

- [ ] **Step 7: `page.tsx` (home)** — virar server component async, buscar os destaques e passar à seção:
```tsx
import { listFeaturedProperties } from '@/lib/repositories/properties.public'
// export default async function HomePage() {
const featured = await listFeaturedProperties()
// <FeaturedListings properties={featured} />
```

- [ ] **Step 8: Mover `filterPublicProperties` para `properties.mappers.ts`** (conforme nota do Step 4): recortar a função de `properties.public.ts` para `properties.mappers.ts`, reexportar/ajustar imports nos dois consumidores.

- [ ] **Step 9: Verificar tipos**

Run: `npx tsc --noEmit`
Expected: sem erros nas páginas públicas de imóveis.

- [ ] **Step 10: Commit**

```bash
git add src/app/imovel src/app/busca src/app/regioes src/app/page.tsx src/components/sections/FeaturedListings.tsx src/lib/repositories/properties.mappers.ts src/lib/repositories/properties.public.ts
git commit -m "feat(plano4): paginas publicas de imoveis via ssr/firestore"
```

---

## Fase 4 — Replicar para as outras 5 entidades

> Mesmo padrão da Fase 3, por entidade. Para cada uma: criar `*.admin.ts` (client) e, quando houver projeção pública, `*.public.ts` (server) + `*.mappers.ts` se houver lógica pura a compartilhar; remover o `*.repository.ts` antigo; religar páginas admin (lista client + edit client) e públicas. Os `build*FromInput` e projeções já existem nos `*.repository.ts` atuais — relocar sem mudar lógica.

### Task 4.1: Lançamentos (developments) — público + admin

**Files:**
- Create: `src/lib/repositories/developments.public.ts` (server): `listDevelopments()`, `getDevelopmentBySlug(slug)` lendo `collection('developments')` com `where('status','==','published')`, mapeando com `withId`.
- Create: `src/lib/repositories/developments.admin.ts` (client): `listCrmDevelopments()`, `getDevelopmentById(id)`, `createDevelopment(input)`, `updateDevelopment(id, input)` — espelhando `properties.admin.ts`, coleção `developments`, usando `buildDevelopmentFromInput` (relocar de `developments.repository.ts` para um `developments.mappers.ts`).
- Create: `src/lib/repositories/developments.mappers.ts`: mover `buildDevelopmentFromInput`.
- Delete: `src/lib/repositories/developments.repository.ts`.
- Modify: páginas `src/app/admin/lancamentos/{page,novo/page,[id]/editar/page}.tsx` (mesmo tratamento da Task 3.6) e o form `src/components/admin/DevelopmentForm.tsx` (submit real → `createDevelopment`/`updateDevelopment`, redirect `/admin/lancamentos`).
- Modify: consumidores públicos de `listDevelopments`/`getDevelopmentBySlug`, se houver página pública de lançamentos (verificar com grep; se não houver consumo público hoje, só o admin é religado).

- [ ] **Step 1:** Criar `developments.mappers.ts`, `developments.public.ts`, `developments.admin.ts` (espelhando Tasks 3.2–3.4).
- [ ] **Step 2:** `git rm src/lib/repositories/developments.repository.ts`.
- [ ] **Step 3:** Religar páginas admin de lançamentos (espelhando Task 3.6) e o `DevelopmentForm`.
- [ ] **Step 4:** `npx tsc --noEmit` → sem erros.
- [ ] **Step 5:** Commit `feat(plano4): lancamentos no firestore`.

### Task 4.2: Produtos (products) — público + admin

**Files:**
- Create: `src/lib/repositories/products.public.ts`: `listProducts()` (`where status==published`, ordenar por `order`), `getProductBySlug(slug)`.
- Create: `src/lib/repositories/products.admin.ts`: `listCrmProducts()`, `getProductById(id)`, `createProduct(input)`, `updateProduct(id,input)` (coleção `products`, `buildProductFromInput`).
- Create: `src/lib/repositories/products.mappers.ts`: mover `buildProductFromInput`.
- Delete: `src/lib/repositories/products.repository.ts`.
- Modify: páginas `src/app/admin/produtos/*` + `src/components/admin/ProductForm.tsx`.

- [ ] **Step 1:** Criar mappers/public/admin de produtos.
- [ ] **Step 2:** `git rm src/lib/repositories/products.repository.ts`.
- [ ] **Step 3:** Religar páginas admin de produtos + `ProductForm` (submit real, redirect `/admin/produtos`).
- [ ] **Step 4:** `npx tsc --noEmit` → sem erros.
- [ ] **Step 5:** Commit `feat(plano4): produtos no firestore`.

### Task 4.3: Clientes (clients) — só admin

**Files:**
- Create: `src/lib/repositories/clients.admin.ts`: `listClients()`, `getClientById(id)`, `createClient(input)`, `updateClient(id,input)` (coleção `clients`, `buildClientFromInput`).
- Create: `src/lib/repositories/clients.mappers.ts`: mover `buildClientFromInput`.
- Delete: `src/lib/repositories/clients.repository.ts`.
- Modify: páginas `src/app/admin/clientes/*` + `src/components/admin/ClientForm.tsx`.

> Sem `*.public.ts` — clientes nunca aparecem no site.

- [ ] **Step 1:** Criar mappers/admin de clientes.
- [ ] **Step 2:** `git rm src/lib/repositories/clients.repository.ts`.
- [ ] **Step 3:** Religar páginas admin de clientes + `ClientForm` (redirect `/admin/clientes`).
- [ ] **Step 4:** `npx tsc --noEmit` → sem erros.
- [ ] **Step 5:** Commit `feat(plano4): clientes no firestore`.

### Task 4.4: Oportunidades (opportunities) — só admin

**Files:**
- Create: `src/lib/repositories/opportunities.admin.ts`: `listOpportunities({onlyOpen?})`, `getOpportunityById(id)`, `createOpportunity(input)`, `updateOpportunity(id,input)` (coleção `opportunities`, `buildOpportunityFromInput`). O filtro `onlyOpen` (estágios `won`/`lost`) é aplicado em memória após o `getDocs`.
- Create: `src/lib/repositories/opportunities.mappers.ts`: mover `buildOpportunityFromInput` e `CLOSED_STAGES`.
- Delete: `src/lib/repositories/opportunities.repository.ts`.
- Modify: páginas `src/app/admin/oportunidades/*` + `src/components/admin/OpportunityForm.tsx`.

- [ ] **Step 1:** Criar mappers/admin de oportunidades.
- [ ] **Step 2:** `git rm src/lib/repositories/opportunities.repository.ts`.
- [ ] **Step 3:** Religar páginas admin de oportunidades + `OpportunityForm` (redirect `/admin/oportunidades`).
- [ ] **Step 4:** `npx tsc --noEmit` → sem erros.
- [ ] **Step 5:** Commit `feat(plano4): oportunidades no firestore`.

### Task 4.5: Vitrines (showcases) — público + admin

**Files:**
- Create: `src/lib/repositories/showcases.public.ts` (server): `getShowcaseBySlug(slug)` e `listShowcaseItems(slug)` — **async**, lendo `collection('showcases')` e resolvendo itens via `properties.public` (`listPublicProperties`/`getPublicPropertyBySlug`, agora async). Reaproveitar a lógica atual de `showcases.repository.ts` (linhas 16-45), adaptada para `await`.
- Create: `src/lib/repositories/showcases.admin.ts` (client): `listCrmShowcases()`, `getShowcaseById(id)`, `createShowcase(input)`, `updateShowcase(id,input)` (coleção `showcases`, `buildShowcaseFromInput`).
- Create: `src/lib/repositories/showcases.mappers.ts`: mover `buildShowcaseFromInput`.
- Delete: `src/lib/repositories/showcases.repository.ts`.
- Modify: `src/components/sections/FeaturedListings.tsx` já recebe `properties` por prop (Task 3.7). Se a home deve usar a vitrine `home-featured-properties` em vez de `listFeaturedProperties`, ajustar `page.tsx` para `await listShowcaseItems('home-featured-properties')` e mapear para properties. (Decisão de implementação: manter `listFeaturedProperties` é mais simples; usar a vitrine preserva o comportamento atual. Escolher manter a vitrine para não mudar o conteúdo da home.)
- Modify: páginas `src/app/admin/vitrines/*` + `src/components/admin/ShowcaseForm.tsx`.

- [ ] **Step 1:** Criar mappers/public/admin de vitrines (public async).
- [ ] **Step 2:** Ajustar `src/app/page.tsx` para buscar a vitrine `home-featured-properties` via `listShowcaseItems` e passar os properties ao `FeaturedListings`.
- [ ] **Step 3:** `git rm src/lib/repositories/showcases.repository.ts`.
- [ ] **Step 4:** Religar páginas admin de vitrines + `ShowcaseForm` (redirect `/admin/vitrines`).
- [ ] **Step 5:** `npx tsc --noEmit` → sem erros. Conferir que `crm-admin.repositories.test.ts` e `crm-admin-write.repository.test.ts` não referenciam os repos removidos; se referenciarem, atualizar os imports para os novos `*.admin`/`*.public` ou remover os casos que testavam o envelope `mockPersist`.
- [ ] **Step 6:** Commit `feat(plano4): vitrines no firestore`.

### Task 4.6: Dashboard admin

**Files:**
- Modify: `src/app/admin/page.tsx` e `src/lib/repositories/admin-dashboard.repository.ts` (+ `.test.ts`)

- [ ] **Step 1:** Verificar de quais repos o dashboard lê (contagens/stats). Trocar para os novos `*.admin` (client, async) e tornar a página `'use client'` com fetch em `useEffect` (espelhando a lista da Task 3.6), ou agregar via `Promise.all`.
- [ ] **Step 2:** Atualizar `admin-dashboard.repository.test.ts` para o novo formato (ou remover se dependia de mocks).
- [ ] **Step 3:** `npx tsc --noEmit` → sem erros. `node_modules/.bin/vitest run` → verde.
- [ ] **Step 4:** Commit `feat(plano4): dashboard admin via firestore`.

---

## Fase 5 — Imagens (Storage)

### Task 5.1: Componente de upload

**Files:**
- Create: `src/components/admin/form/AdminImageUpload.tsx`

- [ ] **Step 1: Criar o componente**

```tsx
'use client'

import { useState } from 'react'
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage'
import { storage } from '@/lib/firebase'
import type { ImageAsset } from '@/types/common'

type Props = {
  basePath: string            // ex.: `properties/${id}`
  value: ImageAsset[]
  onChange: (images: ImageAsset[]) => void
}

export function AdminImageUpload({ basePath, value, onChange }: Props) {
  const [uploading, setUploading] = useState(false)

  async function handleFiles(files: FileList | null) {
    if (!files || files.length === 0) return
    setUploading(true)
    try {
      const added: ImageAsset[] = []
      let order = value.length
      for (const file of Array.from(files)) {
        const path = `${basePath}/${Date.now()}-${file.name}`
        const storageRef = ref(storage, path)
        await uploadBytes(storageRef, file)
        const url = await getDownloadURL(storageRef)
        added.push({
          id: path,
          url,
          path,
          alt: file.name,
          order: order++,
          isCover: value.length === 0 && added.length === 0,
        })
      }
      onChange([...value, ...added])
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="space-y-3">
      <input type="file" accept="image/*" multiple onChange={(e) => handleFiles(e.target.files)} disabled={uploading} />
      {uploading ? <p className="font-body text-xs text-[var(--color-smolka-text-muted)]">Enviando…</p> : null}
      <div className="grid grid-cols-3 gap-2">
        {value.map((img) => (
          <div key={img.id} className="relative">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={img.url} alt={img.alt} className="h-24 w-full rounded object-cover" />
            <button
              type="button"
              onClick={() => onChange(value.filter((i) => i.id !== img.id))}
              className="absolute right-1 top-1 rounded bg-black/60 px-1.5 text-xs text-white"
            >
              ×
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Verificar tipos**

Run: `npx tsc --noEmit`
Expected: sem erros.

- [ ] **Step 3: Commit**

```bash
git add src/components/admin/form/AdminImageUpload.tsx
git commit -m "feat(plano4): componente de upload de imagens"
```

### Task 5.2: Integrar upload no PropertyForm e DevelopmentForm

**Files:**
- Modify: `src/components/admin/PropertyForm.tsx`
- Modify: `src/components/admin/DevelopmentForm.tsx`
- Modify: `src/lib/repositories/properties.admin.ts` e `developments.admin.ts` (aceitar imagens)

- [ ] **Step 1:** Adicionar estado `images: ImageAsset[]` ao form (inicial: `initialState`/registro existente). Para `mode === 'create'`, o `basePath` precisa do id: gerar o id da doc **antes** (expor `newPropertyRef()` no repo retornando `{ id }`, ou criar o doc primeiro e então subir). Abordagem: no submit de criação, chamar `createProperty(payload)` → retorna `CrmProperty` com `id`; então, se houver imagens pendentes, subir com `basePath = properties/${created.id}` e chamar um `setPropertyImages(id, images)` novo no `properties.admin.ts` (`updateDoc(doc, { images, updatedAt })`). Para edição, `basePath` usa o `propertyId` existente.
- [ ] **Step 2:** Adicionar `setPropertyImages(id, images)` e `setDevelopmentImages(id, images)` aos repos admin.
- [ ] **Step 3:** Renderizar `<AdminImageUpload>` numa nova `AdminFormSection title="Imagens"` nos dois forms.
- [ ] **Step 4:** `npx tsc --noEmit` → sem erros.
- [ ] **Step 5:** Commit `feat(plano4): upload de imagens em imoveis e lancamentos`.

---

## Fase 6 — Migração dos seeds

### Task 6.1: Script de migração seed → Firestore

**Files:**
- Create: `scripts/migrate-seeds.ts`
- Modify: `package.json` (script `migrate:seeds`)

- [ ] **Step 1: Criar `scripts/migrate-seeds.ts`**

```ts
import { adminDb } from '../src/lib/firebase/admin'
import { PROPERTIES_SEED } from '../src/lib/data/mock/properties.seed'
import { DEVELOPMENTS_SEED } from '../src/lib/data/mock/developments.seed'
import { PRODUCTS_SEED } from '../src/lib/data/mock/products.seed'
import { SHOWCASES_SEED } from '../src/lib/data/mock/showcases.seed'
import { CLIENTS_SEED } from '../src/lib/data/mock/clients.seed'
import { OPPORTUNITIES_SEED } from '../src/lib/data/mock/opportunities.seed'

async function seedCollection<T extends { id: string }>(name: string, rows: T[]) {
  for (const row of rows) {
    const { id, ...rest } = row
    await adminDb.collection(name).doc(id).set(rest) // idempotente
  }
  console.log(`✓ ${name}: ${rows.length}`)
}

async function main() {
  await seedCollection('properties', PROPERTIES_SEED)
  await seedCollection('developments', DEVELOPMENTS_SEED)
  await seedCollection('products', PRODUCTS_SEED)
  await seedCollection('showcases', SHOWCASES_SEED)
  await seedCollection('clients', CLIENTS_SEED)
  await seedCollection('opportunities', OPPORTUNITIES_SEED)
  console.log('Migração concluída.')
}

main().then(() => process.exit(0)).catch((e) => { console.error(e); process.exit(1) })
```

- [ ] **Step 2: Adicionar o script ao `package.json`**

```json
"migrate:seeds": "node --experimental-strip-types --env-file=.env.local scripts/migrate-seeds.ts"
```
> Requer `FIREBASE_SERVICE_ACCOUNT` no `.env.local` (service account com permissão de escrita no Firestore). Node 22+ suporta `--experimental-strip-types`. Alternativa: `npx tsx scripts/migrate-seeds.ts`.

- [ ] **Step 3: Rodar a migração**

Run: `npm run migrate:seeds`
Expected: imprime `✓ properties: N`, etc., e `Migração concluída.`

- [ ] **Step 4: Verificar no console** que as coleções existem com os dados (Firestore → Data).

- [ ] **Step 5: Commit**

```bash
git add scripts/migrate-seeds.ts package.json
git commit -m "feat(plano4): script de migracao dos seeds para firestore"
```

---

## Fase 7 — Deploy

### Task 7.1: Deploy das rules

**Files:** nenhum (deploy).

- [ ] **Step 1: Validar rules (dry-run)**

Run: `firebase deploy --only firestore:rules,storage:rules --project acassiofrotaimoveis --dry-run`
Expected: sem erro de sintaxe. Se a sintaxe `where ... in [...]` falhar, aplicar o fallback de 6 blocos `match` (Task 1.4, Step 1, nota).

- [ ] **Step 2: Deploy das rules**

Run: `firebase deploy --only firestore:rules,storage:rules --project acassiofrotaimoveis`
Expected: `Deploy complete!`

### Task 7.2: Smoke test local end-to-end

**Files:** nenhum.

- [ ] **Step 1:** `npm run dev`, abrir `/admin/login`, autenticar com o usuário criado no console.
- [ ] **Step 2:** Criar um imóvel com status `published` + 1 imagem. Confirmar redirect para a lista e o imóvel aparecendo.
- [ ] **Step 3:** Abrir `/busca` e `/imovel/<slug>` e confirmar que o imóvel novo aparece (público lendo Firestore via SSR). Imagem carrega do Storage.
- [ ] **Step 4:** `npx tsc --noEmit` e `node_modules/.bin/vitest run` → ambos verdes.

### Task 7.3: Deploy do app (App Hosting)

**Files:** nenhum (infra; passo do Gustavo).

- [ ] **Step 1:** Criar o backend App Hosting ligado ao repositório: `firebase apphosting:backends:create --project acassiofrotaimoveis` (interativo — passo do Gustavo no terminal).
- [ ] **Step 2:** Registrar o secret `NEXT_PUBLIC_FIREBASE_API_KEY` no App Hosting (`firebase apphosting:secrets:set`).
- [ ] **Step 3:** Push na branch ligada → App Hosting builda e publica. Validar auth + cadastro + reflexo público em produção.

---

## Passos manuais do Gustavo (fora do código)

1. Console Firebase → **Authentication** → habilitar **Email/Password** e criar o 1º usuário admin.
2. Gerar uma **service account** (Configurações do projeto → Contas de serviço → gerar nova chave) e colocar o JSON (uma linha) em `FIREBASE_SERVICE_ACCOUNT` no `.env.local` para rodar a migração local.
3. Garantir billing compatível com **App Hosting**.

---

## Self-review (preenchido pelo autor do plano)

- **Cobertura do spec:** Auth (Fase 2), Firestore 6 entidades (Fases 3-4), split server/client (mappers/public/admin), Storage (Fase 5), migração (Fase 6), rules + deploy (Fases 1.4/7), runtime SSR (Fase 1). ✔
- **Sem placeholders:** funções e arquivos nomeados; código completo nas tasks de fundação e na entidade de referência; tasks de replicação enumeram cada função/coleção e apontam o template exato. ✔
- **Consistência de tipos:** `CrmProperty`/`PublicProperty`/`Create*Input`/`Update*Input` usados como nos `*.repository.ts` atuais; `stripId`/`withId` consistentes entre Task 3.1 e os repos; `filterPublicProperties` realocado para mappers (puro) para não vazar `server-only` ao client. ✔
- **Risco conhecido:** `import 'server-only'` em `*.public.ts` proíbe importá-los de client components — por isso `SearchContent` usa `filterPublicProperties` dos mappers, e os dados públicos sempre descem de server components por prop. Reforçado nas Tasks 3.7 e 4.5.
