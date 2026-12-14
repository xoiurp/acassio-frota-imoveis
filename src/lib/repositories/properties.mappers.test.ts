import { describe, it, expect } from 'vitest'
import { toPublicProperty } from './properties.mappers'
import type { CrmProperty } from '@/types/property'

const base: CrmProperty = {
  id: '1', slug: 'casa-x', code: '10', title: 'Casa X', description: 'd',
  status: 'published', purpose: 'sale', categoryId: 'casa', regionId: 'jurere',
  city: 'Floripa', neighborhood: 'Centro', addressPublic: 'Rua A',
  price: 100, priceVisible: true, bedrooms: 3, bathrooms: 2, areaPrivate: 120,
  amenities: [], images: [], featured: false, showcaseIds: [],
  createdAt: 'now', updatedAt: 'now',
}

const lookups = {
  regionName: new Map([['jurere', 'Jurerê']]),
  categoryName: new Map([['casa', 'Casa']]),
}

describe('toPublicProperty', () => {
  it('resolve nome via lookup', () => {
    const pub = toPublicProperty(base, lookups)
    expect(pub?.regionName).toBe('Jurerê')
    expect(pub?.categoryName).toBe('Casa')
  })

  it('oculta (null) quando taxonomia não resolve', () => {
    const pub = toPublicProperty({ ...base, regionId: 'fantasma' }, lookups)
    expect(pub).toBeNull()
  })

  it('oculta imóvel não publicado', () => {
    const pub = toPublicProperty({ ...base, status: 'draft' }, lookups)
    expect(pub).toBeNull()
  })

  it('divide um diferencial único separado por ";" em lista (colar de PDF)', () => {
    const pub = toPublicProperty(
      { ...base, amenities: ['Piscina aquecida; Academia; Rooftop'] },
      lookups,
    )
    expect(pub?.amenities).toEqual(['Piscina aquecida', 'Academia', 'Rooftop'])
  })

  it('remove trecho repetido do endereço público ("Trindade, Florianópolis, Trindade")', () => {
    const pub = toPublicProperty(
      { ...base, addressPublic: 'Trindade, Florianópolis, Trindade' },
      lookups,
    )
    expect(pub?.publicLocation).toBe('Trindade, Florianópolis')
  })

  it('carrega o createdAt para o público (base da ordenação por mais recente)', () => {
    const pub = toPublicProperty({ ...base, createdAt: '2026-12-10T10:00:00.000Z' }, lookups)
    expect(pub?.createdAt).toBe('2026-12-10T10:00:00.000Z')
  })

  it('põe a foto de destaque em primeiro, mantendo o resto na ordem', () => {
    const images = [
      { id: 'a', url: 'a.jpg', alt: 'a', order: 0 },
      { id: 'b', url: 'b.jpg', alt: 'b', order: 1, isCover: true },
      { id: 'c', url: 'c.jpg', alt: 'c', order: 2 },
    ]
    const pub = toPublicProperty({ ...base, images }, lookups)
    expect(pub?.images).toEqual(['b.jpg', 'a.jpg', 'c.jpg'])
  })

  it('sem isCover, cai na ordem do campo `order`', () => {
    const images = [
      { id: 'a', url: 'a.jpg', alt: 'a', order: 2 },
      { id: 'b', url: 'b.jpg', alt: 'b', order: 0 },
    ]
    const pub = toPublicProperty({ ...base, images }, lookups)
    expect(pub?.images).toEqual(['b.jpg', 'a.jpg'])
  })
})
