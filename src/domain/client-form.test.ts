import { describe, expect, it } from 'vitest'
import {
  EMPTY_CLIENT_FORM,
  clientToFormState,
  parseClientForm,
  type ClientFormState,
} from './client-form'
import type { Client } from '@/types/client'

function validForm(overrides: Partial<ClientFormState> = {}): ClientFormState {
  return {
    ...EMPTY_CLIENT_FORM,
    name: 'Marcos Ventura',
    type: 'buyer',
    email: 'marcos@example.com',
    tags: 'alto-padrao,  jurere , ',
    ...overrides,
  }
}

describe('parseClientForm', () => {
  it('converts a valid form into a CreateClientInput payload', () => {
    const result = parseClientForm(validForm())
    expect(result.ok).toBe(true)
    if (!result.ok) return
    expect(result.payload.name).toBe('Marcos Ventura')
    expect(result.payload.tags).toEqual(['alto-padrao', 'jurere'])
    expect(result.payload.email).toBe('marcos@example.com')
  })

  it('requires a name', () => {
    const result = parseClientForm(validForm({ name: '  ' }))
    expect(result.ok).toBe(false)
    if (result.ok) return
    expect(result.errors.name).toBeDefined()
  })

  it('requires at least one contact channel', () => {
    const result = parseClientForm(validForm({ email: '', phone: '', whatsapp: '' }))
    expect(result.ok).toBe(false)
    if (result.ok) return
    expect(result.errors.email).toBeDefined()
  })

  it('accepts phone-only contact', () => {
    const result = parseClientForm(validForm({ email: '', phone: '+5548999990000' }))
    expect(result.ok).toBe(true)
  })

  it('rejects an invalid email', () => {
    const result = parseClientForm(validForm({ email: 'not-an-email' }))
    expect(result.ok).toBe(false)
    if (result.ok) return
    expect(result.errors.email).toBeDefined()
  })
})

describe('clientToFormState', () => {
  it('round-trips a client back into a valid editable form', () => {
    const client: Client = {
      id: 'client-1',
      name: 'Luciana Bastos',
      email: 'luciana@example.com',
      type: 'seller',
      source: 'instagram',
      tags: ['proprietario', 'sambaqui'],
      notes: 'Pode cadastrar imóvel.',
      assignedTo: 'admin-endrie',
      createdAt: '2026-06-25T00:00:00.000Z',
      updatedAt: '2026-06-25T00:00:00.000Z',
    }

    const state = clientToFormState(client)
    expect(state.tags).toBe('proprietario, sambaqui')

    const result = parseClientForm(state)
    expect(result.ok).toBe(true)
    if (!result.ok) return
    expect(result.payload.tags).toEqual(['proprietario', 'sambaqui'])
    expect(result.payload.type).toBe('seller')
  })
})
