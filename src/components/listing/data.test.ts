import { describe, expect, it } from 'vitest'
import { getRegionBySlug } from '@/domain/taxonomies'
import {
  applyListingFilters,
  mapDevelopment,
  mapProperty,
  sortListingByRecent,
} from './data'
import type { Development } from '@/types/development'
import type { PublicProperty } from '@/types/property'

function dev(overrides: Partial<Development>): Development {
  return {
    id: 'd1',
    slug: 'ibiza',
    code: '1',
    title: 'Ibiza Smart Residence',
    description: 'd',
    status: 'published',
    regionId: 'campeche',
    city: 'Florianópolis',
    neighborhood: 'Campeche',
    images: [],
    floorPlans: [],
    amenities: [],
    relatedPropertyIds: [],
    showcaseIds: [],
    createdAt: 'now',
    updatedAt: 'now',
    ...overrides,
  }
}

const baseQuery = {
  tab: 'todos' as const,
  tipo: null,
  regiao: null,
  quartos: null,
  preco: null,
  ordem: null,
}

describe('filtros de região do rodapé (/busca?regiao=)', () => {
  it('os slugs do rodapé existem na taxonomia', () => {
    // footer: Jurerê, Balneário Camboriú, Campeche, Santo Antônio de Lisboa
    for (const slug of ['jurere', 'balneario-camboriu', 'campeche', 'santo-antonio-de-lisboa']) {
      expect(getRegionBySlug(slug)).toBeDefined()
    }
  })

  it('?regiao=campeche filtra o lançamento do Campeche (e só ele)', () => {
    const items = [
      mapDevelopment(dev({ id: 'd1', regionId: 'campeche' }), new Map()),
      mapDevelopment(dev({ id: 'd2', regionId: 'jurere', slug: 'x', title: 'X' }), new Map()),
    ]
    const out = applyListingFilters(items, { ...baseQuery, regiao: 'campeche' })
    expect(out.map((i) => i.id)).toEqual(['emp-d1'])
  })

  it('?regiao=jurere continua filtrando Jurerê (link que já funcionava)', () => {
    const items = [
      mapDevelopment(dev({ id: 'd1', regionId: 'campeche' }), new Map()),
      mapDevelopment(dev({ id: 'd2', regionId: 'jurere', slug: 'x', title: 'X' }), new Map()),
    ]
    const out = applyListingFilters(items, { ...baseQuery, regiao: 'jurere' })
    expect(out.map((i) => i.id)).toEqual(['emp-d2'])
  })

  it('mapDevelopment não duplica bairro == região na localização do card', () => {
    const item = mapDevelopment(
      dev({ neighborhood: 'Trindade', city: 'Florianópolis' }),
      new Map([['trindade', 'Trindade']]),
    )
    expect(item.loc).toBe('Trindade, Florianópolis')
  })
})

function prop(overrides: Partial<PublicProperty>): PublicProperty {
  return {
    id: 'p1',
    slug: 'casa-x',
    code: '10',
    title: 'Casa X',
    description: 'd',
    status: 'published',
    purpose: 'sale',
    categoryId: 'casa',
    categoryName: 'Casa',
    regionId: 'jurere',
    regionName: 'Jurerê',
    city: 'Floripa',
    neighborhood: 'Centro',
    publicLocation: 'Rua A',
    price: 900_000,
    priceVisible: true,
    bedrooms: 3,
    bathrooms: 2,
    areaPrivate: 120,
    amenities: [],
    images: [],
    imageAssets: [],
    featured: false,
    showcaseIds: [],
    whatsappMessage: '',
    createdAt: '2026-11-01T00:00:00.000Z',
    ...overrides,
  }
}

describe('ordenação por mais recente primeiro (/busca)', () => {
  it('mapProperty e mapDevelopment carregam o createdAt até o item', () => {
    const p = mapProperty(prop({ createdAt: '2026-12-10T10:00:00.000Z' }))
    const d = mapDevelopment(dev({ createdAt: '2026-12-09T10:00:00.000Z' }), new Map())
    expect(p.createdAtMs).toBe(Date.parse('2026-12-10T10:00:00.000Z'))
    expect(d.createdAtMs).toBe(Date.parse('2026-12-09T10:00:00.000Z'))
  })

  it('sortListingByRecent intercala imóveis e lançamentos por createdAt desc', () => {
    const items = [
      mapProperty(prop({ id: 'p-antigo', createdAt: '2026-11-01T00:00:00.000Z' })),
      mapDevelopment(dev({ id: 'd-novo', createdAt: '2026-12-10T00:00:00.000Z' }), new Map()),
      mapProperty(prop({ id: 'p-meio', createdAt: '2026-11-20T00:00:00.000Z' })),
      mapDevelopment(dev({ id: 'd-antigo', createdAt: '2026-10-01T00:00:00.000Z' }), new Map()),
    ]
    expect(sortListingByRecent(items).map((i) => i.id)).toEqual([
      'emp-d-novo',
      'imovel-p-meio',
      'imovel-p-antigo',
      'emp-d-antigo',
    ])
  })

  it('item sem createdAt válido vai pro fim da aba "Todos"', () => {
    const items = [
      mapDevelopment(dev({ id: 'd-sem-data', createdAt: 'now' }), new Map()),
      mapProperty(prop({ id: 'p-novo', createdAt: '2026-12-10T00:00:00.000Z' })),
    ]
    expect(sortListingByRecent(items).map((i) => i.id)).toEqual([
      'imovel-p-novo',
      'emp-d-sem-data',
    ])
  })

  it('sem ?ordem=, applyListingFilters mantém a ordem de mais recente', () => {
    const items = sortListingByRecent([
      mapProperty(prop({ id: 'p-antigo', createdAt: '2026-11-01T00:00:00.000Z' })),
      mapDevelopment(dev({ id: 'd-novo', createdAt: '2026-12-10T00:00:00.000Z' }), new Map()),
    ])
    const out = applyListingFilters(items, { ...baseQuery })
    expect(out.map((i) => i.id)).toEqual(['emp-d-novo', 'imovel-p-antigo'])
  })

  it('aba Lançamentos mantém a mesma ordem de mais recente', () => {
    const items = sortListingByRecent([
      mapDevelopment(dev({ id: 'd-antigo', createdAt: '2026-11-01T00:00:00.000Z' }), new Map()),
      mapDevelopment(dev({ id: 'd-novo', createdAt: '2026-12-10T00:00:00.000Z' }), new Map()),
      mapProperty(prop({ id: 'p-novo', createdAt: '2026-12-11T00:00:00.000Z' })),
    ])
    const out = applyListingFilters(items, { ...baseQuery, tab: 'empreendimento' })
    expect(out.map((i) => i.id)).toEqual(['emp-d-novo', 'emp-d-antigo'])
  })

  it('?ordem=preco_asc escolhida pelo usuário continua valendo por cima', () => {
    const items = sortListingByRecent([
      mapProperty(prop({ id: 'p-caro', price: 2_000_000, createdAt: '2026-12-10T00:00:00.000Z' })),
      mapProperty(prop({ id: 'p-barato', price: 500_000, createdAt: '2026-11-01T00:00:00.000Z' })),
    ])
    const out = applyListingFilters(items, { ...baseQuery, ordem: 'preco_asc' })
    expect(out.map((i) => i.id)).toEqual(['imovel-p-barato', 'imovel-p-caro'])
  })
})
