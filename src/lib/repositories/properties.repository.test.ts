import { describe, expect, it } from 'vitest'
import {
  getPublicPropertyBySlug,
  listFeaturedProperties,
  listPropertiesByRegion,
  listPropertyStaticParams,
  listPublicProperties,
} from './properties.repository'

describe('properties repository', () => {
  it('lists only published public properties by canonical region slug', () => {
    const properties = listPublicProperties({ regionId: 'jurere' })

    expect(properties.length).toBeGreaterThan(0)
    expect(properties.every((property) => property.regionId === 'jurere')).toBe(true)
    expect(properties.every((property) => property.status === 'published')).toBe(true)
  })

  it('filters by canonical category slug and minimum bedrooms', () => {
    const properties = listPublicProperties({
      categoryId: 'casa-em-condominio',
      minBedrooms: 5,
    })

    expect(properties).toHaveLength(1)
    expect(properties[0].slug).toBe('casa-condominio-jurere-5-suites')
  })

  it('returns public detail data without CRM-private fields', () => {
    const property = getPublicPropertyBySlug('casa-jurere-internacional-4-suites')

    expect(property?.title).toContain('Casa em Jurerê')
    expect(property).not.toHaveProperty('addressPrivate')
    expect(property).not.toHaveProperty('ownerId')
  })

  it('returns featured properties through the repository boundary', () => {
    const featured = listFeaturedProperties()

    expect(featured.length).toBeGreaterThan(0)
    expect(featured.every((property) => property.featured)).toBe(true)
  })

  it('returns static params from published properties', () => {
    expect(listPropertyStaticParams()).toContainEqual({ slug: 'terreno-jurere-frente-mar' })
  })

  it('lists similar regional properties excluding the current one', () => {
    const similar = listPropertiesByRegion('jurere', { excludeId: '1', limit: 3 })

    expect(similar.length).toBeLessThanOrEqual(3)
    expect(similar.every((property) => property.regionId === 'jurere')).toBe(true)
    expect(similar.some((property) => property.id === '1')).toBe(false)
  })
})

