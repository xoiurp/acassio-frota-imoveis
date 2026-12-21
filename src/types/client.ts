import type { TimestampLike } from './common'

export type ClientType = 'buyer' | 'seller' | 'investor' | 'owner' | 'tenant' | 'other'

export type Client = {
  id: string
  name: string
  email?: string
  phone?: string
  whatsapp?: string
  document?: string
  type: ClientType
  source?: string
  normalizedEmail?: string
  normalizedPhone?: string
  leadSources?: string[]
  leadNotes?: string[]
  lastInteractionAt?: TimestampLike
  tags: string[]
  notes?: string
  assignedTo?: string
  createdAt: TimestampLike
  updatedAt: TimestampLike
}

/** Payload de criação/edição de cliente no futuro CRM (sem id/timestamps). */
export type CreateClientInput = {
  name: string
  email?: string
  phone?: string
  whatsapp?: string
  document?: string
  type: ClientType
  source?: string
  normalizedEmail?: string
  normalizedPhone?: string
  leadSources?: string[]
  leadNotes?: string[]
  lastInteractionAt?: TimestampLike
  tags: string[]
  notes?: string
  assignedTo?: string
}

export type UpdateClientInput = CreateClientInput
