'use client'

import { use, useEffect, useState } from 'react'
import { notFound } from 'next/navigation'
import { AdminPageHeader } from '@/components/admin/AdminPageHeader'
import { ClientForm } from '@/components/admin/ClientForm'
import { getClientById } from '@/lib/repositories/clients.admin'
import { clientToFormState } from '@/domain/client-form'
import type { Client } from '@/types/client'

export default function EditClientPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const [client, setClient] = useState<Client | null | undefined>(null)

  useEffect(() => {
    getClientById(id).then((c) => setClient(c ?? undefined))
  }, [id])

  if (client === null) {
    return <p className="font-body text-sm text-[var(--color-smolka-text-muted)]">Carregando…</p>
  }
  if (client === undefined) notFound()

  return (
    <>
      <AdminPageHeader
        eyebrow="/ Relacionamento / Clientes"
        title={`Editar: ${client.name}`}
        description="Edite os dados do contato."
      />
      <ClientForm mode="edit" clientId={client.id} initialState={clientToFormState(client)} />
    </>
  )
}
