import { describe, expect, it } from 'vitest'
import { buildCrmPropertyFromInput } from './properties.mappers'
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

describe('buildCrmPropertyFromInput', () => {
  it('builds a CRM property from input with a generated slug', () => {
    const property = buildCrmPropertyFromInput(sampleInput())
    expect(property.slug).toBe('apartamento-novo-no-centro')
    expect(property.title).toBe('Apartamento Novo no Centro')
    expect(property.images).toEqual([])
    expect(property.createdAt).toBeTruthy()
    expect(property.updatedAt).toBeTruthy()
  })

  it('preserves existing slug/images and keeps createdAt on update', () => {
    const existing = buildCrmPropertyFromInput(sampleInput(), { id: 'fixed-id' })
    const updated = buildCrmPropertyFromInput(sampleInput({ title: 'Título Editado' }), {
      id: existing.id,
      existing,
    })

    expect(updated.id).toBe(existing.id)
    expect(updated.slug).toBe(existing.slug)
    expect(updated.images).toEqual(existing.images)
    expect(updated.createdAt).toBe(existing.createdAt)
    expect(updated.title).toBe('Título Editado')
  })

  it('sets publishedAt when the status becomes published', () => {
    const property = buildCrmPropertyFromInput(sampleInput({ status: 'published' }))
    expect(property.publishedAt).toBeTruthy()
  })
})
