# Incidente de segurança — acesso admin aberto por auto-cadastro

> **Severidade:** Alta (exposição de dados pessoais em produção).
> **Status:** aberto — mitigação e correção em andamento.

## O que estava exposto

O painel `/admin/*` e as coleções do Firestore tratavam **qualquer usuário autenticado como admin**, e o **auto-cadastro (signup) do Firebase Auth estava aberto**:

- `AdminAuthGuard` só checa `if (!user)` — qualquer autenticado passa.
- `firestore.rules` `isAdmin()` = `request.auth != null` — qualquer autenticado lê/escreve.
- Provider Email/Senha com signup aberto: **provado** criando uma conta via `accounts:signUp` usando apenas a **chave pública** (`NEXT_PUBLIC_FIREBASE_API_KEY`, que está no bundle do cliente) e recebendo um token válido (a conta de prova foi auto-deletada em seguida).

**Consequência:** qualquer visitante do site em produção podia se cadastrar (mesmo sem UI de cadastro — via API com a chave pública) e obter leitura e escrita de todo o CRM: `properties`, `developments`, `products`, `showcases`, `opportunities` e principalmente **`clients` — os leads capturados, com nome, telefone e e-mail (dados pessoais)**.

## Janela de exposição

Desde que o modelo de auth do admin foi ao ar em produção (o guard "qualquer autenticado = admin" existe desde a construção do `/admin`). Data exata a confirmar pelo histórico de deploy/git. **Não foi feita auditoria de contas criadas** (a SA não tem permissão de Auth, por design) — recomenda-se listar os usuários do Firebase Auth em busca de contas inesperadas.

## Descoberta

2026-07-17, durante a revisão de segurança que precedia a criação de um usuário de teste para o editor de lançamentos. A verificação (ler as três camadas + provar o signup pela chave pública) foi o que expôs o problema.

## Mitigação (estanca o sangramento — ação do dono do projeto)

1. **Desabilitar o signup** no Firebase Auth. Não quebra os admins reais (o login só usa `signInWithEmailAndPassword`).

## Correção estrutural (admin por custom claim)

2. Conceder `admin: true` à(s) conta(s) real(is) — feito pelo dono com a própria credencial (não pela SA).
3. `AdminAuthGuard`, `isAdmin()` das rules e rotas `/api/admin/*` passam a exigir `claims.admin === true`.
4. Deploy + verificação: conta sem a claim → 403/redirect no `/admin` e negação nas rules.

## LGPD

As coleções `clients`/leads contêm dados pessoais (nome, telefone, e-mail). Dependendo do volume e de quem são os titulares, pode haver uma avaliação/《notificação》de LGPD que é **do cliente**, não do time de dev. Registrado aqui como diligência; não é alarme.

## Timeline

- 2026-07-17 — descoberto e reportado; registro criado.
- (pendente) — signup desabilitado.
- (pendente) — claim concedida ao admin real.
- (pendente) — guard/rules/rotas exigindo claim, deployado e verificado.
