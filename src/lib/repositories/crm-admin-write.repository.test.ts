import { describe, expect, it } from 'vitest'
import { buildClientFromInput } from './clients.mappers'
import { buildDevelopmentFromInput } from './developments.mappers'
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

describe('buildClientFromInput', () => {
  it('builds a client with generated id and timestamps', () => {
    const client = buildClientFromInput(clientInput)
    expect(client.id).toMatch(/^client-draft-/)
    expect(client.createdAt).toBeTruthy()
    expect(client.tags).toEqual(['lead'])
  })

  it('preserves createdAt and id on update', () => {
    const existing = buildClientFromInput(clientInput, { id: 'fixed-id' })
    const updated = buildClientFromInput({ ...clientInput, name: 'Editado' }, {
      id: existing.id,
      existing,
    })
    expect(updated.id).toBe(existing.id)
    expect(updated.createdAt).toBe(existing.createdAt)
    expect(updated.name).toBe('Editado')
  })
})

describe('buildDevelopmentFromInput', () => {
  it('builds a development with a generated slug', () => {
    const development = buildDevelopmentFromInput(developmentInput)
    expect(development.slug).toBe('residencial-horizonte')
    expect(development.images).toEqual([])
    expect(development.floorPlans).toEqual([])
  })

  it('preserves slug/images/createdAt on update', () => {
    const existing = buildDevelopmentFromInput(developmentInput, { id: 'fixed-id' })
    const updated = buildDevelopmentFromInput(
      { ...developmentInput, title: 'Título Editado' },
      { id: existing.id, existing },
    )
    expect(updated.slug).toBe(existing.slug)
    expect(updated.images).toEqual(existing.images)
    expect(updated.createdAt).toBe(existing.createdAt)
  })
})
