# Plano 3 — Formulários mockados (Imóveis)

Este plano adiciona os primeiros formulários de CRUD ao `/admin`, ainda **sem
Firebase e sem persistência real**. O foco é o módulo prioritário: Imóveis.

## Objetivo

Permitir criar e editar imóveis com validação no client, montando o objeto que
*seria* gravado, mas sem escrever em banco. A gravação real entra no Plano 4
(Firebase Auth + Firestore + Storage).

## Rotas criadas

- `/admin/imoveis/novo` — formulário de cadastro
- `/admin/imoveis/[id]/editar` — formulário de edição (com `generateStaticParams`
  para o export estático)

A lista `/admin/imoveis` agora consome `listCrmProperties()` (todos os status,
não só publicados), tem botão "Novo imóvel" e link "Editar" por linha.

## Componentes de formulário reutilizáveis

Em `src/components/admin/form/`:

- `AdminFormSection` — agrupa campos em blocos com título/descrição
- `AdminFormActions` — botões de submit/cancelar + aviso de persistência pendente
- `AdminFormFields` — campos burros de UI:
  - `AdminFieldShell` (label + erro + helper)
  - `AdminTextField`
  - `AdminTextarea`
  - `AdminNumberField`
  - `AdminCurrencyField` (BRL, guarda dígitos crus no estado)
  - `AdminSelect`
  - `AdminToggleField`

O formulário de imóvel concreto fica em `src/components/admin/PropertyForm.tsx`
(client component).

## Lógica de domínio (testável)

`src/domain/property-form.ts`:

- `PropertyFormState` — estado do form (tudo string/boolean, como o DOM entrega)
- `EMPTY_PROPERTY_FORM` — estado inicial do cadastro
- `propertyToFormState(property)` — converte um `CrmProperty` para edição
- `parsePropertyForm(state)` — valida e converte para `CreatePropertyInput`
- `PROPERTY_STATUS_OPTIONS`, `PROPERTY_PURPOSE_OPTIONS`

Regras client-side mínimas:

- Texto obrigatório não vazio (título, código, descrição, categoria, região,
  cidade, bairro, endereço público)
- Preço obrigatório e > 0 **quando** "exibir valor" está marcado; quando
  desmarcado, vira `price: 0` + `priceVisible: false`
- Dormitórios e banheiros obrigatórios (>= 0)
- Área privativa obrigatória (> 0)
- Opcionais vazios viram `undefined`
- Diferenciais (`amenities`) separados por vírgula, trim e descarte de vazios

## Payloads

Em `src/types/property.ts`:

- `CreatePropertyInput` — só os campos editáveis pelo corretor (id, slug,
  timestamps, autoria e imagens ficam para a persistência)
- `UpdatePropertyInput` — igual ao de criação (o id chega à parte)

## Repository (mock, sem persistir)

Em `src/lib/repositories/properties.repository.ts`:

- `listCrmProperties()` — todos os imóveis do CRM
- `getCrmPropertyById(id)`
- `buildCrmPropertyFromInput(input, { id?, existing? })` — monta o `CrmProperty`
  que seria gravado (gera slug, preserva campos não-editáveis na edição)
- `createPropertyMock(input)` / `updatePropertyMock(id, input)` — retornam
  `{ persisted: false, reason: 'firebase-not-connected', property }`

O formulário mostra um preview do objeto montado e a mensagem de que salvar
será ativado com o Firebase.

## Testes

- `src/domain/property-form.test.ts` — validação e round-trip do estado
- `src/lib/repositories/properties-admin.repository.test.ts` — mock create/update

Config de testes nova: `vitest.config.ts` (resolve o alias `@/` e roda em
ambiente node).

## Próximo plano sugerido

Plano 3b — replicar o mesmo padrão (form + domain + mock repo + rotas
novo/editar) para os demais módulos, em ordem de prioridade:

1. Lançamentos
2. Clientes
3. Oportunidades
4. Produtos
5. Vitrines

Plano 4 — plugar Firebase (Auth, Firestore, Storage) e regras de segurança,
trocando os `*Mock` por gravação real e adicionando upload de imagens.

## Validação

```bash
npm test
npm run lint
npx tsc --noEmit
npm run build
```
