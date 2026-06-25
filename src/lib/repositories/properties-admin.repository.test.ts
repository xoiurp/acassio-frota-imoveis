import { describe, expect, it } from 'vitest'
import {
  buildCrmPropertyFromInput,
  createPropertyMock,
  getCrmPropertyById,
  listCrmProperties,
  updatePropertyMock,
} from './properties.repository'
import type { CreatePropertyInput } from '@/types/property'

function sampleInput(overrides: Partial<CreatePropertyInput> = {}): CreatePropertyInput {
  return {
    title: 'Apartamento Novo no Centro',
    code: '8888',
    description: 'Apartamento novo, pronto para morar.',
    status: 'draft',
    purpose: 'sale',
    categoryId: 'apartamento',
    regionId: 'florianopolis',
    city: 'Florianópolis',
    neighborhood: 'Centro',
    addressPublic: 'Centro, Florianópolis - SC',
    price: 950000,
    priceVisible: true,
    bedrooms: 2,
    bathrooms: 2,
    areaPrivate: 78,
    amenities: ['Academia', 'Piscina'],
    featured: false,
    ...overrides,
  }
}

describe('CRM properties admin repository', () => {
  it('lists CRM properties including non-published statuses', () => {
    const all = listCrmProperties()
    expect(all.length).toBeGreaterThan(0)
    // a seed property with a known id should be findable
    expect(getCrmPropertyById(all[0].id)).toBeDefined()
  })

  it('builds a CRM property from input with a generated slug', () => {
    const property = buildCrmPropertyFromInput(sampleInput())
    expect(property.slug).toBe('apartamento-novo-no-centro')
    expect(property.title).toBe('Apartamento Novo no Centro')
    expect(property.images).toEqual([])
    expect(property.createdAt).toBeTruthy()
    expect(property.updatedAt).toBeTruthy()
  })

  it('createPropertyMock does not persist and flags the reason', () => {
    const before = listCrmProperties().length
    const result = createPropertyMock(sampleInput())

    expect(result.persisted).toBe(false)
    expect(result.reason).toBe('firebase-not-connected')
    // seed array length is unchanged — nothing was written
    expect(listCrmProperties().length).toBe(before)
  })

  it('updatePropertyMock preserves existing slug/images and keeps createdAt', () => {
    const existing = listCrmProperties()[0]
    const result = updatePropertyMock(existing.id, sampleInput({ title: 'Título Editado' }))

    expect(result.persisted).toBe(false)
    expect(result.property.id).toBe(existing.id)
    expect(result.property.slug).toBe(existing.slug)
    expect(result.property.images).toEqual(existing.images)
    expect(result.property.createdAt).toBe(existing.createdAt)
    expect(result.property.title).toBe('Título Editado')
  })

  it('sets publishedAt when the status becomes published', () => {
    const result = createPropertyMock(sampleInput({ status: 'published' }))
    expect(result.property.publishedAt).toBeTruthy()
  })
})
