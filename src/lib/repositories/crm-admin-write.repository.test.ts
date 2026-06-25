import { describe, expect, it } from 'vitest'
import {
  buildClientFromInput,
  createClientMock,
  listClients,
  updateClientMock,
} from './clients.repository'
import {
  buildDevelopmentFromInput,
  createDevelopmentMock,
  getDevelopmentById,
  listCrmDevelopments,
  updateDevelopmentMock,
} from './developments.repository'
import type { CreateClientInput } from '@/types/client'
import type { CreateDevelopmentInput } from '@/types/development'

const clientInput: CreateClientInput = {
  name: 'Novo Contato',
  type: 'buyer',
  email: 'novo@example.com',
  tags: ['lead'],
}

const developmentInput: CreateDevelopmentInput = {
  title: 'Residencial Horizonte',
  code: 'LAN-2001',
  description: 'Torre nova.',
  status: 'draft',
  regionId: 'florianopolis',
  city: 'Florianópolis',
  neighborhood: 'Centro',
  amenities: ['Piscina'],
}

describe('clients mock repository', () => {
  it('builds a client with generated id and timestamps', () => {
    const client = buildClientFromInput(clientInput)
    expect(client.id).toMatch(/^client-draft-/)
    expect(client.createdAt).toBeTruthy()
    expect(client.tags).toEqual(['lead'])
  })

  it('does not persist on create', () => {
    const before = listClients().length
    const result = createClientMock(clientInput)
    expect(result.persisted).toBe(false)
    expect(result.reason).toBe('firebase-not-connected')
    expect(listClients().length).toBe(before)
  })

  it('preserves createdAt and id on update', () => {
    const existing = listClients()[0]
    const result = updateClientMock(existing.id, { ...clientInput, name: 'Editado' })
    expect(result.record.id).toBe(existing.id)
    expect(result.record.createdAt).toBe(existing.createdAt)
    expect(result.record.name).toBe('Editado')
  })
})

describe('developments mock repository', () => {
  it('lists CRM developments including non-published', () => {
    const all = listCrmDevelopments()
    expect(all.length).toBeGreaterThan(0)
    expect(getDevelopmentById(all[0].id)).toBeDefined()
  })

  it('builds a development with a generated slug', () => {
    const development = buildDevelopmentFromInput(developmentInput)
    expect(development.slug).toBe('residencial-horizonte')
    expect(development.images).toEqual([])
    expect(development.floorPlans).toEqual([])
  })

  it('does not persist on create', () => {
    const before = listCrmDevelopments().length
    const result = createDevelopmentMock(developmentInput)
    expect(result.persisted).toBe(false)
    expect(listCrmDevelopments().length).toBe(before)
  })

  it('preserves slug/images/createdAt on update', () => {
    const existing = listCrmDevelopments()[0]
    const result = updateDevelopmentMock(existing.id, {
      ...developmentInput,
      title: 'Título Editado',
    })
    expect(result.record.slug).toBe(existing.slug)
    expect(result.record.images).toEqual(existing.images)
    expect(result.record.createdAt).toBe(existing.createdAt)
  })
})
