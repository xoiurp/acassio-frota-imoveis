import { NextRequest, NextResponse } from 'next/server'
import { FieldValue } from 'firebase-admin/firestore'
import { isAdminRequest } from '@/lib/admin-auth'
import { adminDb } from '@/lib/firebase/admin'
import type { PuckData } from '@/lib/lancamento/types'

function slugify(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}

/**
 * Publicar = SNAPSHOT, não flag. Copia `pageData` (rascunho) → `publishedData`
 * (o que o SSR público lê) + slug + published + publishedAt, e invalida o
 * cache da landing (`revalidateTag`). Editar depois sem publicar NÃO muda o
 * público. Slug travado após a 1ª publicação (v1).
 */
export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  if (!(await isAdminRequest(req))) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 })
  }
  const body = (await req.json().catch(() => null)) as { pageData?: PuckData } | null
  const ref = adminDb.doc(`developments/${id}`)
  const snap = await ref.get()
  if (!snap.exists) return NextResponse.json({ error: 'not found' }, { status: 404 })
  const existing = snap.data()!

  const pageData = (body?.pageData ?? existing.pageData) as PuckData | undefined
  if (!pageData?.content) {
    return NextResponse.json({ error: 'sem pageData para publicar' }, { status: 400 })
  }

  const hero = pageData.content.find((b) => b.type === 'HeroLancamento')
  const nome = (hero?.props?.titulo as string) || existing.title || 'lancamento'
  // slug do development (corretor pode ter definido no form); vazio conta como ausente
  const slug: string = existing.slug || slugify(nome) || id

  // publicar a landing torna o lançamento público (o filtro público é status=='published').
  // Preenche title se ainda vazio, para a listagem/legado não ficarem sem nome.
  await ref.set(
    {
      publishedData: pageData,
      status: 'published',
      slug,
      ...(existing.title ? {} : { title: nome }),
      publishedAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    },
    { merge: true },
  )
  return NextResponse.json({ ok: true, slug })
}
