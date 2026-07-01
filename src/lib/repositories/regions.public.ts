import 'server-only'
import { adminDb } from '@/lib/firebase/admin'
import { REGIONS } from '@/domain/taxonomies'
import { mergeTaxonomies } from '@/domain/taxonomy-merge'
import type { Region } from '@/types/region'

async function fetchRegionDocs(): Promise<Region[]> {
  const snap = await adminDb.collection('regions').get()
  return snap.docs.map((d) => ({ ...(d.data() as Omit<Region, 'id'>), id: d.id }))
}

/** Lista para UI: seed ∪ Firestore, só ativos, ordenada. */
export async function listAllRegions(): Promise<Region[]> {
  return mergeTaxonomies(REGIONS, await fetchRegionDocs())
}

/** Mapa slug→nome incluindo inativos (para resolver o nome de qualquer imóvel). */
export async function buildRegionNameLookup(): Promise<Map<string, string>> {
  const map = new Map<string, string>()
  for (const r of REGIONS) map.set(r.slug, r.name)
  for (const r of await fetchRegionDocs()) map.set(r.slug, r.name)
  return map
}
