import { SHOWCASES_SEED } from '../data/mock/showcases.seed'
import { getPublicPropertyBySlug, listPublicProperties } from './properties.repository'
import type { PublicProperty } from '../../types/property'

export type ShowcasePropertyItem = {
  itemType: 'property'
  item: PublicProperty
}

function isPublicProperty(property: PublicProperty | undefined): property is PublicProperty {
  return Boolean(property)
}

export function getShowcaseBySlug(slug: string) {
  return SHOWCASES_SEED.find((showcase) => showcase.slug === slug && showcase.status === 'published')
}

export function listShowcaseItems(slug: string): ShowcasePropertyItem[] {
  const showcase = getShowcaseBySlug(slug)

  if (!showcase) return []

  if (showcase.itemType === 'property') {
    if (showcase.type === 'manual') {
      return showcase.itemIds
        .map((id) => listPublicProperties().find((property) => property.id === id))
        .filter(isPublicProperty)
        .map((property) => ({ itemType: 'property', item: property }))
    }

    if (showcase.filters?.regionId && typeof showcase.filters.regionId === 'string') {
      return listPublicProperties({ regionId: showcase.filters.regionId }).map((property) => ({
        itemType: 'property',
        item: property,
      }))
    }
  }

  return showcase.itemIds
    .map((id) => getPublicPropertyBySlug(id))
    .filter(isPublicProperty)
    .map((property) => ({ itemType: 'property', item: property }))
}
