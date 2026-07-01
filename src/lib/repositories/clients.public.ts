import 'server-only'
import { adminDb } from '@/lib/firebase/admin'
import { stripId } from './firestore-mappers'
import { buildClientFromInput } from './clients.mappers'
import type { CreateClientInput } from '../../types/client'

/** Grava um lead público como documento em `clients` (server-side, Admin SDK). */
export async function createLeadAsClient(input: CreateClientInput): Promise<string> {
  const ref = adminDb.collection('clients').doc() // id automático
  const client = buildClientFromInput(input, { id: ref.id })
  await ref.set(stripId(client))
  return ref.id
}
