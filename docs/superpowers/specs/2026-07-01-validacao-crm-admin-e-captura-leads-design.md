# Validação do CRM/admin + captura real de leads

**Data:** 2026-07-01
**Branch:** `feat/plano-4-firebase`
**Objetivo:** garantir que o dashboard de administração é real — nenhum cadastro
falso, nenhum fluxo decorativo — nas três frentes prioritárias: publicação de
imóveis, lançamentos/empreendimentos e coleta de leads na aba Clientes.

## Contexto

A área admin já tem CRUD real contra o Firestore (`properties`, `developments`,
`products`, `showcases`, `clients`, `opportunities`) via client SDK, e o site
público já lê dados reais via Admin SDK (server-side, `status == 'published'`).

O gap grave está nos **leads**: os formulários públicos não persistem nada.
- `LeadCapture` (home) valida e mostra "Pronto! Você está na lista" **sem gravar**
  (há comentário explícito adiando a persistência).
- `ContactPanel` (contato) só abre o WhatsApp.
- `DetailContactCard` (imóvel) é só link de WhatsApp, sem formulário.

O tipo `Lead` existe em `src/types/lead.ts` mas é órfão (sem coleção, sem
repositório, sem `createLead`).

## Decisões travadas (brainstorming)

1. **Escopo:** as três frentes entram; a captura de leads é construção nova.
2. **Dados mock:** ficam como dados de teste por ora. A limpeza/substituição por
   dados reais acontece perto do go-live, fora deste trabalho. O foco aqui é o
   fluxo ser real, não o banco estar vazio.
3. **Destino do lead:** grava direto na coleção `clients` existente, marcado pela
   origem. Sem coleção `leads` nova, sem aba nova.
4. **Validação:** manual — subir o app e testar cada fluxo no navegador com
   evidência. Mais um teste Vitest no parser/mapper do lead.
5. **Card do imóvel:** nesta entrega fica só com WhatsApp. O mini-form "tenho
   interesse" fica planejado como próximo passo (ver "Fora de escopo").
6. **Anti-spam:** honeypot + validação de payload no servidor. Sem captcha, sem
   rate-limit (adiar até haver abuso real).

## Estrutura de fases

### Fase 0 — Ambiente
Subir o app local (`npm run dev`) com o `.env.local` existente e confirmar
conexão real com o Firestore `acassiofrotaimoveis`. Pré-requisito da auditoria.

### Fase 1 — Auditoria manual (sem código)
Passada manual nos três fluxos. **Saída:** lista de gaps confirmados que define o
escopo exato da Fase 3.

Roteiro:
- **Imóveis:** login admin → criar imóvel → upload de imagem (R2) → publicar
  (`status`) → conferir presença em `/busca`, home, `/imovel/[slug]` e na página
  da região → editar → arquivar e confirmar que **some** do público.
- **Lançamentos:** mesmo roteiro para `developments` em `/lancamentos`.
- **Leads/Clientes:** confirmar que os 3 formulários não gravam; testar cadastro
  **manual** na aba Clientes ponta a ponta.
- **Bug suspeito:** imóvel com `regionId`/`categoryId` fora das taxonomias
  hardcoded — confirmar se some silenciosamente do público (o mapper
  `toPublicProperty` retorna `null` quando não resolve a taxonomia).

### Fase 2 — Construir captura de leads

**Fluxo:** formulário público → `POST /api/lead` → grava em `clients` via Admin
SDK. O visitante não tem login e as rules exigem auth para escrever, então a
gravação passa pelo servidor (mesmo padrão de `/api/admin/upload`).

**Componentes novos / alterados:**
- `src/app/api/lead/route.ts` — route handler `POST`. Valida payload, checa
  honeypot, mapeia para `Client`, grava via `adminDb`. Retorna 200/400.
- `src/lib/repositories/clients.public.ts` (`server-only`) — `createLeadAsClient`
  usando `adminDb` (a escrita pública não pode usar o client SDK).
- `src/domain/lead-form.ts` — parser/validação puro (`parseLeadForm`) + mapeamento
  lead → `CreateClientInput`. É a lógica não-trivial que ganha teste Vitest.
- `LeadCapture` e `ContactPanel` passam a chamar `/api/lead` e mostrar
  **sucesso/erro reais**. O `ContactPanel` mantém a abertura do WhatsApp **e**
  grava o lead.

**Mapeamento lead → Client:**
| Campo Client | Origem |
|---|---|
| `name` | do form quando houver; no `LeadCapture` (só contato, sem nome) usar o próprio contato como `name` (ex.: o e-mail ou o telefone digitado), para o Client ficar identificável na lista |
| `email` / `phone` | do form |
| `source` | `home` \| `contato` \| `imovel:<slug>` |
| `notes` | mensagem do form |
| `tags` | `['lead-site', 'novo']` |
| `type` | `'other'` |

Assim o lead aparece na aba Clientes marcado pela origem e filtrável pela tag
`novo`. O campo `source` já existe em `Client`.

**Anti-spam:** campo honeypot oculto (bots preenchem, humanos não) + validação
server-side de e-mail/telefone. Payload inválido → 400.

### Fase 3 — Corrigir gaps confirmados
Escopo exato definido pela Fase 1. Já provável:
- Tornar o descarte de imóvel com taxonomia inválida **visível** (log/aviso no
  servidor) em vez de silencioso, para o Acássio não "perder" imóveis sem saber.

## Tratamento de erro

- Rota `/api/lead`: payload inválido → 400 com mensagem; honeypot preenchido →
  200 silencioso (não revela ao bot que foi barrado); erro de gravação → 500.
- Frontend: estado de erro real substitui o sucesso fingido. Falha de rede mostra
  mensagem e mantém o formulário preenchido.

## Testes

- `src/domain/lead-form.test.ts` — parser: e-mail válido/inválido, telefone com
  DDD, honeypot, mapeamento para `CreateClientInput` com `source`/`tags`
  corretos.
- Restante: validação **manual** no navegador (admin + site), com evidência.

## Fora de escopo (planejado para depois)

- **Mini-form "tenho interesse" no `DetailContactCard`** (imóvel): reaproveitará
  `/api/lead` e `parseLeadForm`, passando `source: 'imovel:<slug>'` e
  `propertyId`. A rota e o parser já ficam prontos para isso nesta entrega.
- Limpeza dos dados mock e substituição por dados reais (go-live).
- Rate-limit / captcha na rota de lead (só se houver abuso).
- Firestore rules restritivas por allowlist de admin (item do Plano 4, à parte).
