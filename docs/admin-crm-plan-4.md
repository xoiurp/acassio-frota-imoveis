# Plano 4 — Firebase real (auth + dados + imagens)

Tira o `/admin` do modo mock e o conecta ao Firebase: login, gravação real
(Firestore), upload (Storage) e regras de segurança. Os contratos e payloads já
existem (Plano 3/3b) — a troca dos `*Mock` por gravação real é cirúrgica.

## Status (2026-06-26)

Conexão Firebase **concluída e testada** (Etapa 1 parcial). Feito:

- **Projeto Firebase: `acassiofrotaimoveis`** (reusado, não criado do zero;
  `smolka-3705e` foi descartado — inacessível pela conta `gustavobressanin6@gmail.com`).
  `.firebaserc` repontado para `acassiofrotaimoveis`.
- App web "Smolka Web" criado (`appId 1:417123827585:web:7151424345fcb155a5f280`).
- SDK `firebase` (client) instalado.
- `src/lib/firebase.ts` — init client exportando `db` / `auth` / `storage`,
  config via `NEXT_PUBLIC_FIREBASE_*`.
- `.env.local` (ignorado pelo git) com a config real; `.env.example` documentado.
- Firestore `(default)` provisionado em `southamerica-east1` (modo produção).
- Conexão client → Firestore verificada (responde `permission-denied`, ou seja:
  config válida + request chega ao banco; falta auth + rules).

**Direção arquitetural escolhida:** SDK **client-only**, mantendo o site
**estático** (`output: 'export'` preservado). `firebase-admin`/runtime server
**não** foram adotados. Logo, auth do admin roda no client e a proteção vem das
Security Rules — ver ajustes nas Etapas abaixo.

Pendente: Etapa 2 (auth) em diante.

## Pré-requisitos / decisões (Etapa 0)

Antes de escrever código, definir com o Gustavo:

1. ~~**Projeto Firebase**~~ ✅ **RESOLVIDO**: reusado o projeto existente
   `acassiofrotaimoveis` (config já em `.env.local`). Sem service account / Admin
   SDK — o caminho escolhido é client-only (ver item 3).
2. **Método de login** da área admin (escolher um) — PENDENTE:
   - e-mail + senha (criar 1º admin manualmente),
   - Google restrito por allowlist de e-mails,
   - magic link por e-mail.
3. ~~**Hospedagem / runtime**~~ ✅ **RESOLVIDO**: mantém o build **estático**
   (`output: 'export'` preservado). Sem runtime server. Auth e gravação rodam no
   **client** via SDK Firebase; a proteção vem das Security Rules, não de um
   guard server-side. As rotas `/admin/*` continuam estáticas e a proteção é um
   guard client-side (redireciona não autenticado no browser).

## Etapa 1 — Fundação Firebase ✅ CONCLUÍDA

- ✅ Instalar `firebase` (client). `firebase-admin` **não** usado (client-only).
- ✅ `src/lib/firebase.ts` — inicializa o app no browser e exporta `db`/`auth`/
  `storage` (config via env `NEXT_PUBLIC_FIREBASE_*`).
- ✅ `.env.local` com a config real; `.env.example` documentando as chaves.
- ✅ `next.config.ts` mantido em `output: 'export'` (sem runtime server).

## Etapa 2 — Autenticação

- Tela de login em `/admin/login` (Firebase Auth no client).
- Guard **client-side** protegendo `/admin/*` via `onAuthStateChanged`
  (redireciona não autenticado no browser) — sem middleware/cookie de sessão,
  já que o site é estático.
- Logout no `AdminShell`.
- Criar o primeiro usuário admin (no console Firebase).

## Etapa 3 — Persistência (Firestore)

Trocar os `*Mock` por gravação real, módulo a módulo (ordem: Imóveis →
Lançamentos → Clientes → Oportunidades → Produtos → Vitrines). Para cada um:

- Coleção no Firestore espelhando o tipo `Crm*`/entidade.
- `create*` / `update*` reais substituindo `create*Mock` / `update*Mock`
  (mesma assinatura de input — `Create*Input` / `Update*Input` já definidos).
- `list*` / `get*ById` lendo do Firestore.
- Ações de status (publicar/arquivar/reservar/vender) onde aplicável.

Os formulários client e a validação em `src/domain/*-form.ts` permanecem
iguais; muda só a camada `src/lib/repositories/*`.

## Etapa 4 — Imagens (Storage)

- Upload de fotos de imóveis e plantas/imagens de lançamentos.
- Componente de upload no formulário, gravando `ImageAsset[]` (url, path, alt,
  order, isCover) — campos que hoje ficam vazios nos mocks.

## Etapa 5 — Regras de segurança

- Firestore rules: leitura pública só de `status == 'published'`; escrita só
  autenticado/admin.
- Storage rules: leitura pública de imagens publicadas; escrita só admin.
- Nunca expor dados internos (addressPrivate, notas de cliente, etc.) ao público.

## Etapa 6 — Deploy

- Publicar no **Firebase Hosting** (build estático → `out`; `firebase.json` já
  configurado para isso).
- Validar auth, gravação e upload em produção.
- Checklist: segredos só em env, regras aplicadas, primeiro admin funcionando.

## Validação (a cada etapa)

```bash
npm test
npm run lint
npx tsc --noEmit
npm run build
```
