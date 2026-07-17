import 'server-only'
import type { NextRequest } from 'next/server'
import { verifyFirebaseIdToken } from '@/lib/firebase/verify-id-token'

/**
 * True se a requisição traz um Firebase ID token de admin (custom claim
 * `admin: true`, exigida dentro de verifyFirebaseIdToken). Rotas /api/admin/*.
 */
export async function isAdminRequest(req: NextRequest): Promise<boolean> {
  const authz = req.headers.get('authorization')
  const token = authz?.startsWith('Bearer ') ? authz.slice(7) : null
  if (!token) return false
  try {
    await verifyFirebaseIdToken(token)
    return true
  } catch {
    return false
  }
}
