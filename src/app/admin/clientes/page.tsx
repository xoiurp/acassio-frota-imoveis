import Link from 'next/link'
import { AdminDataTable } from '@/components/admin/AdminDataTable'
import { AdminPageHeader } from '@/components/admin/AdminPageHeader'
import { listClients } from '@/lib/repositories/clients.repository'
import { CLIENT_TYPE_OPTIONS } from '@/domain/client-form'
import type { Client } from '@/types/client'

function typeLabel(type: Client['type']): string {
  return CLIENT_TYPE_OPTIONS.find((option) => option.value === type)?.label ?? type
}

export default function AdminClientsPage() {
  const clients = listClients()

  return (
    <>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <AdminPageHeader
          eyebrow="/ Relacionamento"
          title="Clientes"
          description="Base de contatos do CRM comercial. O cadastro e a edição já validam os dados no client; a gravação real entra com o Firebase no Plano 4."
        />
        <Link
          href="/admin/clientes/novo"
          className="inline-flex w-fit shrink-0 items-center justify-center rounded-[var(--radius-md)] bg-[var(--color-smolka-primary)] px-5 py-2.5 font-body text-sm font-medium text-white transition-opacity hover:opacity-90"
        >
          Novo cliente
        </Link>
      </div>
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
              <Link
                href={`/admin/clientes/${client.id}/editar`}
                className="font-body text-sm font-medium text-[var(--color-smolka-accent)] hover:underline"
              >
                Editar
              </Link>
            ),
          },
        ]}
      />
    </>
  )
}
