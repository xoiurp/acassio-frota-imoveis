'use client'

import { use, useEffect, useState } from 'react'
import { notFound } from 'next/navigation'
import { AdminPageHeader } from '@/components/admin/AdminPageHeader'
import { ShowcaseForm } from '@/components/admin/ShowcaseForm'
import { getShowcaseById } from '@/lib/repositories/showcases.admin'
import { showcaseToFormState } from '@/domain/showcase-form'
import type { Showcase } from '@/types/showcase'

export default function EditShowcasePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const [showcase, setShowcase] = useState<Showcase | null | undefined>(null)

  useEffect(() => {
    getShowcaseById(id).then((s) => setShowcase(s ?? undefined))
  }, [id])

  if (showcase === null) {
    return <p className="font-body text-sm text-[var(--color-smolka-text-muted)]">Carregando…</p>
  }
  if (showcase === undefined) notFound()

  return (
    <>
      <AdminPageHeader
        eyebrow="/ Editorial / Vitrines"
        title={`Editar: ${showcase.title}`}
        description="Edite os dados da vitrine."
      />
      <ShowcaseForm
        mode="edit"
        showcaseId={showcase.id}
        initialState={showcaseToFormState(showcase)}
      />
    </>
  )
}
