import { describe, expect, it } from 'vitest'
import {
  EMPTY_PRODUCT_FORM,
  parseProductForm,
  productToFormState,
  type ProductFormState,
} from './product-form'
import {
  EMPTY_OPPORTUNITY_FORM,
  opportunityToFormState,
  parseOpportunityForm,
  type OpportunityFormState,
} from './opportunity-form'
import {
  EMPTY_SHOWCASE_FORM,
  parseShowcaseForm,
  showcaseToFormState,
  type ShowcaseFormState,
} from './showcase-form'
import type { Product } from '@/types/product'
import type { Opportunity } from '@/types/opportunity'
import type { Showcase } from '@/types/showcase'

describe('parseProductForm', () => {
  function validForm(overrides: Partial<ProductFormState> = {}): ProductFormState {
    return {
      ...EMPTY_PRODUCT_FORM,
      title: 'Curadoria de Luxo',
      description: 'Serviço consultivo.',
      order: '1',
      ...overrides,
    }
  }

  it('builds a valid payload', () => {
    const result = parseProductForm(validForm())
    expect(result.ok).toBe(true)
    if (!result.ok) return
    expect(result.payload.order).toBe(1)
  })

  it('requires title and description', () => {
    const result = parseProductForm(validForm({ title: '', description: '' }))
    expect(result.ok).toBe(false)
    if (result.ok) return
    expect(result.errors.title).toBeDefined()
    expect(result.errors.description).toBeDefined()
  })

  it('requires CTA label and url together', () => {
    const result = parseProductForm(validForm({ ctaLabel: 'Clique', ctaUrl: '' }))
    expect(result.ok).toBe(false)
    if (result.ok) return
    expect(result.errors.ctaUrl).toBeDefined()
  })

  it('round-trips from a product', () => {
    const product: Product = {
      id: 'p1',
      slug: 'curadoria',
      title: 'Curadoria',
      description: 'Desc.',
      type: 'curation',
      status: 'published',
      ctaLabel: 'Solicitar',
      ctaUrl: '/contato',
      order: 2,
    }
    const result = parseProductForm(productToFormState(product))
    expect(result.ok).toBe(true)
  })
})

describe('parseOpportunityForm', () => {
  function validForm(overrides: Partial<OpportunityFormState> = {}): OpportunityFormState {
    return {
      ...EMPTY_OPPORTUNITY_FORM,
      title: 'Casa em Jurerê',
      clientId: 'client-1',
      regionIds: 'jurere, balneario-camboriu',
      minPrice: '4000000',
      maxPrice: '7000000',
      probability: '45',
      ...overrides,
    }
  }

  it('builds a valid payload with nested interest', () => {
    const result = parseOpportunityForm(validForm())
    expect(result.ok).toBe(true)
    if (!result.ok) return
    expect(result.payload.interest.regionIds).toEqual(['jurere', 'balneario-camboriu'])
    expect(result.payload.interest.minPrice).toBe(4000000)
  })

  it('requires title and client', () => {
    const result = parseOpportunityForm(validForm({ title: '', clientId: '' }))
    expect(result.ok).toBe(false)
    if (result.ok) return
    expect(result.errors.title).toBeDefined()
    expect(result.errors.clientId).toBeDefined()
  })

  it('rejects price range max < min', () => {
    const result = parseOpportunityForm(validForm({ minPrice: '9000000', maxPrice: '1000000' }))
    expect(result.ok).toBe(false)
    if (result.ok) return
    expect(result.errors.maxPrice).toBeDefined()
  })

  it('rejects probability outside 0-100', () => {
    const result = parseOpportunityForm(validForm({ probability: '150' }))
    expect(result.ok).toBe(false)
    if (result.ok) return
    expect(result.errors.probability).toBeDefined()
  })

  it('requires lost reason and canonicalizes legacy stage', () => {
    const lost = parseOpportunityForm(validForm({ stage: 'lost', lostReason: '' }))
    expect(lost.ok).toBe(false)
    if (!lost.ok) expect(lost.errors.lostReason).toBeDefined()
    const legacy = opportunityToFormState({
      id: 'o2', clientId: 'client-1', title: 'Legado', type: 'buy', stage: 'contacted',
      interest: { categoryIds: [], regionIds: [] }, relatedPropertyIds: [], relatedDevelopmentIds: [],
      createdAt: '2026-06-25T00:00:00.000Z', updatedAt: '2026-06-25T00:00:00.000Z',
    })
    expect(legacy.stage).toBe('welcome')
  })

  it('round-trips from an opportunity', () => {
    const opportunity: Opportunity = {
      id: 'o1',
      clientId: 'client-1',
      title: 'Negócio',
      type: 'buy',
      stage: 'qualified',
      interest: { categoryIds: ['casa'], regionIds: ['jurere'], minPrice: 1, maxPrice: 2 },
      relatedPropertyIds: [],
      relatedDevelopmentIds: [],
      createdAt: '2026-06-25T00:00:00.000Z',
      updatedAt: '2026-06-25T00:00:00.000Z',
    }
    const result = parseOpportunityForm(opportunityToFormState(opportunity))
    expect(result.ok).toBe(true)
  })
})

describe('parseShowcaseForm', () => {
  function validForm(overrides: Partial<ShowcaseFormState> = {}): ShowcaseFormState {
    return {
      ...EMPTY_SHOWCASE_FORM,
      title: 'Destaques da Home',
      type: 'manual',
      itemIds: '1, 2, 3',
      order: '1',
      ...overrides,
    }
  }

  it('builds a valid manual showcase', () => {
    const result = parseShowcaseForm(validForm())
    expect(result.ok).toBe(true)
    if (!result.ok) return
    expect(result.payload.itemIds).toEqual(['1', '2', '3'])
  })

  it('requires items for a manual showcase', () => {
    const result = parseShowcaseForm(validForm({ itemIds: '' }))
    expect(result.ok).toBe(false)
    if (result.ok) return
    expect(result.errors.itemIds).toBeDefined()
  })

  it('clears items for a dynamic showcase', () => {
    const result = parseShowcaseForm(validForm({ type: 'dynamic', itemIds: '1, 2' }))
    expect(result.ok).toBe(true)
    if (!result.ok) return
    expect(result.payload.itemIds).toEqual([])
  })

  it('round-trips from a showcase', () => {
    const showcase: Showcase = {
      id: 's1',
      slug: 'home-featured',
      title: 'Home',
      type: 'manual',
      status: 'published',
      placement: 'home',
      itemType: 'property',
      itemIds: ['1', '2'],
      order: 1,
      createdAt: '2026-06-25T00:00:00.000Z',
      updatedAt: '2026-06-25T00:00:00.000Z',
    }
    const result = parseShowcaseForm(showcaseToFormState(showcase))
    expect(result.ok).toBe(true)
  })
})
