import { AdminDataTable } from '@/components/admin/AdminDataTable'
import { AdminPageHeader } from '@/components/admin/AdminPageHeader'
import { listClients } from '@/lib/repositories/clients.repository'
import type { Client } from '@/types/client'

export default function AdminClientsPage() {
  const clients = listClients()

  return (
    <>
      <AdminPageHeader
        eyebrow="/ Relacionamento"
        title="Clientes"
        description="Base read-only de contatos para preparar o futuro CRM comercial com responsáveis, origem, tags e histórico."
      />
      <AdminDataTable<Client>
        rows={clients}
        getRowKey={(client) => client.id}
        columns={[
          { header: 'Nome', render: (client) => client.name },
          { header: 'Tipo', render: (client) => client.type },
          { header: 'Origem', render: (client) => client.source ?? '-' },
          { header: 'Tags', render: (client) => client.tags.join(', ') },
          { header: 'Responsável', render: (client) => client.assignedTo ?? '-' },
        ]}
      />
    </>
  )
}
