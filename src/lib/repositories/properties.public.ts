import 'server-only'
import { adminDb } from '@/lib/firebase/admin'
import { withId } from './firestore-mappers'
import { toPublicProperty } from './properties.mappers'
import type {
  CrmProperty,
  PublicProperty,
  PublicPropertyFilters,
} from '../../types/property'

async function fetchPublished(): Promise<PublicProperty[]> {
  const snap = await adminDb.collection('properties').where('status', '==', 'published').get()
  return snap.docs
    .map((d) => withId(d.id, d.data() as Omit<CrmProperty, 'id'>))
    .map(toPublicProperty)
    .filter((p): p is PublicProperty => Boolean(p))
}

export function filterPublicProperties(
  properties: PublicProperty[],
  filters: PublicPropertyFilters = {},
): PublicProperty[] {
  let result = properties
  if (filters.categoryId) result = result.filter((p) => p.categoryId === filters.categoryId)
  if (filters.regionId) result = result.filter((p) => p.regionId === filters.regionId)
  if (filters.minBedrooms !== null && filters.minBedrooms !== undefined) {
    result = result.filter((p) => p.bedrooms >= Number(filters.minBedrooms))
  }
  switch (filters.orderBy) {
    case 'price_asc':
      return [...result].sort((a, b) => a.price - b.price)
    case 'price_desc':
      return [...result].sort((a, b) => b.price - a.price)
    case 'area_desc':
      return [...result].sort((a, b) => b.areaPrivate - a.areaPrivate)
    default:
      return result
  }
}

export async function listPublicProperties(
  filters: PublicPropertyFilters = {},
): Promise<PublicProperty[]> {
  return filterPublicProperties(await fetchPublished(), filters)
}

export async function getPublicPropertyBySlug(slug: string): Promise<PublicProperty | undefined> {
  return (await fetchPublished()).find((p) => p.slug === slug)
}

export async function listFeaturedProperties(): Promise<PublicProperty[]> {
  return (await fetchPublished()).filter((p) => p.featured)
}

export async function listPropertiesByRegion(
  regionId: string,
  options: { excludeId?: string; limit?: number } = {},
): Promise<PublicProperty[]> {
  let result = await listPublicProperties({ regionId })
  if (options.excludeId) result = result.filter((p) => p.id !== options.excludeId)
  if (options.limit) result = result.slice(0, options.limit)
  return result
}
