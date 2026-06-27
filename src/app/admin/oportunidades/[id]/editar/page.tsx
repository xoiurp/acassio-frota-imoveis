'use client'

import { use, useEffect, useState } from 'react'
import { notFound } from 'next/navigation'
import { AdminPageHeader } from '@/components/admin/AdminPageHeader'
import { OpportunityForm } from '@/components/admin/OpportunityForm'
import { listClients } from '@/lib/repositories/clients.admin'
import { getOpportunityById } from '@/lib/repositories/opportunities.admin'
import { opportunityToFormState } from '@/domain/opportunity-form'
import type { AdminSelectOption } from '@/components/admin/form/AdminFormFields'
import type { Opportunity } from '@/types/opportunity'

export default function EditOpportunityPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const [opportunity, setOpportunity] = useState<Opportunity | null | undefined>(null)
  const [clientOptions, setClientOptions] = useState<AdminSelectOption[] | null>(null)

  useEffect(() => {
    getOpportunityById(id).then((o) => setOpportunity(o ?? undefined))
  }, [id])

  useEffect(() => {
    listClients()
      .then((clients) =>
        setClientOptions(
          clients.map((client) => ({ value: client.id, label: client.name })),
        ),
      )
      .catch(() => setClientOptions([]))
  }, [])

  if (opportunity === null || clientOptions === null) {
    return <p className="font-body text-sm text-[var(--color-smolka-text-muted)]">Carregando…</p>
  }
  if (opportunity === undefined) notFound()

  return (
    <>
      <AdminPageHeader
        eyebrow="/ Funil / Oportunidades"
        title={`Editar: ${opportunity.title}`}
        description="Edite os dados da negociação."
      />
      <OpportunityForm
        mode="edit"
        opportunityId={opportunity.id}
        initialState={opportunityToFormState(opportunity)}
        clientOptions={clientOptions}
      />
    </>
  )
}
