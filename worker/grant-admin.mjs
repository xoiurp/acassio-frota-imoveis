/**
 * Concede a custom claim `admin: true` a uma conta do Firebase Auth.
 * RODAR COM A SUA PRÓPRIA CREDENCIAL (dono do projeto), não com a SA do worker.
 *
 * Passos:
 *   1) gcloud auth application-default login        (login como owner no navegador)
 *   2) (garanta que GOOGLE_APPLICATION_CREDENTIALS NÃO esteja setada no shell)
 *   3) cd worker && node grant-admin.mjs voce@seuemail.com
 *
 * Depois: a conta precisa deslogar e logar de novo (ou aguardar ~1h) para o
 * token de sessão passar a carregar a claim.
 */
import { initializeApp, getApps } from 'firebase-admin/app'
import { getAuth } from 'firebase-admin/auth'

const email = process.argv[2]
if (!email) {
  console.error('uso: node grant-admin.mjs <email-do-admin>')
  process.exit(1)
}

const auth = getAuth(getApps().length ? getApps()[0] : initializeApp())
const user = await auth.getUserByEmail(email)
await auth.setCustomUserClaims(user.uid, { admin: true })
const fresh = await auth.getUser(user.uid)
console.log('OK — claim concedida:', email, '| uid:', user.uid, '| claims:', JSON.stringify(fresh.customClaims))
console.log('Faça logout/login no /admin para o token refletir a claim.')
