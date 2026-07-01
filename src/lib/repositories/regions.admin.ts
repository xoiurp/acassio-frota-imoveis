import { collection, doc, getDocs, setDoc } from 'firebase/firestore'
import { db } from '@/lib/firebase'
import { REGIONS } from '@/domain/taxonomies'
import { mergeTaxonomies } from '@/domain/taxonomy-merge'
import { slugify } from './mock-persist'
import { stripId } from './firestore-mappers'
import type { Region } from '@/types/region'

const COLLECTION = 'regions'

async function fetchDocs(): Promise<Region[]> {
  const snap = await getDocs(collection(db, COLLECTION))
  return snap.docs.map((d) => ({ ...(d.data() as Omit<Region, 'id'>), id: d.id }))
}

export async function listAllRegions(): Promise<Region[]> {
  return mergeTaxonomies(REGIONS, await fetchDocs())
}

/** Cria uma região leve (só nome). Reutiliza se o slug já existe (seed ou Firestore). */
export async function createRegion(name: string): Promise<Region> {
  const slug = slugify(name)
  if (!slug) throw new Error('Nome inválido para gerar identificador.')
  const existing = (await listAllRegions()).find((r) => r.slug === slug)
  if (existing) return existing
  const region: Region = { id: slug, slug, name: name.trim(), order: 900, active: true }
  await setDoc(doc(db, COLLECTION, slug), stripId(region))
  return region
}
