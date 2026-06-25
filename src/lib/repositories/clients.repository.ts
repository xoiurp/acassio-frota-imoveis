import { CLIENTS_SEED } from '../data/mock/clients.seed'
import { draftId, mockPersist, type MockPersistResult } from './mock-persist'
import type { Client, CreateClientInput, UpdateClientInput } from '../../types/client'

export function listClients() {
  return CLIENTS_SEED
}

export function getClientById(id: string) {
  return CLIENTS_SEED.find((client) => client.id === id)
}

/**
 * Monta o Client que SERIA gravado a partir do payload do formulário.
 * Não persiste — Firestore entra no Plano 4.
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
    tags: input.tags,
    notes: input.notes,
    assignedTo: input.assignedTo,
    createdAt: existing?.createdAt ?? now,
    updatedAt: now,
  }
}

export function createClientMock(input: CreateClientInput): MockPersistResult<Client> {
  return mockPersist(buildClientFromInput(input))
}

export function updateClientMock(
  id: string,
  input: UpdateClientInput,
): MockPersistResult<Client> {
  const existing = getClientById(id)
  return mockPersist(buildClientFromInput(input, { id, existing }))
}
