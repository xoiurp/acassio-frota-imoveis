import { collection, doc, getDocs, setDoc } from 'firebase/firestore'
import { db } from '@/lib/firebase'
import { PROPERTY_CATEGORIES } from '@/domain/taxonomies'
import { mergeTaxonomies } from '@/domain/taxonomy-merge'
import { slugify } from './mock-persist'
import { stripId } from './firestore-mappers'
import type { PropertyCategory } from '@/types/category'

const COLLECTION = 'categories'

async function fetchDocs(): Promise<PropertyCategory[]> {
  const snap = await getDocs(collection(db, COLLECTION))
  return snap.docs.map((d) => ({ ...(d.data() as Omit<PropertyCategory, 'id'>), id: d.id }))
}

export async function listAllCategories(): Promise<PropertyCategory[]> {
  return mergeTaxonomies(PROPERTY_CATEGORIES, await fetchDocs())
}

/** Cria uma categoria leve (só nome). Reutiliza se o slug já existe. */
export async function createCategory(name: string): Promise<PropertyCategory> {
  const slug = slugify(name)
  if (!slug) throw new Error('Nome inválido para gerar identificador.')
  const existing = (await listAllCategories()).find((c) => c.slug === slug)
  if (existing) return existing
  const category: PropertyCategory = { id: slug, slug, name: name.trim(), order: 900, active: true }
  await setDoc(doc(db, COLLECTION, slug), stripId(category))
  return category
}
