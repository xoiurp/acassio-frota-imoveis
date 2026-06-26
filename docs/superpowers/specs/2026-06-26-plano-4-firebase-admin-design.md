# Plano 4 — Firebase real: admin com persistência + público dinâmico

**Data:** 2026-06-26
**Status:** Design aprovado, aguardando plano de implementação
**Projeto Firebase:** `acassiofrotaimoveis` (Firestore `(default)` em `southamerica-east1`)

## Objetivo

Tirar o `/admin` do modo mock e conectá-lo ao Firebase com persistência real, e
fazer o site público refletir **imediatamente** o que o corretor cadastra. Os
contratos (`src/types/*`) e a validação de formulários (`src/domain/*`) já
existem do Plano 3/3b e **não mudam** — a troca é na camada de dados, no runtime
e no hosting.

## Decisões (travadas no brainstorm)

1. **Auth:** e-mail + senha. Todo usuário criado = admin (sem allowlist / sem
   custom claims). 1º admin e o provedor Email/Password criados à mão no console.
2. **Público dinâmico:** o site público lê o Firestore **ao vivo**; cadastro do
   corretor aparece na hora. Isso exige runtime server (ver #4).
3. **Escopo:** as 6 entidades de uma vez (Imóveis, Lançamentos, Clientes,
   Oportunidades, Produtos, Vitrines) + upload de imagens (Storage).
4. **Runtime:** **sair do `output: 'export'`** → app Next com servidor (SSR).
   Deploy em **Firebase App Hosting**.

> Estas decisões **superam** a nota anterior "manter export estático / só admin
> grava" (Plano 4 doc antigo e memória do projeto), que ficou obsoleta.

## Arquitetura

```
                       ┌─────────────────────────────┐
  Cliente do site ───▶ │ Páginas públicas (SERVER)   │
  (browser, anônimo)   │  server components          │
                       │  leem via firebase-admin    │──▶ Firestore (read)
                       └─────────────────────────────┘
                       ┌─────────────────────────────┐
  Corretor (admin) ──▶ │ /admin/* (CLIENT)           │
  (browser, logado)    │  client components          │
                       │  Auth + client SDK          │──▶ Firestore (read/write)
                       │                             │──▶ Storage (upload)
                       └─────────────────────────────┘
```

- **Público = server-side, Admin SDK.** Renderiza no servidor a cada request,
  lendo o Firestore com o Admin SDK (confiável, ignora as rules). Entrega HTML
  pronto → SEO e preview de link preservados, conteúdo sempre vivo.
- **Admin = client-side, client SDK.** Login e CRUD rodam no browser com o SDK
  client, autenticado. A proteção real é a Firestore Rule; o guard de UI é UX.
- **Fronteira rígida:** o `firebase-admin` é `server-only` e **nunca** entra no
  bundle do browser.

## Componentes / arquivos

### Runtime e config
- `next.config.ts`: remover `output: 'export'` e `images.unoptimized`; adicionar
  o hostname do Firebase Storage em `images.remotePatterns`.
- `apphosting.yaml`: config do Firebase App Hosting (env vars, runtime).
- `firebase.json`: remover o bloco de Hosting estático; adicionar `firestore` e
  `storage` (rules). App Hosting é gerenciado à parte.

### Firebase SDKs
- `src/lib/firebase.ts` — **já existe** (client SDK: `db`/`auth`/`storage`).
- `src/lib/firebase/admin.ts` — **novo**, Admin SDK server-side. Service account
  via env (App Hosting injeta credencial; em dev, `GOOGLE_APPLICATION_CREDENTIALS`
  ou JSON em env). Marcado `import 'server-only'`.

### Coleções Firestore
Uma por entidade: `properties`, `developments`, `clients`, `opportunities`,
`products`, `showcases`.
- **Doc id**: registros criados pelo admin usam id automático do Firestore; a
  migração dos seeds preserva os ids existentes (`setDoc` com o id do seed) para
  ser idempotente. `slug` é sempre campo (não é o id).
- **Timestamps** = strings ISO (`createdAt`/`updatedAt`/`publishedAt`), mantendo
  o contrato `TimestampLike = string`.
- **Taxonomias** (regiões, categorias) ficam como constantes em código
  (`src/domain/taxonomies.ts` + seeds), **não** vão pro Firestore nesta fase.

### Camada de repositórios (split por audiência)
Para garantir a fronteira server/client, separar por arquivo:
- `*.public.ts` (server, Admin SDK, `server-only`) — projeções públicas, só
  `status == 'published'`. Ex.: `listPublicProperties`, `getPublicPropertyBySlug`,
  `listFeaturedProperties`, `listPropertiesByRegion`.
- `*.admin.ts` (client, client SDK) — CRUD completo (todos os status). Funções
  **async** com as mesmas assinaturas de input já definidas (`Create*Input` /
  `Update*Input`). Some o envelope `mockPersist`/`{persisted:false}`.
  - `list*` → `getDocs`; `get*ById` → `getDoc`; `create*` → `addDoc`/`setDoc`;
    `update*` → `updateDoc`. Ações de status onde aplicável.
  - O mapeamento já existente (ex.: `buildCrmPropertyFromInput`) é reaproveitado;
    só a persistência troca.

### Auth (admin)
- `/admin/login` (client) — `signInWithEmailAndPassword`.
- Guard client (`onAuthStateChanged`) envolvendo `/admin/*`: carregando → spinner;
  sem usuário → redireciona p/ `/admin/login`; com usuário → renderiza. O
  `/admin/login` fica fora do guard (sem loop).
- Logout no `AdminShell` (`signOut`).
- Rotas de edição seguem `[/admin/<entidade>/[id]/editar]` (path param) — sem
  restrição de export estático, sem gambiarra de query-param.

### Storage (imagens)
- Upload nos forms de Imóveis e Lançamentos: `uploadBytes` em
  `properties/{id}/{arquivo}` (idem developments) → `getDownloadURL` → monta
  `ImageAsset` (id, url, path, alt, order, isCover) → grava o array no doc.
- Fluxo do "novo": cria o doc (pega o id) → upload → atualiza `images`.
- Capa = primeira imagem ou toggle `isCover`.

### Migração de dados (seed → Firestore)
- Script único (Admin SDK) que escreve os seeds atuais
  (`src/lib/data/mock/*.seed.ts`) nas coleções, para o público ter conteúdo no
  dia 1. Idempotente via `setDoc` com o id do seed (re-rodar não duplica).

## Regras de segurança

**Firestore (`firestore.rules`)** — leitura pública não passa aqui (é server via
Admin SDK). O client só é o admin:
```
match /{collection}/{doc} {
  allow read, write: if request.auth != null;
}
```
restrito às 6 coleções.

**Storage (`storage.rules`)** — o público exibe as fotos:
```
match /{entity}/{id}/{file} {
  allow read: if true;
  allow write: if request.auth != null;
}
```

Deploy: `firebase deploy --only firestore:rules,storage:rules`.

## Fluxo de dados (caso de uso central)

1. Corretor loga em `/admin/login`.
2. Cria/edita imóvel em `/admin/imoveis/...` → client SDK grava no Firestore
   (rules exigem auth) e faz upload das fotos no Storage.
3. Cliente anônimo acessa `/imovel/<slug>` → server component lê o Firestore via
   Admin SDK e renderiza o HTML já populado.
4. Como a leitura pública é a cada request, a alteração do corretor aparece **na
   próxima visita/refresh**, sem rebuild.

## Tratamento de erros

- **Admin:** falha de auth → mensagem na tela de login. Falha de escrita
  (rede/permissão) → erro no form, sem redirect, dados preservados.
- **Público:** imóvel inexistente/`slug` inválido → `notFound()` (404). Falha de
  leitura Firestore → página de erro do segmento (`error.tsx`).
- `firebase-admin` nunca importado no client (guard `server-only` falha o build
  se violado).

## Testes

- `src/domain/*` e `src/types/*` inalterados — testes existentes seguem válidos.
- Repos: teste de **mapeamento puro** (input → shape do doc) sem DB viva.
  Integração com **Firebase Emulator** fica como passo seguinte.
- ⚠️ **Ambiente:** vitest 4 está com o binding nativo do Rolldown quebrado nesta
  máquina (`rolldown-binding.win32-x64-msvc.node` ausente). Consertar
  (`npm rebuild rolldown` ou reinstalar) antes de rodar a suíte.

## Não muda

`src/domain/*`, `src/types/*`, a estrutura de rotas do admin, e a UI/estilo das
páginas (público e admin) além do necessário para ler/gravar dados reais.

## Passos manuais do Gustavo (fora do código)

1. Console Firebase → Authentication → habilitar **Email/Password** e criar o 1º
   usuário admin.
2. Garantir billing/plano compatível com **App Hosting** no projeto
   `acassiofrotaimoveis`.

## Fora de escopo (próximos planos)

- ISR / cache com revalidação on-publish (otimização do SSR dinâmico).
- Sessão server-cookie + guard server-side para o admin (endurecimento).
- Migrar regiões/categorias para o Firestore (CRUD de taxonomias).
- Testes de integração com emulador.
