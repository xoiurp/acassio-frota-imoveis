'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { AdminDataTable } from '@/components/admin/AdminDataTable'
import { AdminDeleteButton } from '@/components/admin/AdminDeleteButton'
import { AdminPageHeader } from '@/components/admin/AdminPageHeader'
import { listClients, deleteClient } from '@/lib/repositories/clients.admin'
import { CLIENT_TYPE_OPTIONS } from '@/domain/client-form'
import type { Client } from '@/types/client'

function typeLabel(type: Client['type']): string {
  return CLIENT_TYPE_OPTIONS.find((option) => option.value === type)?.label ?? type
}

export default function AdminClientsPage() {
  const [clients, setClients] = useState<Client[] | null>(null)
  const [error, setError] = useState(false)

  useEffect(() => {
    listClients().then(setClients).catch(() => setError(true))
  }, [])

  return (
    <>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <AdminPageHeader
          eyebrow="/ Relacionamento"
          title="Clientes"
          description="Base de contatos do CRM comercial."
        />
        <Link
          href="/admin/clientes/novo"
          className="inline-flex w-fit shrink-0 items-center justify-center rounded-[var(--radius-md)] bg-[var(--color-smolka-primary)] px-5 py-2.5 font-body text-sm font-medium text-white transition-opacity hover:opacity-90"
        >
          Novo cliente
        </Link>
      </div>
      {error ? (
        <p className="font-body text-sm text-red-600">Erro ao carregar clientes.</p>
      ) : clients === null ? (
        <p className="font-body text-sm text-[var(--color-smolka-text-muted)]">Carregando…</p>
      ) : clients.length === 0 ? (
        <p className="font-body text-sm text-[var(--color-smolka-text-muted)]">Nenhum cliente cadastrado.</p>
      ) : (
        <AdminDataTable<Client>
          rows={clients}
          getRowKey={(client) => client.id}
          columns={[
            { header: 'Nome', render: (client) => client.name },
            { header: 'Tipo', render: (client) => typeLabel(client.type) },
            { header: 'Origem', render: (client) => client.source ?? '-' },
            { header: 'Tags', render: (client) => client.tags.join(', ') },
            { header: 'Responsável', render: (client) => client.assignedTo ?? '-' },
            {
              header: 'Ações',
              render: (client) => (
                <div className="flex items-center gap-4">
                  <Link
                    href={`/admin/clientes/${client.id}/editar`}
                    className="font-body text-sm font-medium text-[var(--color-smolka-accent)] hover:underline"
                  >
                    Editar
                  </Link>
                  <AdminDeleteButton
                    onConfirm={() => deleteClient(client.id)}
                    onDone={() => setClients((prev) => prev?.filter((x) => x.id !== client.id) ?? null)}
                  />
                </div>
              ),
            },
          ]}
        />
      )}
    </>
  )
}
