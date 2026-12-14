import 'server-only'
import { adminDb } from '@/lib/firebase/admin'
import { withId } from './firestore-mappers'
import { sortByCreatedAtDesc } from '@/lib/sort-by-recent'
import { filterPublicProperties, toPublicProperty } from './properties.mappers'
import { buildRegionNameLookup } from './regions.public'
import { buildCategoryNameLookup } from './categories.public'
import type {
  CrmProperty,
  PublicProperty,
  PublicPropertyFilters,
} from '../../types/property'

export { filterPublicProperties }

async function fetchPublished(): Promise<PublicProperty[]> {
  const [snap, regionName, categoryName] = await Promise.all([
    adminDb.collection('properties').where('status', '==', 'published').get(),
    buildRegionNameLookup(),
    buildCategoryNameLookup(),
  ])
  const published = snap.docs
    .map((d) => withId(d.id, d.data() as Omit<CrmProperty, 'id'>))
    .map((p) => toPublicProperty(p, { regionName, categoryName }))
    .filter((p): p is PublicProperty => Boolean(p))
  // Mais recente primeiro (antes era a ordem arbitrária do Firestore).
  // Vale para listPublicProperties, listFeaturedProperties e
  // listPropertiesByRegion — todos leem daqui.
  return sortByCreatedAtDesc(published)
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
