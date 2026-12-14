import { describe, it, expect } from 'vitest'
import { filterQuizMatches, type QuizAnswers } from './property-quiz'
import type { PublicProperty } from '@/types/property'

function prop(over: Partial<PublicProperty>): PublicProperty {
  return {
    id: 'x', slug: 'x', code: '', title: 'X', description: '', status: 'published',
    purpose: 'sale', categoryId: 'apartamento', categoryName: 'Apartamento',
    regionId: 'jurere', regionName: 'Jurerê', city: 'Floripa', neighborhood: '',
    publicLocation: '', price: 800_000, priceVisible: true, bedrooms: 3, bathrooms: 2,
    areaPrivate: 100, amenities: [], images: [], imageAssets: [], featured: false,
    showcaseIds: [], whatsappMessage: '', createdAt: '2026-01-01T00:00:00.000Z', ...over,
  }
}

const base: QuizAnswers = {
  orcamento: '500k-1mi', objetivo: 'morar', regiao: 'jurere', tipo: 'apartamento', quartos: 2,
}

describe('filterQuizMatches', () => {
  it('filtra por orçamento (limite superior)', () => {
    const items = [prop({ id: 'a', price: 700_000 }), prop({ id: 'b', price: 2_000_000 })]
    const r = filterQuizMatches(items, base)
    expect(r.map((p) => p.id)).toEqual(['a'])
  })

  it('respeita região e tipo', () => {
    const items = [
      prop({ id: 'a', regionId: 'jurere', categoryId: 'apartamento' }),
      prop({ id: 'b', regionId: 'florianopolis', categoryId: 'apartamento' }),
    ]
    expect(filterQuizMatches(items, base).map((p) => p.id)).toEqual(['a'])
  })

  it('relaxa filtros quando nada bate exato (mantém orçamento)', () => {
    const items = [prop({ id: 'a', price: 600_000, categoryId: 'casa', bedrooms: 1 })]
    const r = filterQuizMatches(items, base)
    expect(r.map((p) => p.id)).toEqual(['a'])
  })

  it('prioriza seasonal quando objetivo é airbnb', () => {
    const items = [
      prop({ id: 'a', purpose: 'sale' }),
      prop({ id: 'b', purpose: 'seasonal' }),
    ]
    const r = filterQuizMatches(items, { ...base, objetivo: 'airbnb' })
    expect(r[0].id).toBe('b')
  })

  it('indiferente/tanto-faz não filtram', () => {
    const items = [prop({ id: 'a', regionId: 'sambaqui', categoryId: 'casa' })]
    const r = filterQuizMatches(items, { ...base, regiao: 'indiferente', tipo: 'tanto-faz' })
    expect(r.map((p) => p.id)).toEqual(['a'])
  })
})
