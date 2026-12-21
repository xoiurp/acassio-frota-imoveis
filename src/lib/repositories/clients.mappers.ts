import { draftId } from './mock-persist'
import { normalizeEmail, normalizePhone } from '@/domain/crm'
import type { Client, CreateClientInput } from '../../types/client'

/**
 * Monta o Client que SERIA gravado a partir do payload do formulário.
 * `createdAt` é preservado na edição; `updatedAt` é sempre atualizado.
 * No admin real o id vem do Firestore.
 */
export function buildClientFromInput(
  input: CreateClientInput,
  options: { id?: string; existing?: Client } = {},
): Client {
  const now = new Date().toISOString()
  const existing = options.existing
  const id = options.id ?? existing?.id ?? draftId('client')

  return {
    id,
    name: input.name,
    email: input.email,
    phone: input.phone,
    whatsapp: input.whatsapp,
    document: input.document,
    type: input.type,
    source: input.source,
    normalizedEmail: input.normalizedEmail ?? normalizeEmail(input.email) ?? existing?.normalizedEmail,
    normalizedPhone:
      input.normalizedPhone ?? normalizePhone(input.phone ?? input.whatsapp) ?? existing?.normalizedPhone,
    leadSources: input.leadSources ?? existing?.leadSources,
    leadNotes: input.leadNotes ?? existing?.leadNotes,
    lastInteractionAt: input.lastInteractionAt ?? existing?.lastInteractionAt,
    tags: input.tags,
    notes: input.notes,
    assignedTo: input.assignedTo,
    createdAt: existing?.createdAt ?? now,
    updatedAt: now,
  }
}
