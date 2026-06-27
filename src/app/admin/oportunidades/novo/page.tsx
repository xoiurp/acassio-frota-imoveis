'use client'

import { useEffect, useState } from 'react'
import { AdminPageHeader } from '@/components/admin/AdminPageHeader'
import { OpportunityForm } from '@/components/admin/OpportunityForm'
import { listClients } from '@/lib/repositories/clients.admin'
import type { AdminSelectOption } from '@/components/admin/form/AdminFormFields'

export default function NewOpportunityPage() {
  const [clientOptions, setClientOptions] = useState<AdminSelectOption[] | null>(null)

  useEffect(() => {
    listClients()
      .then((clients) =>
        setClientOptions(
          clients.map((client) => ({ value: client.id, label: client.name })),
        ),
      )
      .catch(() => setClientOptions([]))
  }, [])

  return (
    <>
      <AdminPageHeader
        eyebrow="/ Funil / Oportunidades"
        title="Nova oportunidade"
        description="Cadastre uma nova negociação."
      />
      {clientOptions === null ? (
        <p className="font-body text-sm text-[var(--color-smolka-text-muted)]">Carregando…</p>
      ) : (
        <OpportunityForm mode="create" clientOptions={clientOptions} />
      )}
    </>
  )
}
