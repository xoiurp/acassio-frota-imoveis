# Plano 2 — Base do Admin CRM

Este plano adiciona uma rota `/admin` em modo preview/read-only, sem Firebase e sem persistência real.

## Objetivo

Criar o esqueleto do CRM imobiliário por trás da vitrine pública:

- Dashboard
- Imóveis
- Lançamentos
- Produtos
- Vitrines
- Clientes
- Oportunidades

A UI do admin consome os mesmos repositories que simulam a futura fonte Firestore.

## Rotas criadas

- `/admin`
- `/admin/imoveis`
- `/admin/lancamentos`
- `/admin/produtos`
- `/admin/vitrines`
- `/admin/clientes`
- `/admin/oportunidades`

## Estado atual

- Read-only
- Dados vêm de `src/lib/data/mock/*`
- Repositories em `src/lib/repositories/*`
- Sem autenticação
- Sem Firebase
- Sem upload
- Sem formulários persistentes

## Contratos futuros de CRUD

### Imóveis

Ações futuras:

- criar imóvel
- editar imóvel
- publicar/despublicar
- reservar
- marcar como vendido
- arquivar
- gerenciar imagens
- associar a vitrines

Contrato base:

- `CrmProperty`
- `PublicProperty`
- `PublicPropertyFilters`

### Lançamentos

Ações futuras:

- criar empreendimento
- editar plantas/unidades
- publicar lançamento
- anexar imagens e plantas
- relacionar imóveis/unidades

Contrato base:

- `Development`
- `DevelopmentStatus`

### Produtos

Ações futuras:

- criar oferta comercial/editorial
- ordenar na vitrine
- definir CTA
- publicar/despublicar

Contrato base:

- `Product`
- `ProductType`

### Vitrines

Ações futuras:

- criar vitrine manual
- criar vitrine dinâmica por filtro
- escolher placement
- ordenar itens
- publicar/despublicar

Contrato base:

- `Showcase`
- `ShowcasePlacement`
- `ShowcaseMode`
- `ShowcaseItemType`

### Clientes

Ações futuras:

- criar cliente
- editar contato
- classificar perfil
- adicionar tags/notas
- atribuir responsável
- vincular oportunidades

Contrato base:

- `Client`
- `ClientType`

### Oportunidades

Ações futuras:

- criar oportunidade
- mover etapa do funil
- vincular imóveis/lançamentos
- registrar próxima ação
- marcar ganho/perdido

Contrato base:

- `Opportunity`
- `OpportunityStage`
- `OpportunityType`

## Próximo plano sugerido

Plano 3 deve implementar os formulários mockados sem Firebase:

1. Criar rotas `novo` e `[id]/editar` por módulo prioritário.
2. Criar componentes de formulário reutilizáveis.
3. Validar campos no client.
4. Ainda não persistir em Firestore.
5. Definir payloads para `create*` e `update*` nos repositories.
6. Só depois plugar Firebase Auth/Firestore/Storage.

## Validação

Use:

```bash
npm test
npm run lint
npx tsc --noEmit
npm run build
```
