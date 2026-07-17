import 'server-only'
import { createRemoteJWKSet, jwtVerify, type JWTPayload } from 'jose'

/**
 * Verifica o Firebase ID token SEM `firebase-admin/auth`.
 *
 * Motivo: `firebase-admin/auth` arrasta jwks-rsa→jose e, no runtime serverless
 * da Vercel, o `require()` (CJS) tentando carregar a `jose` (ESM-only) estoura
 * `ERR_REQUIRE_ESM`, quebrando a rota de upload. Aqui importamos a `jose`
 * diretamente como ESM (o bundler resolve certo) e validamos o JWT contra as
 * chaves públicas do Google — assinatura RS256, issuer, audience e expiração.
 */
const PROJECT_ID = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID

// JWKS público dos Firebase ID tokens (formato JWK).
const JWKS = createRemoteJWKSet(
  new URL('https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com'),
)

export async function verifyFirebaseIdToken(token: string): Promise<JWTPayload> {
  if (!PROJECT_ID) throw new Error('NEXT_PUBLIC_FIREBASE_PROJECT_ID ausente')

  const { payload } = await jwtVerify(token, JWKS, {
    issuer: `https://securetoken.google.com/${PROJECT_ID}`,
    audience: PROJECT_ID,
    algorithms: ['RS256'],
  })

  // Firebase exige `sub` (uid) não-vazio; exp/nbf já são checados pelo jwtVerify.
  if (typeof payload.sub !== 'string' || payload.sub.length === 0) {
    throw new Error('token inválido: sub ausente')
  }

  // Admin = custom claim `admin: true` (não "qualquer autenticado"). Ver
  // docs/security-incident-2026-07-17-admin-signup.md. Toda rota /api/admin/*
  // que verifica o token herda esta exigência.
  if (payload.admin !== true) {
    throw new Error('token sem privilégio admin')
  }
  return payload
}
