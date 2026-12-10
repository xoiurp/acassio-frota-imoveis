import { describe, expect, it } from 'vitest'
import { getRegionBySlug } from '@/domain/taxonomies'
import { applyListingFilters, mapDevelopment } from './data'
import type { Development } from '@/types/development'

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
