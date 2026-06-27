'use client'

import { use, useEffect, useState } from 'react'
import { notFound } from 'next/navigation'
import { AdminPageHeader } from '@/components/admin/AdminPageHeader'
import { PropertyForm } from '@/components/admin/PropertyForm'
import { listPropertyCategories } from '@/lib/repositories/categories.repository'
import { listRegions } from '@/lib/repositories/regions.repository'
import { getCrmPropertyById } from '@/lib/repositories/properties.admin'
import { propertyToFormState, type PropertyFormState } from '@/domain/property-form'
import type { CrmProperty } from '@/types/property'

export default function EditPropertyPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const [property, setProperty] = useState<CrmProperty | null | undefined>(null)

  useEffect(() => {
    getCrmPropertyById(id).then((p) => setProperty(p ?? undefined))
  }, [id])

  if (property === null) {
    return <p className="font-body text-sm text-[var(--color-smolka-text-muted)]">Carregando…</p>
  }
  if (property === undefined) notFound()

  const categoryOptions = listPropertyCategories().map((c) => ({ value: c.slug, label: c.name }))
  const regionOptions = listRegions().map((r) => ({ value: r.slug, label: r.name }))
  const initialState: PropertyFormState = propertyToFormState(property)

  return (
    <>
      <AdminPageHeader eyebrow="/ Catálogo / Imóveis" title={`Editar: ${property.title}`} description="Edite os dados do imóvel." />
      <PropertyForm
        mode="edit"
        propertyId={property.id}
        initialState={initialState}
        initialImages={property.images}
        categoryOptions={categoryOptions}
        regionOptions={regionOptions}
      />
    </>
  )
}
