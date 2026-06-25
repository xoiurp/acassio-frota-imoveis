import { describe, expect, it } from 'vitest'
import { getShowcaseBySlug, listShowcaseItems } from './showcases.repository'

describe('showcases repository', () => {
  it('returns the home featured showcase as a CRM-managed public projection', () => {
    const showcase = getShowcaseBySlug('home-featured-properties')

    expect(showcase?.title).toBe('Residências selecionadas')
    expect(showcase?.placement).toBe('home')
    expect(showcase?.status).toBe('published')
  })

  it('resolves manual showcase property items', () => {
    const items = listShowcaseItems('home-featured-properties')

    expect(items.length).toBeGreaterThan(0)
    expect(items.every((item) => item.itemType === 'property')).toBe(true)
  })
})

