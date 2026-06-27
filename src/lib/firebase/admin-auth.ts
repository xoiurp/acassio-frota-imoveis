import 'server-only'
import { getAuth } from 'firebase-admin/auth'
import { adminApp } from './admin'

/**
 * Admin SDK — Auth. SEPARADO do `./admin` (Firestore) de propósito:
 * `firebase-admin/auth` puxa jwks-rsa→jose (ESM-only) e quebra no runtime
 * serverless. Só a rota de upload (que verifica o ID token) importa isto, então
 * as páginas públicas nunca carregam esse caminho.
 */
export const adminAuth = getAuth(adminApp)
