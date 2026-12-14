import 'server-only'
import { adminDb } from '@/lib/firebase/admin'
import { normalizeAmenities } from '@/lib/public-format'
import { sortByCreatedAtDesc } from '@/lib/sort-by-recent'
import { withId } from './firestore-mappers'
import type { Development } from '../../types/development'

async function fetchPublished(): Promise<Development[]> {
  const snap = await adminDb
    .collection('developments')
    .where('status', '==', 'published')
    .get()
  return snap.docs.map((d) => {
    const dev = withId(d.id, d.data() as Omit<Development, 'id'>)
    // diferenciais podem vir como um item único separado por ";" (colar de
    // PDF); normalizeAmenities divide em lista de verdade.
    return { ...dev, amenities: normalizeAmenities(dev.amenities) }
  })
}

export async function listPublicDevelopments(): Promise<Development[]> {
  // Mais recente primeiro: o lançamento novo (ex.: Aurora, salvo em 10/12
  // sem data de entrega) aparece em primeiro, não por último. Sem createdAt
  // o item vai pro fim, nunca quebra (ver sort-by-recent).
  return sortByCreatedAtDesc(await fetchPublished())
}

export async function getPublicDevelopmentBySlug(
  slug: string,
): Promise<Development | undefined> {
  return (await fetchPublished()).find((d) => d.slug === slug)
}
