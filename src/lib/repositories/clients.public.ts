import 'server-only'
import { FieldValue } from 'firebase-admin/firestore'
import { adminDb } from '@/lib/firebase/admin'
import { stripId } from './firestore-mappers'
import { buildClientFromInput } from './clients.mappers'
import type { CreateClientInput } from '../../types/client'

export type LeadResult = { id: string; isNew: boolean }

/**
 * Grava um lead público em `clients` (Admin SDK). Deduplica por e-mail (e, na
 * falta dele, telefone): o mesmo contato não vira dois registros — o retorno
 * atualiza o contato existente (histórico em `leadNotes`/`leadSources`).
 */
export async function createLeadAsClient(input: CreateClientInput): Promise<LeadResult> {
  const col = adminDb.collection('clients')
  const email = input.email?.trim()
  const phone = input.phone?.trim()

  let existingId: string | null = null
  if (email) {
    const snap = await col.where('email', '==', email).limit(1).get()
    if (!snap.empty) existingId = snap.docs[0]!.id
  }
  if (!existingId && phone) {
    const snap = await col.where('phone', '==', phone).limit(1).get()
    if (!snap.empty) existingId = snap.docs[0]!.id
  }

  if (existingId) {
    // contato já existe: registra o novo interesse sem duplicar o registro
    await col.doc(existingId).set(
      {
        updatedAt: new Date().toISOString(),
        tags: FieldValue.arrayUnion('retorno'),
        ...(input.notes ? { leadNotes: FieldValue.arrayUnion(input.notes) } : {}),
        ...(input.source ? { leadSources: FieldValue.arrayUnion(input.source) } : {}),
      },
      { merge: true },
    )
    return { id: existingId, isNew: false }
  }

  const ref = col.doc()
  const client = buildClientFromInput(input, { id: ref.id })
  await ref.set(stripId(client))
  return { id: ref.id, isNew: true }
}
