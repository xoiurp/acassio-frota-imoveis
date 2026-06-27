'use client'

import { use, useEffect, useState } from 'react'
import { notFound } from 'next/navigation'
import { AdminPageHeader } from '@/components/admin/AdminPageHeader'
import { DevelopmentForm } from '@/components/admin/DevelopmentForm'
import { listRegions } from '@/lib/repositories/regions.repository'
import { getDevelopmentById } from '@/lib/repositories/developments.admin'
import { developmentToFormState } from '@/domain/development-form'
import type { Development } from '@/types/development'

export default function EditDevelopmentPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const [development, setDevelopment] = useState<Development | null | undefined>(null)

  useEffect(() => {
    getDevelopmentById(id).then((d) => setDevelopment(d ?? undefined))
  }, [id])

  if (development === null) {
    return <p className="font-body text-sm text-[var(--color-smolka-text-muted)]">Carregando…</p>
  }
  if (development === undefined) notFound()

  const regionOptions = listRegions().map((region) => ({
    value: region.slug,
    label: region.name,
  }))

  return (
    <>
      <AdminPageHeader
        eyebrow="/ Empreendimentos / Lançamentos"
        title={`Editar: ${development.title}`}
        description="Edite os dados do empreendimento."
      />
      <DevelopmentForm
        mode="edit"
        developmentId={development.id}
        initialState={developmentToFormState(development)}
        initialImages={development.images}
        regionOptions={regionOptions}
      />
    </>
  )
}
