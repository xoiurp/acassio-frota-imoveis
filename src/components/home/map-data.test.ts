import { describe, it, expect } from 'vitest'
import { buildMapPins, REGION_POINTS } from './map-data'
import type { PublicProperty } from '@/types/property'

function prop(over: Partial<PublicProperty>): PublicProperty {
  return {
    id: 'x', slug: 'casa-x', code: '', title: 'Casa X', description: '', status: 'published',
    purpose: 'sale', categoryId: 'casa', categoryName: 'Casa', regionId: 'jurere',
    regionName: 'Jurerê', city: 'Floripa', neighborhood: 'Centro', publicLocation: 'Rua A',
    price: 900_000, priceVisible: true, bedrooms: 3, bathrooms: 2, areaPrivate: 120,
    amenities: [], images: ['/img.jpg'], imageAssets: [], featured: false, showcaseIds: [],
    whatsappMessage: '', createdAt: '2026-01-01T00:00:00.000Z', ...over,
  }
}

describe('buildMapPins', () => {
  it('posiciona imóvel no ponto da sua região', () => {
    const pins = buildMapPins([prop({ regionId: 'jurere' })], [])
    expect(pins).toHaveLength(1)
    expect(pins[0].lat).toBe(REGION_POINTS.jurere.lat)
    expect(pins[0].lng).toBe(REGION_POINTS.jurere.lng)
    expect(pins[0].href).toBe('/imovel/casa-x')
    expect(pins[0].image).toBe('/img.jpg')
  })

  it('omite imóvel de região sem ponto no mapa', () => {
    const pins = buildMapPins([prop({ regionId: 'regiao-fantasma' })], [])
    expect(pins).toHaveLength(0)
  })

  it('usa lat/lng explícitos quando presentes (ignora o ponto da região)', () => {
    const pins = buildMapPins([prop({ lat: -27.1, lng: -48.2 })], [])
    expect(pins).toHaveLength(1)
    expect(pins[0].lat).toBe(-27.1)
    expect(pins[0].lng).toBe(-48.2)
  })

  it('posiciona pelo lat/lng mesmo em região sem ponto no mapa', () => {
    const pins = buildMapPins([prop({ regionId: 'regiao-fantasma', lat: -27.3, lng: -48.4 })], [])
    expect(pins).toHaveLength(1)
    expect(pins[0].lat).toBe(-27.3)
  })

  it('espalha vários imóveis da mesma região (posições distintas)', () => {
    const pins = buildMapPins([prop({ id: 'a', slug: 'a' }), prop({ id: 'b', slug: 'b' })], [])
    expect(pins).toHaveLength(2)
    expect(pins[0].lat !== pins[1].lat || pins[0].lng !== pins[1].lng).toBe(true)
  })
})
