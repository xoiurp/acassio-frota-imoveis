import { formatPrice } from './formatters'
import {
  getPublicPropertyBySlug,
  listFeaturedProperties,
  listPropertiesByRegion,
  listPublicProperties,
} from './repositories/properties.repository'

/**
 * Compatibility boundary for older imports.
 * New code should import from src/lib/repositories/* and src/lib/formatters.
 */
export const MOCK_PROPERTIES = listPublicProperties()

export function getPropertyBySlug(slug: string) {
  return getPublicPropertyBySlug(slug)
}

export function getFeaturedProperties() {
  return listFeaturedProperties()
}

export function getPropertiesByRegion(regionId: string) {
  return listPropertiesByRegion(regionId)
}

export { formatPrice }
