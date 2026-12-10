import 'server-only'
import { adminDb } from '@/lib/firebase/admin'
import { normalizeAmenities } from '@/lib/public-format'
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
  const items = await fetchPublished()
  return items.sort((a, b) => {
    if (!a.deliveryDate && !b.deliveryDate) return 0
    if (!a.deliveryDate) return 1
    if (!b.deliveryDate) return -1
    return a.deliveryDate.localeCompare(b.deliveryDate)
  })
}

export async function getPublicDevelopmentBySlug(
  slug: string,
): Promise<Development | undefined> {
  return (await fetchPublished()).find((d) => d.slug === slug)
}
