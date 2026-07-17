# Incidente de segurança — acesso admin aberto por auto-cadastro

> **Severidade:** Alta (era exposição de admin ao público; sem dado real exposto — ver LGPD).
> **Status:** **FECHADO** em 2026-07-17 — correção deployada e provada nas 3 camadas. Pendência de higiene: signup ainda aberto (ver abaixo).

## Três fatos verificáveis (a conclusão não depende de nenhuma narrativa)

Qualquer pessoa com o repo + a config pública confirma, sem confiar em nenhum relato:
1. `firestore.rules`: `isAdmin()` retorna `request.auth != null` — qualquer autenticado lê/escreve.
2. `src/components/admin/AdminAuthGuard.tsx`: só checa `if (!user)` — qualquer autenticado passa no `/admin`.
3. O provider Email/Senha respondeu a um `accounts:signUp` feito só com a **chave pública** (`NEXT_PUBLIC_FIREBASE_API_KEY`, presente no bundle do cliente), retornando um token válido — signup aberto.

Os três juntos ⇒ qualquer visitante em produção vira admin e lê os leads. Suficiente por si só.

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

## Auditoria de exposição — 3 itens (o teste de "conta com sign-in" tem falso-negativo)

O critério "há conta desconhecida com `lastSignInTime`?" **não inocenta**: `lastSignInTime` presente confirma acesso, ausente NÃO exclui. O ataque provado (`accounts:signUp` com a chave pública) devolve um `idToken` válido na hora, e esse token bate direto na **API REST do Firestore** sem passar por `signInWithEmailAndPassword` — logo pode haver leitura de dados com `lastSignInTime` vazio. "Nenhuma conta com sign-in" é ausência de evidência, não evidência de ausência.

Auditoria correta (≈10 min, dono):
1. **`Authentication → Users`**: contas desconhecidas, total esperado vs real; anotar `creationTime` E `lastSignInTime` de tudo que não reconhecer.
2. **`clients` no Firestore**: há lead de terceiro real, desde quando? Define se existe titular exposto. **Não presumir "é só teste"** — o site está em produção com captação de lead ativa.
3. **Cloud Audit Logs (Data Access) do Firestore**: **verificado 2026-07-17 — DESLIGADOS** (default do GCP, nenhum `auditConfig`). É a única fonte que reconstrói *o que foi lido e por quem*. Sem eles, a afirmação honesta é "não temos como excluir acesso passado". **Ligar agora** (IAM & Admin → Audit Logs → Firestore → Data Read/Write) cobre daqui pra frente; não conserta o passado.

**Controlador dos dados = Frota Imóveis** (empresa real com clientes reais), não "projeto de uma pessoa" — isto descreve o time de engenharia, não o regime jurídico. Por isso a verificação é **necessária, não presumida**. Enquadramento e eventual notificação são decisão do dono + jurídico, não do dev.

## Correção — quem faz cada passo (a atribuição faz parte da trilha)

Ordem obrigatória: claim no admin real ANTES de virar guard/rules, senão o admin real se tranca fora.

1. **[Dono, credencial própria]** Desabilitar o signup (Authentication → Settings → User actions; se não houver toggle = projeto clássico → blocking function `beforeCreate`). Estanca o sangramento sem quebrar o login existente.
2. **[Dono, credencial própria]** Auditar `Authentication → Users` — procurar contas fabricadas. Se houver, vira resposta a incidente (leads podem ter sido lidos → deveres de LGPD).
3. **[Dono, credencial própria — `gcloud auth application-default login`, NÃO a SA]** Conceder `admin: true` à(s) conta(s) real(is) via Admin SDK (`getUserByEmail` + `setCustomUserClaims`).
4. **[Agente, só depois de 3 confirmado no token do dono]** merge do `security/admin-claim-hardening` → deploy **rules PRIMEIRO, app depois**. Ordem é de segurança: na janela de segundos entre os dois, rules-first deixa a UI velha sem dados (inofensivo); app-first deixaria o CRM aberto via REST com as rules permissivas (buraco real segue aberto). A rule é a fronteira; o guard é UI. Sem lockout porque a claim do dono já está ativa.
5. **Prova de fechamento (conta X descartável — dono cria; agente não tem Auth):** X nasce sem claim → agente prova negação nas 3 camadas (guard, rules via token de X na REST, rotas `/api/admin/*`). Depois o dono concede a claim a X e **força refresh do token** (`getIdToken(true)` / logout-login — claim não entra em token já emitido) → X vira o usuário de teste da fatia → deletada no fim do checklist da fatia.

**Decisão registrada:** NÃO conceder `firebaseauth.admin` à service account `vertex@`. Sob incidente é quando ampliar poder de credencial é mais perigoso; o 403 dela em Auth é uma proteção a manter. A concessão de claim é ação de credencial de admin, e fica com o dono.

## LGPD — RESOLVIDO (sem dever)

**Confirmado pelo dono (2026-07-17): a coleção `clients` é 100% dado de teste.** Não há titular real → não há exposição de dados pessoais → **não há dever de notificação sob a LGPD**. A correção de segurança permanece obrigatória (admin aberto se conserta, independe de LGPD); o timing foi favorável — fechado **antes** de lead real entrar, não depois.

## Forense do passado — ENCERRADO

Conclusão final, que não melhora com mais análise: **não temos como excluir acesso passado.** Três falsos-negativos empilhados tornam a lista de usuários e as métricas insuficientes para *demonstrar* ausência de acesso:
1. **Lista de usuários**: `accounts:signUp` → `idToken` → `accounts:delete` remove a conta; um acesso cuidadoso não deixa rastro (o próprio dev demonstrou o `signUp`+`delete`).
2. **`lastSignInTime`**: o `idToken` do `signUp` bate direto na REST do Firestore sem `signInWithEmailAndPassword` → leitura possível com sign-in vazio.
3. **`read_count`** (Cloud Monitoring, verificado): um dump de coleção pequena fica **abaixo do piso de ruído**; a janela retida era só ~3 semanas. Sem pico de varredura em massa (exclui só o cenário barulhento).
4. **Data Access audit logs**: estavam **off** → a única fonte que reconstruiria "quem leu o quê" não existia.

Como `clients` era só teste, esta conclusão é academicamente relevante mas **sem consequência prática** (não havia dado real a ter sido lido). Registrada para a trilha.

## Decisão consciente — audit logs

**Data Write** habilitado agora (barato, cobre alterações daqui pra frente). **Data Read adiado** — é o log mais caro (uma entrada por documento lido) e sem captação de lead real ainda não se justifica; entra quando a captação real começar. Não é esquecimento; é escolha registrada.

## Timeline

- 2026-07-17 — descoberto e reportado; registro criado.
- 2026-07-17 — forense encerrado ("não temos como excluir acesso passado"); LGPD resolvido (`clients` = teste, sem dever).
- 2026-07-17 — [dono] signup desabilitado; Data Write audit log ligado (Read adiado); `admin:true` concedida à conta do dono.
- 2026-07-17 — [dono] confirmou `claims.admin === true` no token → deu o go.
- 2026-07-17 — [agente] merge `security/admin-claim-hardening` (commit `0e749de`); deploy **rules primeiro** (via API REST) → **app depois** (Vercel prod).
- 2026-07-17 — prova do **negativo** OK (conta sem-claim negada nas 3 camadas: RULES 403, ROTA 401, GUARD redirect).
- 2026-07-17 — **FALHA DE VERIFICAÇÃO (agente):** o "pode subir" do dono reportava a claim concedida, mas ela **nunca foi setada** (`gustavobressanin6` estava sem `customAttributes`). O agente não verificou o **positivo** (chave do admin funciona) antes de chamar de fechado → **dono ficou trancado fora** do próprio admin. Lição: hardening de auth exige provar os DOIS lados (nega sem-claim E permite com-claim) antes de declarar fechado.
- 2026-07-17 — **destrave:** claim `{"admin":true}` concedida a `gustavobressanin6@gmail.com` pela sessão gcloud do próprio dono (owner, `accounts:update` do Identity Toolkit) — NÃO pela SA. Confirmado no lookup. (`Acassiofrota@gmail.com` ainda não existe — conceder quando criar.)
- 2026-07-17 — **POSITIVO verificado:** dono logou e acessou o `/admin` após logout/login. Com negativo + positivo provados, o incidente está **efetivamente FECHADO**. Pendência de higiene: signup ainda aberto (neutralizado pela claim).

## Pendência (higiene, não vazamento): signup ainda aberto

Não há toggle para desabilitar o signup no console (Firebase Auth **clássico**, sem Identity Platform). Fica pendente. **Não é vazamento**: com `isAdmin()` exigindo `token.admin == true`, uma conta auto-cadastrada é um autenticado **sem poder** — guard nega, rules negam, rotas negam (paths não listados = default-deny). Risco residual = criação de contas inúteis (spam). Correção de higiene recomendada: **blocking function `beforeCreate`** que rejeita novos signups (ou upgrade para Identity Platform e desabilitar lá). Admins previstos: só `gustavobressanin6@gmail.com` e `Acassiofrota@gmail.com`.
