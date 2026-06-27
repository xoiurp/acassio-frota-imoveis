import 'server-only'
import { adminDb } from '@/lib/firebase/admin'
import { withId } from './firestore-mappers'
import { filterPublicProperties, toPublicProperty } from './properties.mappers'
import type {
  CrmProperty,
  PublicProperty,
  PublicPropertyFilters,
} from '../../types/property'

export { filterPublicProperties }

async function fetchPublished(): Promise<PublicProperty[]> {
  const snap = await adminDb.collection('properties').where('status', '==', 'published').get()
  return snap.docs
    .map((d) => withId(d.id, d.data() as Omit<CrmProperty, 'id'>))
    .map(toPublicProperty)
    .filter((p): p is PublicProperty => Boolean(p))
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
