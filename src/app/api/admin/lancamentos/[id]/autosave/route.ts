import { NextRequest, NextResponse } from 'next/server'
import { FieldValue } from 'firebase-admin/firestore'
import { isAdminRequest } from '@/lib/admin-auth'
import { adminDb } from '@/lib/firebase/admin'

/**
 * Autosave do editor — o cliente NUNCA escreve em `lancamentos` (rules
 * `write: if false`); toda escrita passa por aqui, com token admin verificado.
 * Grava só `pageData` (rascunho); `publishedData` só muda em /publish.
 */
export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  if (!(await isAdminRequest(req))) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 })
  }
  const body = (await req.json().catch(() => null)) as { pageData?: { content?: unknown } } | null
  if (!body?.pageData?.content) {
    return NextResponse.json({ error: 'pageData inválido' }, { status: 400 })
  }
  await adminDb
    .doc(`developments/${id}`)
    .set({ pageData: body.pageData, updatedAt: FieldValue.serverTimestamp() }, { merge: true })
  return NextResponse.json({ ok: true })
}
