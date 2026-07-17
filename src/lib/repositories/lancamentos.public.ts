import 'server-only'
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

/**
 * Leitura fresca por request (a rota `/lancamento/[slug]` é `force-dynamic`):
 * publish fica visível na hora e editar sem publicar não afeta o público —
 * as duas metades da semântica de snapshot, sem depender de invalidação de
 * cache. Cache com tag (`revalidateTag`) fica como otimização futura (a API
 * de cache mudou no Next 16).
 */
export function getPublishedLancamentoBySlug(slug: string): Promise<PublishedLancamento | null> {
  return fetchPublishedBySlug(slug)
}
