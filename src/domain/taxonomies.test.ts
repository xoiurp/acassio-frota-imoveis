import { describe, expect, it } from 'vitest'
import {
  PROPERTY_CATEGORIES,
  REGIONS,
  getPropertyCategoryBySlug,
  getRegionBySlug,
} from './taxonomies'

describe('CRM taxonomies', () => {
  it('exposes canonical region slugs for public filters and CRM records', () => {
    expect(REGIONS.map((region) => region.slug)).toEqual([
      'jurere',
      'balneario-camboriu',
      'florianopolis',
      'sambaqui',
      'canasvieiras',
      'campeche',
      'santo-antonio-de-lisboa',
    ])
  })

  it('resolves regions by slug instead of human labels', () => {
    expect(getRegionBySlug('jurere')?.name).toBe('Jurerê Internacional')
    expect(getRegionBySlug('Jurerê Internacional')).toBeUndefined()
  })

  it('exposes canonical property category slugs', () => {
    expect(PROPERTY_CATEGORIES.map((category) => category.slug)).toContain('casa-em-condominio')
    expect(getPropertyCategoryBySlug('cobertura')?.name).toBe('Cobertura')
  })
})

