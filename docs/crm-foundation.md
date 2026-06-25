# Fundação CRM-first

Este projeto usa o frontend público atual como vitrine de uma futura base CRM imobiliária.

## Princípio

O CRM/admin será a fonte da verdade. O site público deve consumir apenas projeções públicas dos dados publicados.

- `/admin` futuramente cria e gerencia imóveis, lançamentos, produtos, vitrines, clientes e oportunidades.
- Repositories em `src/lib/repositories/` isolam a UI da origem real dos dados.
- Seeds em `src/lib/data/mock/` simulam o futuro Firestore sem acoplar componentes ao mock.
- Tipos em `src/types/` modelam entidades CRM-first e projeções públicas.
- Taxonomias canônicas ficam em `src/domain/taxonomies.ts`.

## Camadas

1. Domínio
   - `src/types/*`
   - `src/domain/taxonomies.ts`

2. Dados temporários
   - `src/lib/data/mock/*`

3. Boundary de acesso
   - `src/lib/repositories/*`

4. Interface pública
   - `src/app/*`
   - `src/components/*`

## Entidades preparadas

- Property / Imóvel
- Development / Lançamento
- Product / Produto
- Showcase / Vitrine
- Client / Cliente
- Lead / Lead
- Opportunity / Oportunidade
- Region / Região
- Category / Categoria
- AdminUser / Usuário admin

## Repositories atuais

- `properties.repository.ts`
- `regions.repository.ts`
- `categories.repository.ts`
- `showcases.repository.ts`
- `site-config.repository.ts`

## Regras de implementação

- Componentes não devem importar seeds diretamente.
- Componentes não devem depender de `MOCK_PROPERTIES`.
- Valores internos de filtro devem usar slugs canônicos, não labels humanos.
- Dados privados do CRM não devem entrar na projeção pública `PublicProperty`.
- O futuro Firebase deve substituir a implementação interna dos repositories, não os componentes.

## Validação

Use:

```bash
npm test
npm run lint
npx tsc --noEmit
npm run build
```
