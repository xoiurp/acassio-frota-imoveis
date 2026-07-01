import 'server-only'
import { adminDb } from '@/lib/firebase/admin'
import { PROPERTY_CATEGORIES } from '@/domain/taxonomies'
import { mergeTaxonomies } from '@/domain/taxonomy-merge'
import type { PropertyCategory } from '@/types/category'

async function fetchCategoryDocs(): Promise<PropertyCategory[]> {
  const snap = await adminDb.collection('categories').get()
  return snap.docs.map((d) => ({ ...(d.data() as Omit<PropertyCategory, 'id'>), id: d.id }))
}

export async function listAllCategories(): Promise<PropertyCategory[]> {
  return mergeTaxonomies(PROPERTY_CATEGORIES, await fetchCategoryDocs())
}

export async function buildCategoryNameLookup(): Promise<Map<string, string>> {
  const map = new Map<string, string>()
  for (const c of PROPERTY_CATEGORIES) map.set(c.slug, c.name)
  for (const c of await fetchCategoryDocs()) map.set(c.slug, c.name)
  return map
}
