import 'server-only'
import { unstable_cache } from 'next/cache'
import { adminDb } from '@/lib/firebase/admin'
import type { PuckData } from '@/lib/lancamento/types'

export type PublishedLancamento = {
  id: string
  slug: string
  publishedData: PuckData
  meta?: Record<string, unknown>
}

/** Lê o lançamento page-builder PUBLICADO por slug. Renderiza só publishedData
 *  (snapshot), nunca o pageData de rascunho. Cache com tag p/ revalidateTag. */
async function fetchPublishedBySlug(slug: string): Promise<PublishedLancamento | null> {
  const snap = await adminDb.collection('lancamentos').where('slug', '==', slug).limit(1).get()
  if (snap.empty) return null
  const doc = snap.docs[0]
  const d = doc.data()
  if (d.published !== true || !d.publishedData) return null
  return { id: doc.id, slug, publishedData: d.publishedData as PuckData, meta: d.meta }
}

export function getPublishedLancamentoBySlug(slug: string): Promise<PublishedLancamento | null> {
  return unstable_cache(() => fetchPublishedBySlug(slug), ['lancamento-published', slug], {
    tags: [`lancamento:${slug}`],
  })()
}
